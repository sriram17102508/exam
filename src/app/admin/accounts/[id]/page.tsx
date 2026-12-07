"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import {
  AccountProfile,
  ConsentAuditEvent,
  DeviceSession,
  Invitation,
  RecordingClip,
} from "@/types";
import {
  ArrowLeft,
  Camera,
  Mic,
  MapPin,
  ShieldCheck,
  ShieldAlert,
  Laptop,
  Play,
  Square,
  Download,
  Trash2,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Radio,
  Mail,
  UserCheck,
  Calendar,
  KeyRound,
  History,
  FileAudio,
  Ban,
} from "lucide-react";

export default function AdminAccountDetailPage() {
  const params = useParams<{ id: string }>();
  const accountId = decodeURIComponent(params?.id || "");

  const {
    serverAccounts,
    serverTelemetry,
    serverDeviceSessions,
    serverInvitations,
    sessions,
    createSessionRequest,
    startSession,
    endSession,
    revokeRemoteDeviceSession,
  } = useStore();

  const [fetchedAccount, setFetchedAccount] = useState<AccountProfile | null>(null);
  const [deviceSessions, setDeviceSessions] = useState<DeviceSession[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [recordings, setRecordings] = useState<RecordingClip[]>([]);
  const [auditEvents, setAuditEvents] = useState<ConsentAuditEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [audioPlaybackClip, setAudioPlaybackClip] = useState<RecordingClip | null>(null);
  const [streamFrame, setStreamFrame] = useState<string | null>(null);

  const loadAccountData = useCallback(async () => {
    if (!accountId) return;
    try {
      const [telRes, recRes, auditRes] = await Promise.all([
        fetch("/api/telemetry?includeFrames=0", { cache: "no-store" }),
        fetch("/api/recordings", { cache: "no-store" }),
        fetch(`/api/consent-audit?accountId=${encodeURIComponent(accountId)}`, {
          cache: "no-store",
        }),
      ]);

      if (telRes.ok) {
        const telData = await telRes.json();
        const found = (telData.accounts || []).find(
          (a: AccountProfile) => a.id === accountId || a.userId === accountId
        );
        if (found) setFetchedAccount(found);
        setDeviceSessions(telData.deviceSessions || []);
        setInvitations(telData.invitations || []);
      }

      if (recRes.ok) {
        const recData = await recRes.json();
        const filteredRecs = (recData.recordings || []).filter(
          (r: RecordingClip) => r.accountId === accountId
        );
        setRecordings(filteredRecs);
      }

      if (auditRes.ok) {
        const auditData = await auditRes.json();
        setAuditEvents(auditData.events || []);
      }
    } catch {
      // Ignore transient poll errors
    } finally {
      setIsLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    void loadAccountData();
    const timer = setInterval(() => {
      void loadAccountData();
    }, 3000);
    return () => clearInterval(timer);
  }, [loadAccountData]);

  const account =
    serverAccounts.find((a) => a.id === accountId || a.userId === accountId) ||
    fetchedAccount;

  const live = account ? serverTelemetry[account.id] || serverTelemetry[accountId] : undefined;

  const effectiveDeviceSessions = (
    deviceSessions.length > 0 ? deviceSessions : serverDeviceSessions
  ).filter(
    (d) =>
      account &&
      (d.accountId === account.id ||
        d.userId === account.userId ||
        d.accountId === accountId)
  );

  const effectiveInvitations =
    invitations.length > 0 ? invitations : serverInvitations;

  const linkedInvitation = account
    ? effectiveInvitations.find(
        (inv) =>
          (account.invitationId && inv.id === account.invitationId) ||
          (account.invitationToken && inv.token === account.invitationToken) ||
          (account.userId && inv.acceptedByUserId === account.userId) ||
          (inv.acceptedByEmail &&
            inv.acceptedByEmail.toLowerCase() === account.email.toLowerCase())
      )
    : undefined;

  const activeDeviceSession =
    effectiveDeviceSessions.find((d) => d.status === "active") ||
    effectiveDeviceSessions[0];

  const camStatus =
    live?.cameraStatus ||
    activeDeviceSession?.cameraPermission ||
    account?.cameraStatus ||
    "prompt";
  const micStatus =
    live?.micStatus ||
    activeDeviceSession?.micPermission ||
    account?.micStatus ||
    "prompt";
  const locStatus =
    live?.locationStatus ||
    activeDeviceSession?.locationPermission ||
    account?.locationStatus ||
    "prompt";
  const recConsent =
    activeDeviceSession?.recordingConsent ||
    (live?.isRecording ? "granted" : "not_requested");

  const camAuthorized = camStatus === "granted";
  const micAuthorized = micStatus === "granted";
  const locAuthorized = locStatus === "granted";

  const activeMonitoringSession = account
    ? sessions.find(
        (s) =>
          (s.childId === account.id ||
            s.childName.toLowerCase() === account.name.toLowerCase()) &&
          (s.status === "active" || s.status === "ready")
      )
    : undefined;

  const isSessionLive = activeMonitoringSession?.status === "active" || Boolean(live?.cameraActive) || Boolean(streamFrame);
  const isRecordingActive = Boolean(activeMonitoringSession?.isRecording || live?.isRecording);

  // Fast sequential camera frame listener for Candidate Detail view (no heavy telemetry polling)
  useEffect(() => {
    if (!camAuthorized || typeof window === "undefined") {
      setStreamFrame(null);
      return;
    }
    let cancelled = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let sinceSeq = 0;
    let ch: BroadcastChannel | null = null;
    try {
      ch = new BroadcastChannel("studycenter_camera_relay");
      ch.onmessage = (ev) => {
        if (ev.data?.type === "CAMERA_FRAME" && ev.data.frame) {
          setStreamFrame(ev.data.frame);
        }
      };
    } catch {}

    const pullFrame = async () => {
      while (!cancelled) {
        const ac = new AbortController();
        const t = setTimeout(() => ac.abort(), 5000);
        let delay = 350;
        try {
          const res = await fetch(
            `/api/camera-stream?accountId=${encodeURIComponent(account?.id || accountId)}&sinceSeq=${sinceSeq}`,
            { cache: "no-store", signal: ac.signal }
          );
          if (res.ok && !cancelled) {
            const data = await res.json();
            if (data.active && !data.unchanged && data.frame) {
              sinceSeq = data.seq || 0;
              setStreamFrame(data.frame);
              delay = 140;
            } else if (!data.active) {
              delay = 500;
            } else {
              delay = 140;
            }
          }
        } catch {
          delay = 600;
        } finally {
          clearTimeout(t);
        }
        if (cancelled) break;
        await new Promise<void>((r) => {
          timerId = setTimeout(r, delay);
        });
      }
    };

    void pullFrame();
    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
      if (ch) ch.close();
    };
  }, [camAuthorized, account?.id, accountId]);

  const handleStartLiveSession = async () => {
    if (!account) return;
    if (!camAuthorized && !micAuthorized && !locAuthorized) {
      setStatusNotice(
        "Cannot start authorized session: the user has not granted Camera, Microphone, or Location consent yet."
      );
      return;
    }
    setActionBusy("start-session");
    try {
      if (activeMonitoringSession?.status === "ready") {
        startSession(activeMonitoringSession.id);
      } else {
        const created = createSessionRequest(
          account.id,
          30,
          "Authorized Admin Monitoring Check-In",
          account.name
        );
        startSession(created.id);
      }
      setStatusNotice("Authorized live check-in session started.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleStopLiveSession = () => {
    if (!activeMonitoringSession) return;
    setActionBusy("stop-session");
    try {
      endSession(activeMonitoringSession.id, "Ended by Admin");
      setStatusNotice("Authorized live session stopped.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleRevokeDevice = async (deviceSessionId: string) => {
    setActionBusy(deviceSessionId);
    try {
      await revokeRemoteDeviceSession(deviceSessionId);
      setStatusNotice(`Revoked device session ${deviceSessionId}.`);
      await loadAccountData();
    } finally {
      setActionBusy(null);
    }
  };

  const handleDeleteRecording = async (clipId: string) => {
    setActionBusy(clipId);
    try {
      const res = await fetch(`/api/recordings?id=${encodeURIComponent(clipId)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setRecordings((prev) => prev.filter((r) => r.id !== clipId));
        if (audioPlaybackClip?.id === clipId) {
          setAudioPlaybackClip(null);
        }
        setStatusNotice("Recording deleted per retention policy.");
      }
    } finally {
      setActionBusy(null);
    }
  };

  const renderBadge = (status: string) => {
    const normalized = status.toLowerCase();
    if (normalized === "granted" || normalized === "active" || normalized === "accepted") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 capitalize">
          <CheckCircle2 className="w-3 h-3" />
          {status}
        </span>
      );
    }
    if (normalized === "revoked" || normalized === "denied" || normalized === "rejected" || normalized === "expired") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 capitalize">
          <XCircle className="w-3 h-3" />
          {status}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 capitalize">
        <AlertTriangle className="w-3 h-3" />
        {status.replace("_", " ")}
      </span>
    );
  };

  if (isLoading && !account) {
    return (
      <div className="p-8 text-center text-slate-500 text-sm">
        Loading candidate monitoring dashboard...
      </div>
    );
  }

  if (!account) {
    return (
      <div className="max-w-3xl mx-auto p-6 bg-white rounded-3xl border border-slate-200 shadow-xs text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto" />
        <h1 className="text-xl font-bold text-[#17345C]">Candidate Account Not Found</h1>
        <p className="text-sm text-slate-600">
          No candidate profile matched ID <span className="font-mono font-bold">{accountId}</span>.
        </p>
        <Link
          href="/admin/accounts"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#17345C] text-white text-sm font-bold hover:bg-[#1f4478]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Enrolled Accounts
        </Link>
      </div>
    );
  }

  const audioRecordings = recordings.filter((r) => r.type === "audio");
  const allAccountRecordings = recordings;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/accounts"
            className="p-2.5 rounded-2xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            title="Back to Accounts"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-extrabold text-[#17345C] tracking-tight">
                {account.name}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                  Boolean(activeDeviceSession?.status === "active" || live?.cameraActive || live?.micActive)
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-500 border-slate-200"
                }`}
              >
                {Boolean(activeDeviceSession?.status === "active" || live?.cameraActive || live?.micActive)
                  ? "online"
                  : "offline"}
              </span>
              {isRecordingActive && (
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold bg-rose-600 text-white animate-pulse">
                  <Radio className="w-3.5 h-3.5" /> VISIBLE RECORDING ACTIVE
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Authorized Candidate Monitoring &amp; Consent Compliance Dashboard
            </p>
          </div>
        </div>

        <button
          onClick={() => void loadAccountData()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Telemetry
        </button>
      </div>

      {statusNotice && (
        <div className="px-4 py-3 rounded-2xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-medium flex items-center justify-between gap-3">
          <span>{statusNotice}</span>
          <button
            onClick={() => setStatusNotice(null)}
            className="text-blue-600 hover:text-blue-900 font-bold text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Row 1: User Information & Device/Session Information */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* User Information */}
        <section className="lg:col-span-5 bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-bold text-[#17345C] text-base flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-600" />
              User Information
            </h2>
            {renderBadge(
              camAuthorized || micAuthorized || locAuthorized
                ? "granted"
                : "not_requested"
            )}
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <dt className="text-[10px] font-bold uppercase text-slate-400">
                Registered Name
              </dt>
              <dd className="font-bold text-slate-900 mt-0.5">{account.name}</dd>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <dt className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                <Mail className="w-3 h-3" /> Email Address
              </dt>
              <dd className="font-semibold text-slate-800 mt-0.5 break-all">
                {account.email}
              </dd>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <dt className="text-[10px] font-bold uppercase text-slate-400">
                User ID
              </dt>
              <dd className="font-mono font-bold text-slate-800 mt-0.5">
                {account.userId || account.id}
              </dd>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <dt className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Account Created
              </dt>
              <dd className="font-mono text-slate-700 mt-0.5">
                {new Date(account.createdAt || account.lastLogin).toLocaleString()}
              </dd>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 sm:col-span-2 flex items-center justify-between gap-2">
              <div>
                <dt className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                  <KeyRound className="w-3 h-3" /> Invitation Status
                </dt>
                <dd className="text-slate-700 mt-0.5 font-mono text-[11px]">
                  {linkedInvitation
                    ? `Token ${linkedInvitation.token} (Admin ${linkedInvitation.createdByAdminId})`
                    : account.invitationToken
                    ? `Token ${account.invitationToken}`
                    : "Direct Portal Account"}
                </dd>
              </div>
              {renderBadge(
                linkedInvitation?.status || account.invitationStatus || "accepted"
              )}
            </div>
          </dl>

          {/* Granular Consent Summary */}
          <div className="space-y-2 pt-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Permission Matrix
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-700">Camera</span>
                {renderBadge(camStatus)}
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-700">Microphone</span>
                {renderBadge(micStatus)}
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-700">Location</span>
                {renderBadge(locStatus)}
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-700">Recording</span>
                {renderBadge(recConsent)}
              </div>
            </div>
          </div>
        </section>

        {/* Device and Session Information */}
        <section className="lg:col-span-7 bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-bold text-[#17345C] text-base flex items-center gap-2">
              <Laptop className="w-4 h-4 text-indigo-600" />
              Device &amp; Authorized Login Sessions ({effectiveDeviceSessions.length})
            </h2>
            <span className="text-[11px] text-slate-500 font-medium">
              Per-device isolated permissions
            </span>
          </div>

          {effectiveDeviceSessions.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 space-y-1">
              <p className="font-bold text-slate-800">Fallback Profile Telemetry</p>
              <p>
                Account ID: {account.id} &bull; Last Active:{" "}
                {new Date(account.lastActive).toLocaleString()}
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {effectiveDeviceSessions.map((ds) => (
                <div
                  key={ds.id}
                  className={`p-3.5 rounded-2xl border text-xs space-y-2.5 ${
                    ds.status === "active"
                      ? "bg-slate-50 border-slate-200"
                      : "bg-rose-50/40 border-rose-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          {ds.deviceName || "Web Device"}
                        </span>
                        {renderBadge(ds.status)}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
                        ID: {ds.id} &bull; {ds.deviceModel ? `${ds.deviceModel} • ` : ""}{ds.browser} / {ds.os}
                        {ds.ipAddress ? ` • IP: ${ds.ipAddress}` : ""}
                      </p>
                    </div>

                    {ds.status === "active" ? (
                      <button
                        onClick={() => void handleRevokeDevice(ds.id)}
                        disabled={actionBusy === ds.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition disabled:opacity-60"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        {actionBusy === ds.id ? "Revoking..." : "Revoke Session"}
                      </button>
                    ) : (
                      <span className="text-[11px] text-rose-700 font-semibold">
                        Revoked {ds.revokedAt ? new Date(ds.revokedAt).toLocaleString() : ""}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200">
                      Cam: <strong>{ds.cameraPermission}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200">
                      Mic: <strong>{ds.micPermission}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200">
                      Loc: <strong>{ds.locationPermission}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200">
                      Rec: <strong>{ds.recordingConsent}</strong>
                    </span>
                    <span className="ml-auto text-slate-500 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Last Active:{" "}
                      {new Date(ds.lastActive).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Row 2: Camera & Location */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Camera Section */}
        <section className="lg:col-span-6 bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-bold text-[#17345C] text-base flex items-center gap-2">
                <Camera className="w-4 h-4 text-blue-600" />
                Camera Monitoring
              </h2>
              <p className="text-[11px] text-slate-500">
                Visible live camera stream only during explicitly authorized sessions
              </p>
            </div>
            <div className="flex items-center gap-2">
              {renderBadge(camAuthorized ? (isSessionLive ? "active" : "granted") : camStatus)}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-video border border-slate-800 flex items-center justify-center">
            {camAuthorized && (streamFrame || live?.frame || live?.cameraFrameUrl) ? (
              <>
                <img
                  src={streamFrame || live?.frame || live?.cameraFrameUrl}
                  alt={`Authorized live camera preview for ${account.name}`}
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-600/90 text-white text-[10px] font-bold uppercase tracking-wider">
                    Authorized Live Session
                  </span>
                  {isRecordingActive && (
                    <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-bold uppercase tracking-wider animate-pulse">
                      REC ON
                    </span>
                  )}
                </div>
              </>
            ) : (
              <div className="p-6 text-center space-y-2 max-w-sm">
                <ShieldCheck className="w-10 h-10 text-slate-500 mx-auto" />
                <p className="text-sm font-bold text-white">
                  {camAuthorized
                    ? "Camera Consent Granted — Waiting for Active Session"
                    : "Camera Preview Disabled (Consent Not Active)"}
                </p>
                <p className="text-xs text-slate-400">
                  {camAuthorized
                    ? "Start an authorized session below and ask the candidate to keep their portal check-in active to stream frames."
                    : "Privacy policy enforces zero hidden capture until the user explicitly grants Camera access on their consent screen."}
                </p>
              </div>
            )}
          </div>

          {/* Start / Stop Authorized Session Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-xs text-slate-600">
              Recording Consent:{" "}
              <strong className="text-slate-900 capitalize">
                {recConsent.replace("_", " ")}
              </strong>
            </div>
            <div className="flex items-center gap-2">
              {activeMonitoringSession?.status === "active" ? (
                <button
                  onClick={handleStopLiveSession}
                  disabled={actionBusy === "stop-session"}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
                >
                  <Square className="w-3.5 h-3.5 fill-white" />
                  Stop Live Session
                </button>
              ) : (
                <button
                  onClick={() => void handleStartLiveSession()}
                  disabled={actionBusy === "start-session"}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  Start Authorized Session
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Location Section */}
        <section className="lg:col-span-6 bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-bold text-[#17345C] text-base flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600" />
                Location Telemetry
              </h2>
              <p className="text-[11px] text-slate-500">
                Displayed strictly while location permission is active
              </p>
            </div>
            {renderBadge(locStatus)}
          </div>

          {locAuthorized && live?.location ? (() => {
            const locLat = live.location.latitude ?? live.location.lat;
            const locLng = live.location.longitude ?? live.location.lng;
            if (typeof locLat !== "number" || typeof locLng !== "number") return null;
            return (
              <div className="space-y-3">
                <div className="rounded-2xl overflow-hidden border border-emerald-200 aspect-video bg-slate-100">
                  <iframe
                    title={`Live location map for ${account.name}`}
                    src={`https://maps.google.com/maps?q=${locLat},${locLng}&z=15&output=embed`}
                    className="w-full h-full border-0"
                    loading="lazy"
                  />
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold uppercase mr-2">
                      Live Location
                    </span>
                    <span className="font-semibold text-emerald-950">
                      {live.location.address || `${locLat.toFixed(5)}, ${locLng.toFixed(5)}`}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-emerald-800">
                    Updated: {live.location.lastUpdated || new Date(live.updatedAt).toLocaleString()}
                  </span>
                </div>
              </div>
            );
          })() : (
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
              <MapPin className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-800">
                Live Location Sharing Inactive
              </p>
              <p className="text-xs text-slate-500">
                {locAuthorized
                  ? "Location consent is granted, waiting for device GPS telemetry update."
                  : "Location map is hidden because location permission is currently disabled or revoked by the user."}
              </p>
            </div>
          )}

          {/* Last Known Historical Location (clearly distinguished from Live Location) */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Last Known Historical Location (Not Live)
              </span>
              <span className="font-semibold text-slate-700">
                {account.currentLocation?.address || "No historical location recorded"}
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-500">
              {account.currentLocation?.lastUpdated || "N/A"}
            </span>
          </div>
        </section>
      </div>

      {/* Row 3: Microphone & Authorized Audio Recordings */}
      <section className="bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="font-bold text-[#17345C] text-base flex items-center gap-2">
              <Mic className="w-4 h-4 text-indigo-600" />
              Microphone &amp; Authorized Recordings ({allAccountRecordings.length})
            </h2>
            <p className="text-[11px] text-slate-500">
              Audio &amp; video recordings created strictly during explicitly disclosed &amp; authorized sessions
            </p>
          </div>
          <div className="flex items-center gap-3">
            {renderBadge(micAuthorized ? (live?.micActive ? "active" : "granted") : micStatus)}
            <span className="text-xs font-mono text-slate-600">
              Audio clips: <strong>{audioRecordings.length}</strong>
            </span>
          </div>
        </div>

        {/* Live Microphone Activity */}
        {micAuthorized && live?.micActive && (
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center gap-4 text-xs">
            <span className="font-bold text-indigo-900 shrink-0">Live Mic Level</span>
            <div className="flex-1 h-2.5 rounded-full bg-indigo-200 overflow-hidden">
              <div
                className="h-full bg-indigo-600 transition-all duration-150"
                style={{ width: `${Math.min(100, Math.max(4, live.micLevel || 10))}%` }}
              />
            </div>
            <span className="font-mono font-bold text-indigo-800">
              {Math.round(live.micLevel || 0)}%
            </span>
          </div>
        )}

        {audioPlaybackClip && (
          <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold">{audioPlaybackClip.title}</span>
              <button
                onClick={() => setAudioPlaybackClip(null)}
                className="text-slate-300 hover:text-white font-bold"
              >
                Close Player
              </button>
            </div>
            {audioPlaybackClip.type === "audio" ? (
              <audio
                controls
                autoPlay
                src={audioPlaybackClip.fileUrl}
                className="w-full"
              />
            ) : (
              <video
                controls
                autoPlay
                src={audioPlaybackClip.fileUrl}
                className="w-full max-h-72 rounded-xl bg-black"
              />
            )}
          </div>
        )}

        {allAccountRecordings.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-500">
            No authorized recordings exist for this candidate yet. Recordings require explicit session recording consent.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {allAccountRecordings.map((clip) => (
              <div
                key={clip.id}
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                      <FileAudio className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span>{clip.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 font-mono">
                      {new Date(clip.createdAt).toLocaleString()} &bull; {clip.durationSeconds}s &bull;{" "}
                      {(clip.fileSizeBytes / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  {renderBadge(clip.consentStatus || "granted")}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                  <button
                    onClick={() => setAudioPlaybackClip(clip)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
                  >
                    <Play className="w-3 h-3 fill-white" /> Play
                  </button>
                  <div className="flex items-center gap-1.5">
                    {clip.fileUrl && (
                      <a
                        href={`${clip.fileUrl}&download=1`}
                        download={clip.filename}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold"
                      >
                        <Download className="w-3 h-3" /> Download
                      </a>
                    )}
                    <button
                      onClick={() => void handleDeleteRecording(clip.id)}
                      disabled={actionBusy === clip.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold border border-rose-200"
                      title="Delete recording"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Row 4: Consent Audit Trail for this User */}
      <section className="bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="font-bold text-[#17345C] text-base flex items-center gap-2">
            <History className="w-4 h-4 text-slate-700" />
            Consent Audit History ({auditEvents.length})
          </h2>
          <Link
            href="/admin/permissions"
            className="text-xs font-bold text-blue-600 hover:underline"
          >
            View Global Audit Log &rarr;
          </Link>
        </div>

        {auditEvents.length === 0 ? (
          <p className="text-xs text-slate-500">No consent audit events recorded for this user yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2 pr-3">Permission</th>
                  <th className="py-2 px-3">Action / Status</th>
                  <th className="py-2 px-3">Device / Session ID</th>
                  <th className="py-2 px-3">Policy Version</th>
                  <th className="py-2 px-3">Consent Timestamp</th>
                  <th className="py-2 pl-3">Revocation Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-bold capitalize text-slate-900">
                      {ev.permissionType}
                    </td>
                    <td className="py-2.5 px-3">
                      {renderBadge(ev.newStatus || ev.action)}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                      {ev.deviceId || ev.sessionId || "—"}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                      {ev.consentVersion}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                      {new Date(ev.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 pl-3 font-mono text-[11px] text-rose-600">
                      {ev.revocationTimestamp
                        ? new Date(ev.revocationTimestamp).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
