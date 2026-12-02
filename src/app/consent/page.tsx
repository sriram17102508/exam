"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { useStore } from "@/lib/store";
import { DeviceSession, Invitation } from "@/types";
import {
  ShieldCheck,
  Video,
  Mic,
  MapPin,
  Smartphone,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Radio,
  Film,
  Ban,
  Info,
  Sparkles,
} from "lucide-react";

function ConsentContent() {
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("invite") || "";

  const {
    currentUser,
    isAuthenticated,
    isAdminAuthorized,
    deviceSessionId,
    devicePermissions,
    grantSensorPermission,
    revokeSensorPermission,
    revokeRemoteDeviceSession,
    cameraActive,
    micActive,
    liveLocation,
    activeSession,
  } = useStore();

  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [myDeviceSessions, setMyDeviceSessions] = useState<DeviceSession[]>([]);
  const [busySensor, setBusySensor] = useState<string | null>(null);

  const loadContext = useCallback(async () => {
    if (inviteToken) {
      fetch(`/api/invitations?token=${encodeURIComponent(inviteToken)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.invitation) setInvitation(d.invitation);
        })
        .catch(() => {});
    }
    if (currentUser?.id && currentUser.role === "user") {
      fetch(`/api/device-sessions?userId=${encodeURIComponent(currentUser.id)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.deviceSessions)) {
            setMyDeviceSessions(d.deviceSessions);
          }
        })
        .catch(() => {});
    }
  }, [inviteToken, currentUser?.id, currentUser?.role]);

  useEffect(() => {
    void loadContext();
  }, [loadContext, devicePermissions]);

  const handleGrant = async (sensor: "camera" | "microphone" | "location" | "recording") => {
    setBusySensor(sensor);
    try {
      await grantSensorPermission(sensor);
      await loadContext();
    } finally {
      setBusySensor(null);
    }
  };

  const handleRevoke = async (sensor: "camera" | "microphone" | "location" | "recording") => {
    setBusySensor(sensor);
    try {
      await revokeSensorPermission(sensor);
      await loadContext();
    } finally {
      setBusySensor(null);
    }
  };

  const handleRevokeDevice = async (id: string) => {
    await revokeRemoteDeviceSession(id);
    await loadContext();
  };

  const getBadgeStyle = (state: string) => {
    if (state === "granted") return "bg-emerald-100 text-emerald-800 border-emerald-200";
    if (state === "denied" || state === "revoked") return "bg-rose-100 text-rose-800 border-rose-200";
    return "bg-slate-100 text-slate-700 border-slate-200";
  };

  const anyActive = cameraActive || micActive || liveLocation?.source === "gps" || activeSession?.isRecording;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-800 font-sans">
      <MainNavbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-4 h-4" />
              Transparent Permission &amp; Consent Controls
            </div>
            <h1 className="text-3xl font-black text-[#17345C] tracking-tight">
              Privacy &amp; Device Sensor Preferences
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
              Each permission below is optional and independent for this device. No camera, microphone, location tracking, or recording ever starts without your explicit consent.
            </p>
          </div>

          <Link
            href="/"
            className="font-melody inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#17345C] hover:bg-[#1f4375] text-white font-bold text-xs sm:text-sm shadow-sm transition-all shrink-0"
          >
            <span>Continue to User Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Auth Gate if not signed in as user */}
        {(!isAuthenticated || isAdminAuthorized || currentUser.role !== "user") && (
          <div className="p-6 rounded-3xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-amber-950">
                <strong>Candidate sign-in required:</strong> Please sign in or create a candidate account to manage per-device permissions and consent records.
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={inviteToken ? `/auth/login?invite=${encodeURIComponent(inviteToken)}` : "/auth/login"}
                className="font-melody px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
              >
                Log In
              </Link>
              <Link
                href={inviteToken ? `/auth/register?invite=${encodeURIComponent(inviteToken)}` : "/auth/register"}
                className="font-melody px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 font-bold text-xs hover:bg-slate-50"
              >
                Sign Up
              </Link>
            </div>
          </div>
        )}

        {/* Visible Recording / Live Indicator whenever active */}
        {anyActive && (
          <div className="p-4 rounded-2xl bg-emerald-950 text-white border border-emerald-700 flex flex-wrap items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
              <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>
                Visible Sensor Indicator:
                {cameraActive && " Camera Active"}
                {micActive && " • Microphone Active"}
                {liveLocation?.source === "gps" && ` • Location Shared (${liveLocation.shortAddress || "Live GPS"})`}
                {activeSession?.isRecording && " • Disclosed Recording In Progress"}
              </span>
            </div>
            <span className="text-[11px] bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 rounded-full text-emerald-200">
              Zero hidden surveillance &bull; Revoke anytime below
            </span>
          </div>
        )}

        {/* Invitation & Current Device Banner */}
        {isAuthenticated && currentUser.role === "user" && (
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <div className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                Authenticated User &amp; Independent Device Context
              </div>
              <div className="text-sm font-black text-slate-900">
                {currentUser.name} <span className="font-normal text-slate-500">({currentUser.email})</span>
              </div>
              <div className="text-slate-500 font-mono text-[11px]">
                User ID: {currentUser.id} &bull; This Device Session: {deviceSessionId || "initializing..."}
              </div>
            </div>

            {invitation && (
              <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-blue-950 space-y-0.5">
                <div className="font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>Linked Invitation: {invitation.token} ({invitation.status.toUpperCase()})</span>
                </div>
                <div className="text-[11px] text-slate-600">
                  Admin: {invitation.createdByAdminName} &bull; Expires: {new Date(invitation.expiresAt).toLocaleString()}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4 Individual Permission Cards (NEVER combined into one button) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1. Camera Access */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-slate-900">Camera Access</h2>
                    <span className="text-[11px] text-slate-500">Video verification &amp; live sessions</span>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getBadgeStyle(devicePermissions.camera)}`}>
                  {devicePermissions.camera}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                <div><strong>What is collected:</strong> Live webcam video frames strictly while a live session is active.</div>
                <div><strong>Why:</strong> Identity verification during authorized live check-in sessions.</div>
                <div><strong>Who can access:</strong> Authorized StudyCenter Admin (ID: 82208) only.</div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={busySensor === "camera" || !isAuthenticated}
                onClick={() => void handleGrant("camera")}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{devicePermissions.camera === "granted" ? "Camera Allowed" : "Allow Camera"}</span>
              </button>
              <button
                type="button"
                disabled={busySensor === "camera" || devicePermissions.camera !== "granted"}
                onClick={() => void handleRevoke("camera")}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition disabled:opacity-40"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Revoke</span>
              </button>
            </div>
          </div>

          {/* 2. Microphone Access */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                    <Mic className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-slate-900">Microphone Access</h2>
                    <span className="text-[11px] text-slate-500">Live audio &amp; disclosed recordings</span>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getBadgeStyle(devicePermissions.microphone)}`}>
                  {devicePermissions.microphone}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                <div><strong>What is collected:</strong> Live audio input levels and spoken audio during authorized sessions.</div>
                <div><strong>Why:</strong> Two-way audio check-ins and explicitly authorized voice verification.</div>
                <div><strong>Who can access:</strong> Authorized StudyCenter Admin (ID: 82208) only.</div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={busySensor === "microphone" || !isAuthenticated}
                onClick={() => void handleGrant("microphone")}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{devicePermissions.microphone === "granted" ? "Microphone Allowed" : "Allow Microphone"}</span>
              </button>
              <button
                type="button"
                disabled={busySensor === "microphone" || devicePermissions.microphone !== "granted"}
                onClick={() => void handleRevoke("microphone")}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition disabled:opacity-40"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Revoke</span>
              </button>
            </div>
          </div>

          {/* 3. Location Access */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-slate-900">Location Access</h2>
                    <span className="text-[11px] text-slate-500">Live GPS zone verification</span>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getBadgeStyle(devicePermissions.location)}`}>
                  {devicePermissions.location}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                <div><strong>What is collected:</strong> Latitude, longitude, and street/city address only while active.</div>
                <div><strong>Why:</strong> Confirm authorized examination center / testing region compliance.</div>
                <div><strong>Who can access:</strong> Authorized StudyCenter Admin (ID: 82208) only.</div>
                {liveLocation && devicePermissions.location === "granted" && (
                  <div className="text-emerald-700 font-semibold pt-1">
                    Current Live Location: {liveLocation.shortAddress || liveLocation.address}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={busySensor === "location" || !isAuthenticated}
                onClick={() => void handleGrant("location")}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{devicePermissions.location === "granted" ? "Location Allowed" : "Allow Location"}</span>
              </button>
              <button
                type="button"
                disabled={busySensor === "location" || devicePermissions.location !== "granted"}
                onClick={() => void handleRevoke("location")}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition disabled:opacity-40"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Revoke</span>
              </button>
            </div>
          </div>

          {/* 4. Explicit Recording Consent & Device Information */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
                    <Film className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-slate-900">Disclosed Session Recording &amp; Device Info</h2>
                    <span className="text-[11px] text-slate-500">Explicitly disclosed clips + technical session ID</span>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getBadgeStyle(devicePermissions.recording)}`}>
                  {devicePermissions.recording}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                <div><strong>What is collected:</strong> Technical browser/OS/device session ID, plus audio/video clips ONLY during explicitly initiated recording sessions.</div>
                <div><strong>Why:</strong> Multi-device security isolation &amp; auditable exam review clips.</div>
                <div><strong>Zero background recording:</strong> General account login never records media automatically.</div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={busySensor === "recording" || !isAuthenticated}
                onClick={() => void handleGrant("recording")}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{devicePermissions.recording === "granted" ? "Recording Consent Active" : "Allow Disclosed Recording"}</span>
              </button>
              <button
                type="button"
                disabled={busySensor === "recording" || devicePermissions.recording !== "granted"}
                onClick={() => void handleRevoke("recording")}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition disabled:opacity-40"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Revoke</span>
              </button>
            </div>
          </div>
        </div>

        {/* Multi-Device Active Sessions Table */}
        {myDeviceSessions.length > 0 && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-blue-600" />
                  <span>Your Authenticated Devices &amp; Sessions ({myDeviceSessions.length})</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Permissions granted on one device never transfer automatically to another device. Revoke any device session below.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {myDeviceSessions.map((ds) => (
                <div key={ds.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      <span>{ds.deviceName}</span>
                      {ds.id === deviceSessionId && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-100 text-blue-800 font-bold">
                          This Device
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          ds.status === "active"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {ds.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      Session: {ds.id} &bull; Cam: {ds.cameraPermission} &bull; Mic: {ds.micPermission} &bull; Loc: {ds.locationPermission}
                    </div>
                  </div>

                  {ds.status === "active" && (
                    <button
                      type="button"
                      onClick={() => void handleRevokeDevice(ds.id)}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs shrink-0"
                    >
                      Revoke Device Session
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-start gap-3 text-xs text-blue-900">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <span>
            All consent grants, rejections, and revocations are recorded with exact timestamps, policy version (<code className="font-mono">v2026.1</code>), and your device session ID in the Consent Audit Trail.
          </span>
        </div>
      </main>

      <MainFooter />
    </div>
  );
}

export default function ConsentOnboardingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-xs text-slate-500">Loading Permissions Center...</div>}>
      <ConsentContent />
    </Suspense>
  );
}
