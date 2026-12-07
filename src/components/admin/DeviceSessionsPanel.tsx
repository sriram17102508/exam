"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { DeviceSession } from "@/types";
import { Laptop, Ban, CheckCircle2, XCircle, Clock, ShieldCheck, RefreshCw } from "lucide-react";

export default function DeviceSessionsPanel({ refreshTrigger = 0 }: { refreshTrigger?: number }) {
  const { serverDeviceSessions, revokeRemoteDeviceSession } = useStore();
  const [sessions, setSessions] = useState<DeviceSession[]>([]);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/device-sessions", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSessions(data.deviceSessions || []);
      }
    } catch {}
  }, []);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions, refreshTrigger]);

  const displayedSessions = sessions.length > 0 ? sessions : serverDeviceSessions;

  const permChipClass = (val?: string) => {
    if (val === "granted") return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    if (val === "denied" || val === "revoked") return "bg-rose-50 text-rose-700 border border-rose-200";
    return "bg-slate-100 text-slate-700 border border-slate-200";
  };

  const handleRevoke = async (deviceSessionId: string) => {
    setRevokingId(deviceSessionId);
    try {
      await revokeRemoteDeviceSession(deviceSessionId);
      await loadSessions();
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <section className="mt-6 bg-white rounded-3xl border border-slate-100 shadow-xs p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#17345C] flex items-center gap-2">
            <Laptop className="w-5 h-5 text-blue-600" />
            Multi-Device Authenticated Sessions ({displayedSessions.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Each device maintains independent Camera, Microphone, Location, and Recording consent state. Revoking a session blocks telemetry on that device immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadSessions()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Sessions
        </button>
      </div>

      {displayedSessions.length === 0 ? (
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-500">
          No candidate device sessions registered yet. Log in from a browser to create an authenticated device session.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 pr-3">Candidate</th>
                <th className="py-2.5 px-3">Device / Browser / OS</th>
                <th className="py-2.5 px-3">Session Status</th>
                <th className="py-2.5 px-3">Per-Device Permissions</th>
                <th className="py-2.5 px-3">Last Active</th>
                <th className="py-2.5 pl-3 text-right">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedSessions.map((ds) => (
                <tr key={ds.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-3">
                    <Link
                      href={`/admin/accounts/${encodeURIComponent(ds.accountId)}`}
                      className="font-bold text-blue-700 hover:underline block"
                    >
                      {ds.userName}
                    </Link>
                    <span className="text-[11px] text-slate-500">{ds.userEmail}</span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-800">{ds.deviceName}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {ds.deviceModel ? `${ds.deviceModel} • ` : ""}
                      {ds.browser} &bull; {ds.os}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {ds.id}
                      {ds.ipAddress ? ` • IP: ${ds.ipAddress}` : ""}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    {ds.status === "active" ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> Active
                      </span>
                    ) : ds.status === "signed_out" ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                        <Clock className="w-3 h-3" /> Signed Out
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        <XCircle className="w-3 h-3" /> Revoked
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
                      <span className={`px-2 py-0.5 rounded ${permChipClass(ds.cameraPermission)}`}>
                        Cam: <strong>{ds.cameraPermission}</strong>
                      </span>
                      <span className={`px-2 py-0.5 rounded ${permChipClass(ds.micPermission)}`}>
                        Mic: <strong>{ds.micPermission}</strong>
                      </span>
                      <span className={`px-2 py-0.5 rounded ${permChipClass(ds.locationPermission)}`}>
                        Loc: <strong>{ds.locationPermission}</strong>
                      </span>
                      <span className={`px-2 py-0.5 rounded ${permChipClass(ds.recordingConsent)}`}>
                        Rec: <strong>{ds.recordingConsent}</strong>
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(ds.lastActive).toLocaleString()}
                    </span>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    {ds.status === "active" ? (
                      <button
                        type="button"
                        onClick={() => void handleRevoke(ds.id)}
                        disabled={revokingId === ds.id}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] disabled:opacity-60"
                      >
                        <Ban className="w-3 h-3" />
                        <span>{revokingId === ds.id ? "Revoking..." : "Revoke Device Session"}</span>
                      </button>
                    ) : ds.status === "signed_out" ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                        <Clock className="w-3.5 h-3.5" /> Signed Out
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-500">
                        <ShieldCheck className="w-3.5 h-3.5" /> Access Blocked
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
