import { NextRequest, NextResponse } from "next/server";
import {
  getDeviceSessions,
  upsertDeviceSession,
  updateDeviceSessionPermissions,
  revokeDeviceSession,
  logConsentAuditEvent,
  upsertCandidateAccount,
} from "@/lib/db";

function extractClientIp(req: NextRequest): string {
  const nfIp = req.headers.get("x-nf-client-connection-ip");
  if (nfIp) return nfIp.trim();
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const accountId = searchParams.get("accountId") || searchParams.get("userId") || undefined;
    const deviceSessions = await getDeviceSessions(accountId);
    return NextResponse.json({ deviceSessions });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch device sessions" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === "register" || action === "touch") {
      if (!body.deviceSessionId || !body.userId) {
        return NextResponse.json({ error: "Missing deviceSessionId or userId." }, { status: 400 });
      }
      const clientIp = extractClientIp(req);
      const session = await upsertDeviceSession({
        id: body.deviceSessionId,
        userId: body.userId,
        accountId: body.accountId || body.userId,
        userName: body.userName || "Registered Candidate",
        userEmail: body.userEmail || "",
        deviceName: body.deviceName,
        deviceModel: body.deviceModel,
        browser: body.browser,
        os: body.os,
        userAgent: body.userAgent,
        ipAddress: clientIp,
      });
      return NextResponse.json({ success: true, deviceSession: session });
    }

    if (action === "update_permission") {
      const { deviceSessionId, permissionType, status, accountId, accountName, actorRole, actorName } = body;
      if (!deviceSessionId || !permissionType || !status) {
        return NextResponse.json({ error: "Missing permission update fields." }, { status: 400 });
      }

      const patch: Record<string, string> = {};
      if (permissionType === "camera") patch.cameraPermission = status;
      if (permissionType === "microphone") patch.micPermission = status;
      if (permissionType === "location") patch.locationPermission = status;
      if (permissionType === "recording") patch.recordingConsent = status;

      const updated = await updateDeviceSessionPermissions(deviceSessionId, patch as any);

      // Update aggregate account permission state too
      await upsertCandidateAccount(
        {
          userId: body.userId || accountId,
          name: accountName,
          email: body.email,
          cameraStatus: permissionType === "camera" ? (status === "prompt" ? "not_requested" : status) : undefined,
          micStatus: permissionType === "microphone" ? (status === "prompt" ? "not_requested" : status) : undefined,
          locationStatus: permissionType === "location" ? (status === "prompt" ? "not_requested" : status) : undefined,
          recordingConsent: permissionType === "recording" ? (status === "prompt" ? "not_requested" : status) : undefined,
          liveSessionConsent: status === "granted" ? "granted" : undefined,
        },
        true
      );

      const actionMap: Record<string, Record<string, string>> = {
        camera: {
          granted: "CAMERA_PERMISSION_GRANTED",
          denied: "CAMERA_PERMISSION_DENIED",
          revoked: "CAMERA_PERMISSION_REVOKED",
        },
        microphone: {
          granted: "MIC_PERMISSION_GRANTED",
          denied: "MIC_PERMISSION_DENIED",
          revoked: "MIC_PERMISSION_REVOKED",
        },
        location: {
          granted: "LOCATION_PERMISSION_GRANTED",
          denied: "LOCATION_PERMISSION_DENIED",
          revoked: "LOCATION_PERMISSION_REVOKED",
        },
        recording: {
          granted: "RECORDING_CONSENT_GRANTED",
          denied: "CAMERA_PERMISSION_DENIED",
          revoked: "CAMERA_PERMISSION_REVOKED",
        },
      };

      const clientIp = extractClientIp(req);
      await logConsentAuditEvent({
        accountId: accountId || updated?.accountId || "acc-unknown",
        accountName: accountName || updated?.userName || "Candidate",
        permissionType,
        action: (actionMap[permissionType]?.[status] || "CAMERA_PERMISSION_GRANTED") as any,
        previousStatus: body.previousStatus || "prompt",
        newStatus: status,
        consentVersion: "v2026.1",
        deviceId: deviceSessionId,
        requestSource: "Device Consent Control",
        ipAddress: clientIp,
        details: `${permissionType} permission set to ${status} on device ${deviceSessionId}`,
        revocationTimestamp: status === "revoked" ? new Date().toISOString() : undefined,
        actorRole: actorRole || "user",
        actorName: actorName || accountName || "Candidate",
      });

      return NextResponse.json({ success: true, deviceSession: updated });
    }

    if (action === "revoke") {
      if (!body.deviceSessionId) {
        return NextResponse.json({ error: "Missing deviceSessionId." }, { status: 400 });
      }
      const revoked = await revokeDeviceSession(body.deviceSessionId, body.actorName || "Admin / User");
      if (!revoked) {
        return NextResponse.json({ error: "Device session not found." }, { status: 404 });
      }

      const clientIp = extractClientIp(req);
      await logConsentAuditEvent({
        accountId: revoked.accountId,
        accountName: revoked.userName,
        permissionType: "live_session",
        action: "LIVE_SESSION_DECLINED",
        previousStatus: "active",
        newStatus: "revoked",
        consentVersion: "v2026.1",
        deviceId: revoked.id,
        requestSource: "Multi-Device Session Revocation",
        ipAddress: clientIp,
        details: `Device session ${revoked.id} (${revoked.browser} / ${revoked.os}) revoked by ${body.actorName || "Admin / User"}.`,
        revocationTimestamp: revoked.revokedAt,
        actorRole: body.actorRole || "admin",
        actorName: body.actorName || "Chief Exam Controller (82208)",
      });

      return NextResponse.json({ success: true, deviceSession: revoked });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Device session error" }, { status: 500 });
  }
}
