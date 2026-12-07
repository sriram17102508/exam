import { NextRequest, NextResponse } from "next/server";
import {
  getDb,
  saveDb,
  getRealAccounts,
  upsertCandidateAccount,
  isLegacyAccount,
  getInvitations,
  getDeviceSessions,
  getConsentAuditEvents,
  recordSralyaLogout,
  clearNonAdminSralyaData,
  recordAdminLoginNotification,
  getAdminNotifications,
  markAdminNotificationsRead,
  updateDeviceSessionPermissions,
} from "@/lib/db";
import { setLiveCameraFrame, pushLiveAudioChunk } from "@/lib/live-camera-store";
import { LiveSession } from "@/types";

export interface LiveTelemetryState {
  accountId: string;
  sessionId?: string;
  deviceSessionId?: string;
  deviceName?: string;
  deviceModel?: string;
  browser?: string;
  os?: string;
  name: string;
  email: string;
  frame?: string;
  audioLevel: number;
  cameraActive: boolean;
  micActive: boolean;
  cameraStatus: "granted" | "denied" | "pending" | "revoked" | "not_requested";
  micStatus: "granted" | "denied" | "pending" | "revoked" | "not_requested";
  locationStatus: "granted" | "denied" | "pending" | "revoked" | "not_requested";
  location?: {
    latitude: number;
    longitude: number;
    address: string;
    shortAddress?: string;
    accuracy?: number;
    source?: "gps" | "ip" | "default";
    lastUpdated: string;
  };
  updatedAt: number;
}

const g = globalThis as unknown as {
  __studycenterLiveTelemetry?: Record<string, LiveTelemetryState>;
};

function getTelemetryMap(): Record<string, LiveTelemetryState> {
  if (!g.__studycenterLiveTelemetry) {
    g.__studycenterLiveTelemetry = {};
  }
  return g.__studycenterLiveTelemetry;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeFrames = searchParams.get("includeFrames") !== "0";
    const db = await getDb();
    const accounts = await getRealAccounts();
    const invitations = await getInvitations();
    const deviceSessions = await getDeviceSessions();
    const consentAuditEvents = await getConsentAuditEvents();
    const notifications = await getAdminNotifications();
    const sessions = (db.liveSessions || []).filter(
      (s) => !isLegacyAccount(s.childName, undefined)
    );
    const liveMap = getTelemetryMap();
    const now = Date.now();

    // Mark stale in-memory live frames offline if no heartbeat in 15 seconds
    const liveTelemetry: Record<string, LiveTelemetryState> = {};
    for (const [key, entry] of Object.entries(liveMap)) {
      const isFresh = now - entry.updatedAt < 15000;
      liveTelemetry[key] = isFresh
        ? {
            ...entry,
            frame: includeFrames ? entry.frame : undefined,
          }
        : {
            ...entry,
            cameraActive: false,
            micActive: false,
            audioLevel: 0,
            frame: undefined,
          };
    }

    return NextResponse.json(
      {
        accounts,
        sessions,
        liveTelemetry,
        invitations,
        deviceSessions,
        consentAuditEvents,
        notifications,
        recentLogins: (db.loginHistory || []).slice(0, 10),
        serverTime: now,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to load telemetry" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;
    const liveMap = getTelemetryMap();

    if (action === "signin" || action === "enroll") {
      const account = await upsertCandidateAccount(
        {
          userId: body.userId,
          name: body.name,
          email: body.email,
          gradeOrTargetExam: body.gradeOrTargetExam,
          schoolOrCenter: body.schoolOrCenter,
          connectionStatus: "online",
          cameraStatus: body.cameraStatus,
          micStatus: body.micStatus,
          locationStatus: body.locationStatus,
          liveSessionConsent: body.liveSessionConsent,
          recordingConsent: body.recordingConsent,
          currentLocation: body.currentLocation,
        },
        true
      );

      if (account) {
        const prev = liveMap[account.id];
        liveMap[account.id] = {
          accountId: account.id,
          sessionId: body.sessionId || prev?.sessionId,
          deviceSessionId: body.deviceSessionId || prev?.deviceSessionId,
          deviceName: body.deviceName || prev?.deviceName,
          deviceModel: body.deviceModel || prev?.deviceModel,
          browser: body.browser || prev?.browser,
          os: body.os || prev?.os,
          name: account.name,
          email: account.email,
          frame: prev?.frame,
          audioLevel: prev?.audioLevel ?? 0,
          cameraActive: Boolean(body.cameraActive ?? prev?.cameraActive),
          micActive: Boolean(body.micActive ?? prev?.micActive),
          cameraStatus: account.cameraStatus,
          micStatus: account.micStatus,
          locationStatus: account.locationStatus,
          location: body.location || prev?.location,
          updatedAt: Date.now(),
        };
      }

      const loginNotification = await recordAdminLoginNotification({
        accountId: account?.id,
        userId: body.userId || account?.userId,
        name: account?.name || body.name || "Akalya",
        email: account?.email || body.email || "akalya@16.in",
        roleLabel: "user",
      });

      return NextResponse.json({ success: true, account, loginNotification });
    }

    if (action === "notifications_read") {
      await markAdminNotificationsRead(body.id);
      return NextResponse.json({ success: true });
    }

    if (action === "heartbeat") {
      // Block telemetry & sensor streams if this specific device session was revoked
      if (body.deviceSessionId) {
        const devSessions = await getDeviceSessions();
        const matchDev = devSessions.find((ds) => ds.id === body.deviceSessionId);
        if (matchDev?.status === "revoked") {
          return NextResponse.json({ error: "Device session revoked", revoked: true }, { status: 403 });
        }
      }

      const locRevokedOrDenied = body.locationStatus === "revoked" || body.locationStatus === "denied";
      const camRevokedOrDenied = body.cameraStatus === "revoked" || body.cameraStatus === "denied" || body.cameraStatus === "not_requested";
      const micRevokedOrDenied = body.micStatus === "revoked" || body.micStatus === "denied" || body.micStatus === "not_requested";

      const account = await upsertCandidateAccount(
        {
          userId: body.userId,
          name: body.name,
          email: body.email,
          connectionStatus: "online",
          cameraStatus: body.cameraStatus,
          micStatus: body.micStatus,
          locationStatus: body.locationStatus,
          liveSessionConsent: body.liveSessionConsent,
          recordingConsent: body.recordingConsent,
          currentLocation:
            !locRevokedOrDenied && body.location
              ? {
                  latitude: body.location.latitude,
                  longitude: body.location.longitude,
                  address: body.location.address,
                  isGps: body.location.source === "gps",
                  lastUpdated: body.location.lastUpdated || "Just now",
                }
              : undefined,
        },
        true
      );

      const key = account?.id || body.accountId || body.email || body.name || "active-candidate";
      const prev = liveMap[key];
      const nextFrame = camRevokedOrDenied ? undefined : (typeof body.frame === "string" ? body.frame : prev?.frame);
      const nextCamActive = camRevokedOrDenied ? false : (typeof body.cameraActive === "boolean" ? body.cameraActive : (prev?.cameraActive ?? false));
      const nextAudioLevel = micRevokedOrDenied ? 0 : (typeof body.audioLevel === "number" ? body.audioLevel : (prev?.audioLevel ?? 0));

      liveMap[key] = {
        accountId: key,
        sessionId: body.sessionId || prev?.sessionId,
        deviceSessionId: body.deviceSessionId || prev?.deviceSessionId,
        deviceName: body.deviceName || prev?.deviceName,
        deviceModel: body.deviceModel || prev?.deviceModel,
        browser: body.browser || prev?.browser,
        os: body.os || prev?.os,
        name: account?.name || body.name || prev?.name || "Candidate",
        email: account?.email || body.email || prev?.email || "",
        frame: nextFrame,
        audioLevel: nextAudioLevel,
        cameraActive: nextCamActive,
        micActive: micRevokedOrDenied ? false : (typeof body.micActive === "boolean" ? body.micActive : (prev?.micActive ?? false)),
        cameraStatus: body.cameraStatus || account?.cameraStatus || prev?.cameraStatus || "not_requested",
        micStatus: body.micStatus || account?.micStatus || prev?.micStatus || "not_requested",
        locationStatus: body.locationStatus || account?.locationStatus || prev?.locationStatus || "not_requested",
        location: locRevokedOrDenied ? undefined : (body.location || prev?.location),
        updatedAt: Date.now(),
      };

      if (camRevokedOrDenied || !nextCamActive) {
        setLiveCameraFrame({ accountId: key, userId: body.userId, cameraActive: false });
      } else if (typeof body.frame === "string") {
        setLiveCameraFrame({
          accountId: key,
          userId: body.userId,
          sessionId: body.sessionId || prev?.sessionId,
          name: liveMap[key].name,
          email: liveMap[key].email,
          frame: body.frame,
          cameraActive: true,
          audioLevel: nextAudioLevel,
        });
      }

      return NextResponse.json({ success: true, accountId: key });
    }

    if (action === "session_upsert") {
      const session = body.session as LiveSession | undefined;
      if (!session || !session.id) {
        return NextResponse.json({ error: "Missing session payload" }, { status: 400 });
      }
      const db = await getDb();
      if (!Array.isArray(db.liveSessions)) db.liveSessions = [];
      const idx = db.liveSessions.findIndex((s) => s.id.toLowerCase() === session.id.toLowerCase());
      if (idx >= 0) {
        db.liveSessions[idx] = { ...db.liveSessions[idx], ...session };
      } else {
        db.liveSessions.unshift(session);
      }
      await saveDb(db);
      return NextResponse.json({ success: true, session });
    }

    if (action === "session_delete") {
      const db = await getDb();
      db.liveSessions = (db.liveSessions || []).filter((s) => s.id !== body.sessionId);
      await saveDb(db);
      return NextResponse.json({ success: true });
    }

    if (action === "sessions_clear") {
      const db = await getDb();
      db.liveSessions = [];
      await saveDb(db);
      return NextResponse.json({ success: true });
    }

    if (action === "account_delete") {
      const db = await getDb();
      const targetAcc = db.accounts.find((a) => a.id === body.accountId || a.userId === body.accountId);
      db.accounts = db.accounts.filter((a) => a.id !== body.accountId && a.userId !== body.accountId);
      db.users = (db.users || []).filter(
        (u) =>
          u.role === "admin" ||
          u.loginId === "82208" ||
          (u.id !== body.accountId &&
            u.id !== targetAcc?.userId &&
            (!targetAcc?.email || (u.email || "").toLowerCase() !== targetAcc.email.toLowerCase()))
      );
      await saveDb(db);
      delete liveMap[body.accountId];
      return NextResponse.json({ success: true });
    }

    if (action === "accounts_clear") {
      const db = await getDb();
      db.accounts = [];
      db.users = (db.users || []).filter((u) => u.role === "admin" || u.loginId === "82208");
      await saveDb(db);
      await clearNonAdminSralyaData();
      for (const k of Object.keys(liveMap)) delete liveMap[k];
      return NextResponse.json({ success: true });
    }

    if (action === "signout") {
      await recordSralyaLogout(body.userId || "", body.deviceSessionId);
      if (body.deviceSessionId) {
        const db = await getDb();
        const ds = (db.deviceSessions || []).find((d) => d.id === body.deviceSessionId);
        if (ds && ds.status === "active") {
          await updateDeviceSessionPermissions(body.deviceSessionId, { status: "signed_out" });
        }
      }
      const account = await upsertCandidateAccount(
        {
          userId: body.userId,
          name: body.name,
          email: body.email,
          connectionStatus: "offline",
        },
        true
      );
      const key = account?.id || body.accountId;
      setLiveCameraFrame({ accountId: key || body.accountId, userId: body.userId, cameraActive: false });
      pushLiveAudioChunk({ accountId: key || body.accountId, userId: body.userId, micActive: false });
      if (key && liveMap[key]) {
        liveMap[key] = {
          ...liveMap[key],
          cameraActive: false,
          micActive: false,
          audioLevel: 0,
          frame: undefined,
          updatedAt: Date.now(),
        };
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unsupported telemetry action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Telemetry error" }, { status: 500 });
  }
}
