"use client";

import DeviceSessionsPanel from "@/components/admin/DeviceSessionsPanel";

import React, { useState } from "react";
import { useStore } from "@/lib/store";
import {
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  Wifi,
  WifiOff,
  Video,
  Mic,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Shield,
} from "lucide-react";

export default function DeviceStatusPage() {
  const { devices, updateDevicePermission } = useStore();
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const handleSync = (id: string) => {
    setSyncingId(id);
    setTimeout(() => setSyncingId(null), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
            Device Status & Hardware Permissions
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time diagnostics of registered tablets, OS versions, and browser sensor authorizations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">
            {devices.filter((d) => d.status === "connected").length} / {devices.length} Devices Online
          </span>
        </div>
      </div>

      {/* Devices Cards */}
      {devices.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 sm:p-14 border border-slate-200 text-center max-w-lg mx-auto shadow-xs">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <Smartphone className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2">No Registered Devices</h3>
          <p className="text-xs sm:text-sm text-slate-500 mb-6">
            Candidate devices pair automatically when students connect via direct login meeting links or registered profiles.
          </p>
          <div className="flex items-center justify-center gap-3">
            <a
              href="/admin/children"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
            >
              Register Candidate Profile
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {devices.map((device) => {
          const isConnected = device.status === "connected";

          return (
            <div
              key={device.id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                      <Smartphone className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">{device.deviceName}</h3>
                      <div className="text-xs text-slate-500">
                        Paired with <strong>{device.childName}</strong>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      isConnected
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    {device.status}
                  </span>
                </div>

                {/* Specs */}
                <div className="grid grid-cols-2 gap-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 mb-4">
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
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">IP Address</span>
                    <span className="font-mono text-slate-800">{device.ipAddress}</span>
                  </div>
                </div>

                {/* Sensor Permission Toggles / Status */}
                <div className="space-y-2 mb-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Browser Hardware Sensors
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Video className="w-4 h-4 text-blue-600" />
                      <span className="font-semibold">Camera Access:</span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      Prompt On-Demand
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Mic className="w-4 h-4 text-indigo-600" />
                      <span className="font-semibold">Microphone Access:</span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      Prompt On-Demand
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <MapPin className="w-4 h-4 text-emerald-600" />
                      <span className="font-semibold">Geolocation Access:</span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      Authorized by Policy
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1 font-mono text-[11px]">
                  <Clock className="w-3.5 h-3.5" /> Synced: {device.lastSync}
                </span>

                <button
                  onClick={() => handleSync(device.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingId === device.id ? "animate-spin text-blue-600" : ""}`} />
                  <span>{syncingId === device.id ? "Syncing..." : "Ping Diagnostics"}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
      )}

      <DeviceSessionsPanel />
    </div>
  );
}
