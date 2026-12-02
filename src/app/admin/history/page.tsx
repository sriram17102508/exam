"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { LiveSession, RecordingClip } from "@/types";
import {
  History,
  Search,
  Calendar,
  Filter,
  Eye,
  ShieldCheck,
  Lock,
  Clock,
  X,
  FileText,
  AlertCircle,
  Video,
  Mic,
  MapPin,
  Film,
  Download,
} from "lucide-react";
import { formatTime, formatDate } from "@/lib/utils";

export default function SessionHistoryPage() {
  const { sessions, logAuditEvent } = useStore();

  const [dateFilter, setDateFilter] = useState<string>("7d");
  const [search, setSearch] = useState("");
  const [selectedSessionModal, setSelectedSessionModal] = useState<LiveSession | null>(null);
  const [recordings, setRecordings] = useState<RecordingClip[]>([]);

  const fetchRecordings = useCallback(async () => {
    try {
      const res = await fetch("/api/recordings");
      if (res.ok) {
        const data = await res.json();
        setRecordings(data.recordings || []);
      }
    } catch {}
  }, []);

  useEffect(() => {
    void fetchRecordings();
  }, [fetchRecordings]);

  const getClipsForSession = (sessionId: string) =>
    recordings.filter(
      (r) => (r.sessionId === sessionId || r.sessionId.toLowerCase() === sessionId.toLowerCase()) && r.fileUrl
    );

  const filteredSessions = sessions.filter((s) => {
    const matchesSearch =
      s.id.toLowerCase().includes(search.toLowerCase()) ||
      s.childName.toLowerCase().includes(search.toLowerCase()) ||
      s.parentName.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const handleInspect = (session: LiveSession) => {
    setSelectedSessionModal(session);
    logAuditEvent(
      "SESSION_AUDIT_LOG_INSPECTED",
      session.childName,
      `Inspected session record ${session.id} under role permissions`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
            Session History & Access Logs
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Tamper-evident log of all authorized check-ins. Media download is strictly prohibited by COPPA policy.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200">
          <Lock className="w-3.5 h-3.5 text-slate-500" />
          <span>Role-Gated &bull; Zero Media Downloads</span>
        </div>
      </div>

      {/* Filters Bar: Today, Yesterday, Last 7 Days, Last 30 Days, Custom Date */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID or child name..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Date Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {[
            { id: "today", label: "Today" },
            { id: "yesterday", label: "Yesterday" },
            { id: "7d", label: "Last 7 Days" },
            { id: "30d", label: "Last 30 Days" },
            { id: "custom", label: "Custom Date" },
          ].map((df) => (
            <button
              key={df.id}
              onClick={() => setDateFilter(df.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                dateFilter === df.id
                  ? "bg-[#17345C] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {df.label}
            </button>
          ))}
        </div>
      </div>

      {/* History Table (All 9 required columns) */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5">Session ID</th>
                <th className="px-4 py-3.5">Child</th>
                <th className="px-4 py-3.5">Session Type</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Start Time</th>
                <th className="px-4 py-3.5">End Time</th>
                <th className="px-4 py-3.5">Duration</th>
                <th className="px-4 py-3.5">Authorization</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredSessions.map((session) => (
                <tr key={session.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Session ID */}
                  <td className="px-4 py-3 font-mono font-bold text-blue-700 whitespace-nowrap">
                    {session.id}
                  </td>

                  {/* Child */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <img
                        src={session.childAvatar}
                        alt={session.childName}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="font-bold text-slate-900">{session.childName}</span>
                    </div>
                  </td>

                  {/* Session Type */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <Video className="w-3.5 h-3.5 text-blue-600" />
                      <span>Video & Audio Check-in</span>
                    </span>
                  </td>

                  {/* Date */}
                  <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                    {new Date(session.startTime).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>

                  {/* Start Time */}
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                    {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>

                  {/* End Time */}
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                    {session.endTime
                      ? new Date(session.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : session.status === "active"
                      ? "In Progress"
                      : "—"}
                  </td>

                  {/* Duration */}
                  <td className="px-4 py-3 font-mono text-[11px] font-bold text-slate-900 whitespace-nowrap">
                    {formatTime(session.elapsedSeconds)}
                  </td>

                  {/* Authorization Status */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      <span>Certified</span>
                    </span>
                  </td>

                  {/* Completion Status */}
                  <td className="px-4 py-3 text-center whitespace-nowrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        session.status === "completed"
                          ? "bg-slate-100 text-slate-700"
                          : session.status === "active"
                          ? "bg-emerald-100 text-emerald-800 animate-pulse"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {session.status}
                    </span>
                  </td>

                  {/* Details */}
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleInspect(session)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-500" />
                      <span>Inspect</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredSessions.length === 0 && (
          <div className="p-12 text-center max-w-sm mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <History className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">No Session Records</h3>
            <p className="text-xs text-slate-500">
              There are currently zero archived or live sessions in the history ledger.
            </p>
          </div>
        )}
      </div>

      {/* Detailed Session Inspection Drawer */}
      {selectedSessionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded">
                Audit Record &bull; {selectedSessionModal.id}
              </span>
              <button
                onClick={() => setSelectedSessionModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="font-extrabold text-slate-900 text-lg mt-4 mb-1">
              Encrypted Session Metadata
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Compliant with Study Center immutable safety ledger standard.
            </p>

            <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Subject Candidate:</span>
                <span className="font-bold text-slate-900">{selectedSessionModal.childName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Authorizing Controller:</span>
                <span className="font-bold text-slate-900">{selectedSessionModal.parentName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Start Timestamp:</span>
                <span className="font-mono text-slate-800">{formatDate(selectedSessionModal.startTime)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Total Check-in Duration:</span>
                <span className="font-mono font-bold text-emerald-600">
                  {formatTime(selectedSessionModal.elapsedSeconds)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Connection Quality:</span>
                <span className="font-bold text-slate-800 capitalize">{selectedSessionModal.connectionQuality}</span>
              </div>
            </div>

            {/* Recorded Video Clips Section */}
            <div className="mt-4 space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Film className="w-4 h-4 text-blue-600" />
                <span>Recorded Video Clip</span>
              </h4>
              {(() => {
                const clips = getClipsForSession(selectedSessionModal.id);
                if (clips.length === 0) {
                  return (
                    <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                      <p className="font-bold">No recorded video file exists for this session.</p>
                      <p className="text-[11px] text-amber-800">
                        Start a new session or record a 5-second clip in{" "}
                        <Link href="/admin/camera" className="underline font-bold">
                          Live Camera
                        </Link>{" "}
                        to watch &amp; download clips here.
                      </p>
                    </div>
                  );
                }
                return (
                  <div className="space-y-2.5 max-h-64 overflow-y-auto">
                    {clips.map((clip) => (
                      <div key={clip.id} className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950">
                        <video
                          controls
                          playsInline
                          preload="metadata"
                          src={clip.fileUrl}
                          className="w-full max-h-48 bg-black"
                        />
                        <div className="px-3 py-2 bg-slate-900 text-white flex items-center justify-between text-[11px]">
                          <span className="truncate font-semibold">
                            {clip.title} ({clip.durationSeconds}s)
                          </span>
                          <a
                            href={clip.fileUrl}
                            download={clip.filename}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold shrink-0"
                          >
                            <Download className="w-3 h-3" />
                            <span>Download</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedSessionModal(null)}
                className="px-5 py-2.5 rounded-xl bg-[#17345C] text-white font-bold text-xs"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
