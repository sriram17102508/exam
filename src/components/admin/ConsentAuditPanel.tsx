"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ConsentAuditEvent } from "@/types";
import { History, Filter, RefreshCw, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";

export default function ConsentAuditPanel() {
  const [events, setEvents] = useState<ConsentAuditEvent[]>([]);
  const [permissionFilter, setPermissionFilter] = useState<string>("all");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  const loadAuditTrail = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (permissionFilter !== "all") params.set("permissionType", permissionFilter);
      const url = `/api/consent-audit${params.toString() ? `?${params.toString()}` : ""}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const raw: ConsentAuditEvent[] = data.events || [];
        const filtered =
          actionFilter === "all"
            ? raw
            : raw.filter(
                (ev) =>
                  ev.action.toLowerCase().includes(actionFilter) ||
                  (ev.newStatus || "").toLowerCase() === actionFilter
              );
        setEvents(filtered);
      }
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  }, [permissionFilter, actionFilter]);

  useEffect(() => {
    void loadAuditTrail();
  }, [loadAuditTrail]);

  const statusPill = (value: string) => {
    const v = value.toLowerCase();
    if (v === "granted" || v === "accepted") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3" /> {value}
        </span>
      );
    }
    if (v === "revoked" || v === "denied" || v === "rejected") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle className="w-3 h-3" /> {value}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-50 text-amber-700 border border-amber-200">
        <AlertTriangle className="w-3 h-3" /> {value}
      </span>
    );
  };

  return (
    <section className="mt-6 bg-white rounded-3xl border border-slate-100 shadow-xs p-5 sm:p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#17345C] flex items-center gap-2">
            <History className="w-5 h-5 text-blue-600" />
            Immutable Consent Audit Trail ({events.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tracks User ID, permission type, accepted/rejected/revoked status, consent &amp; revocation timestamps, device/session ID, and policy version.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={permissionFilter}
              onChange={(e) => setPermissionFilter(e.target.value)}
              className="bg-transparent font-bold text-slate-700 focus:outline-none"
            >
              <option value="all">All Permissions</option>
              <option value="camera">Camera</option>
              <option value="microphone">Microphone</option>
              <option value="location">Location</option>
              <option value="recording">Recording</option>
            </select>
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-bold text-slate-700 focus:outline-none"
          >
            <option value="all">All Actions</option>
            <option value="granted">Granted</option>
            <option value="denied">Rejected / Denied</option>
            <option value="revoked">Revoked</option>
          </select>

          <button
            type="button"
            onClick={() => void loadAuditTrail()}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-500">
          {loading ? "Loading consent audit trail..." : "No consent audit events match the active filters."}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 pr-3">User / Account ID</th>
                <th className="py-2.5 px-3">Permission Type</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Consent Timestamp</th>
                <th className="py-2.5 px-3">Revocation Timestamp</th>
                <th className="py-2.5 px-3">Device / Session ID</th>
                <th className="py-2.5 pl-3">Policy Version</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-3">
                    <Link
                      href={`/admin/accounts/${encodeURIComponent(ev.accountId)}`}
                      className="font-bold text-blue-700 hover:underline block"
                    >
                      {ev.accountName}
                    </Link>
                    <span className="font-mono text-[10px] text-slate-500">{ev.accountId}</span>
                  </td>
                  <td className="py-2.5 px-3 font-bold capitalize text-slate-800">
                    {ev.permissionType}
                  </td>
                  <td className="py-2.5 px-3">
                    {statusPill(ev.newStatus || ev.action)}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                    {new Date(ev.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-rose-600">
                    {ev.revocationTimestamp
                      ? new Date(ev.revocationTimestamp).toLocaleString()
                      : "—"}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                    {ev.deviceId || ev.sessionId || "—"}
                  </td>
                  <td className="py-2.5 pl-3 font-mono text-[11px] text-slate-600">
                    {ev.consentVersion}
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
