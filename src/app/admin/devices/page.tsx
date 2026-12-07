"use client";

import React, { useState } from "react";
import Link from "next/link";
import DeviceSessionsPanel from "@/components/admin/DeviceSessionsPanel";
import { useStore } from "@/lib/store";
import {
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  Video,
  Mic,
  MapPin,
  FileAudio,
  Clock,
  RefreshCw,
  ExternalLink,
  Wifi,
  WifiOff,
} from "lucide-react";

type PermValue = "granted" | "denied" | "prompt" | "revoked" | undefined;

function getPermissionBadge(status: PermValue) {
  switch (status) {
    case "granted":
      return {
        label: "Granted (Active)",
        className: "text-emerald-700 bg-emerald-50 border border-emerald-200",
      };
    case "revoked":
      return {
        label: "Revoked",
        className: "text-amber-800 bg-amber-50 border border-amber-200",
      };
    case "denied":
      return {
        label: "Denied",
        className: "text-rose-700 bg-rose-50 border border-rose-200",
      };
    default:
      return {
        label: "Not Granted (Prompt)",
        className: "text-slate-600 bg-slate-100 border border-slate-200",
      };
  }
}

function renderDeviceIcon(model?: string, os?: string) {
  const combined = `${model || ""} ${os || ""}`.toLowerCase();
  if (combined.includes("ipad") || combined.includes("tablet")) {
    return <Tablet className="w-6 h-6" />;
  }
  if (combined.includes("iphone") || combined.includes("android") || combined.includes("smartphone") || combined.includes("mobile")) {
    return <Smartphone className="w-6 h-6" />;
  }
  if (combined.includes("mac") || combined.includes("windows") || combined.includes("laptop")) {
    return <Laptop className="w-6 h-6" />;
  }
  return <Monitor className="w-6 h-6" />;
}

export default function DeviceStatusPage() {
  const { devices, refreshAdminTelemetry } = useStore();
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const handleSync = async (id: string) => {
    setSyncingId(id);
    try {
      await refreshAdminTelemetry();
      setRefreshTick((t) => t + 1);
    } finally {
      setTimeout(() => setSyncingId((cur) => (cur === id ? null : cur)), 450);
    }
  };

  const onlineCount = devices.filter((d) => d.status === "connected").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
            Device Status &amp; Hardware Permissions
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time diagnostics of connected user devices, browser/OS specs, client IPs, and live sensor authorizations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
              onlineCount > 0
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-slate-100 text-slate-600 border-slate-200"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${onlineCount > 0 ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
            {onlineCount} / {devices.length} Devices Online
          </span>
          <button
            type="button"
            onClick={() => void handleSync("all")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs shadow-xs transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingId === "all" ? "animate-spin text-blue-600" : ""}`} />
            <span>Refresh All</span>
          </button>
        </div>
      </div>

      {/* Devices Cards */}
      {devices.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 sm:p-14 border border-slate-200 text-center max-w-lg mx-auto shadow-xs">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <Laptop className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2">No Registered User Devices</h3>
          <p className="text-xs sm:text-sm text-slate-500 mb-6">
            User devices appear automatically with live OS, browser, IP, and permission telemetry as soon as a user signs in or joins a verified session.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/admin/accounts"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
            >
              View Registered Accounts
            </Link>
            <Link
              href="/admin/sessions"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
            >
              Manage Live Sessions
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {devices.map((device) => {
            const isConnected = device.status === "connected";
            const camBadge = getPermissionBadge(device.cameraPermission);
            const micBadge = getPermissionBadge(device.micPermission);
            const locBadge = getPermissionBadge(device.locationPermission);
            const recBadge = getPermissionBadge(device.recordingPermission);

            return (
              <div
                key={device.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center border shrink-0 ${
                          isConnected
                            ? "bg-blue-50 text-blue-600 border-blue-100"
                            : "bg-slate-100 text-slate-500 border-slate-200"
                        }`}
                      >
                        {renderDeviceIcon(device.model, device.os)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-slate-900 text-base truncate">{device.deviceName}</h3>
                        <div className="text-xs text-slate-500 truncate">
                          User: <strong className="text-slate-800">{device.childName}</strong>
                          {device.userEmail ? ` (${device.userEmail})` : ""}
                        </div>
                        {device.deviceSessionId && (
                          <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                            Session ID: {device.deviceSessionId}
                          </div>
                        )}
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border shrink-0 ${
                        isConnected
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                      <span>{isConnected ? "Online" : "Offline"}</span>
                    </span>
                  </div>

                  {/* Specs */}
                  <div className="grid grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 mb-4">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Hardware Model</span>
                      <span className="font-bold text-slate-800">{device.model}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Operating System</span>
                      <span className="font-bold text-slate-800">{device.os}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Browser Client</span>
                      <span className="font-bold text-slate-800">{device.browser}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Client IP Address</span>
                      <span className="font-mono text-slate-800">{device.ipAddress}</span>
                    </div>
                  </div>

                  {/* Real Hardware Sensor Permission Status */}
                  <div className="space-y-2 mb-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Browser Hardware Sensors
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs">
                      <div className="flex items-center gap-2 text-slate-700">
                        <Video className="w-4 h-4 text-blue-600" />
                        <span className="font-semibold">Camera Access</span>
                      </div>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg ${camBadge.className}`}>
                        {camBadge.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs">
                      <div className="flex items-center gap-2 text-slate-700">
                        <Mic className="w-4 h-4 text-indigo-600" />
                        <span className="font-semibold">Microphone Access</span>
                      </div>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg ${micBadge.className}`}>
                        {micBadge.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs">
                      <div className="flex items-center gap-2 text-slate-700">
                        <MapPin className="w-4 h-4 text-emerald-600" />
                        <span className="font-semibold">Geolocation Access</span>
                      </div>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg ${locBadge.className}`}>
                        {locBadge.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs">
                      <div className="flex items-center gap-2 text-slate-700">
                        <FileAudio className="w-4 h-4 text-purple-600" />
                        <span className="font-semibold">Recording Consent</span>
                      </div>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg ${recBadge.className}`}>
                        {recBadge.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Clock className="w-3.5 h-3.5" /> Last Sync: {device.lastSync}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/accounts/${encodeURIComponent(device.accountId || device.childId)}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition-colors"
                    >
                      <span>Account</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => void handleSync(device.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingId === device.id ? "animate-spin text-blue-600" : ""}`} />
                      <span>{syncingId === device.id ? "Syncing..." : "Refresh Diagnostics"}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DeviceSessionsPanel refreshTrigger={refreshTick} />
    </div>
  );
}
