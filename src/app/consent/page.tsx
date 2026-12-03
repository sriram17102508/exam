"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { useStore } from "@/lib/store";
import { DeviceSession, Invitation } from "@/types";
import {
  Video,
  Mic,
  MapPin,
  Smartphone,
  AlertCircle,
  ArrowRight,
  Radio,
  Film,
  Info,
  Sparkles,
} from "lucide-react";

function ConsentContent() {
  const router = useRouter();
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

  const handleToggleAllPermissions = async (checked: boolean) => {
    setBusySensor("all");
    try {
      const sensors: Array<"camera" | "microphone" | "location" | "recording"> = [
        "camera",
        "microphone",
        "location",
        "recording",
      ];
      for (const s of sensors) {
        if (checked) {
          await grantSensorPermission(s);
        } else {
          await revokeSensorPermission(s);
        }
      }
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
  const allGranted =
    devicePermissions.camera === "granted" &&
    devicePermissions.microphone === "granted" &&
    devicePermissions.location === "granted" &&
    devicePermissions.recording === "granted";
  const anyGranted =
    devicePermissions.camera === "granted" ||
    devicePermissions.microphone === "granted" ||
    devicePermissions.location === "granted" ||
    devicePermissions.recording === "granted";
  const overallStatus = allGranted
    ? "granted"
    : anyGranted
    ? "partial"
    : devicePermissions.camera === "revoked" ||
      devicePermissions.microphone === "revoked" ||
      devicePermissions.location === "revoked"
    ? "revoked"
    : "prompt";
  const isBusy = busySensor !== null;
  const canProceed = allGranted && !isBusy && isAuthenticated;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-800 font-sans">
      <MainNavbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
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

        {/* Single Line & Single Checkbox Permission Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-black text-[#17345C]">
                Device Permission Consent
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Check the single box below to grant all 4 device permissions via your browser, or uncheck anytime to revoke.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full self-start sm:self-auto">
              Single Opt-In Control
            </span>
          </div>

          <label
            title="Camera, Microphone, Location & Disclosed Recording — collected only during active authorized sessions for StudyCenter Admin (ID: 82208)."
            className={`flex items-center justify-between gap-3 py-3 px-3 rounded-2xl border border-slate-100 bg-slate-50/60 transition ${
              !isAuthenticated
                ? "opacity-60 cursor-not-allowed"
                : "cursor-pointer hover:bg-blue-50/40 hover:border-blue-200"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <input
                type="checkbox"
                checked={allGranted}
                disabled={isBusy || !isAuthenticated}
                onChange={(e) => {
                  void handleToggleAllPermissions(e.target.checked);
                }}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0 cursor-pointer"
              />

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                  <Video className="w-3.5 h-3.5 text-blue-600" />
                </span>
                <span className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                  <Mic className="w-3.5 h-3.5 text-indigo-600" />
                </span>
                <span className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                </span>
                <span className="w-7 h-7 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center">
                  <Film className="w-3.5 h-3.5 text-purple-600" />
                </span>
              </div>

              <div className="min-w-0 flex-1 text-xs sm:text-sm truncate font-bold text-slate-900">
                Sralya will monitor your work and give the report
                {liveLocation && devicePermissions.location === "granted" && (
                  <span className="font-normal text-xs text-emerald-700 ml-2">
                    ({liveLocation.shortAddress || liveLocation.address})
                  </span>
                )}
              </div>
            </div>

            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border shrink-0 ${getBadgeStyle(overallStatus)}`}>
              {isBusy ? "UPDATING..." : overallStatus}
            </span>
          </label>
        </div>

        {/* Prominent Proceed Banner with Large Continue CTA */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0F1E36] via-[#17345C] to-[#2563EB] text-white p-6 sm:p-8 shadow-xl border border-blue-800/40 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-blue-100 text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              {canProceed ? "Ready to Proceed" : "Consent Required"}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Your Permission Preferences Are Saved for This Device
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/90 max-w-xl">
              {canProceed
                ? "You can return anytime to review, enable, or revoke individual device permissions. Click the button below to enter your StudyCenter dashboard."
                : "Please click the consent checkbox above to grant device permissions and enable the Continue to User Dashboard button."}
            </p>
          </div>

          <button
            type="button"
            disabled={!canProceed}
            onClick={() => {
              if (canProceed) router.push("/");
            }}
            className={`font-melody w-full md:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 sm:py-5 rounded-2xl font-black text-base sm:text-lg transition-all shrink-0 ${
              canProceed
                ? "bg-white hover:bg-blue-50 text-[#17345C] shadow-lg hover:scale-[1.02] active:scale-[0.99] cursor-pointer"
                : "bg-white/20 text-white/55 border border-white/20 shadow-none cursor-not-allowed"
            }`}
          >
            <span>Continue to User Dashboard</span>
            <ArrowRight className="w-5 h-5" />
          </button>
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
