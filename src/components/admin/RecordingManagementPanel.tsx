"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { RecordingClip } from "@/types";
import {
  FileAudio,
  Film,
  Play,
  Download,
  Trash2,
  ShieldCheck,
  RefreshCw,
  Clock,
} from "lucide-react";

export default function RecordingManagementPanel() {
  const [recordings, setRecordings] = useState<RecordingClip[]>([]);
  const [selectedClip, setSelectedClip] = useState<RecordingClip | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadRecordings = useCallback(async () => {
    try {
      const res = await fetch("/api/recordings", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setRecordings(data.recordings || []);
      }
    } catch {}
  }, []);

  useEffect(() => {
    void loadRecordings();
  }, [loadRecordings]);

  const handleDeleteOne = async (id: string) => {
    setBusy(id);
    try {
      const res = await fetch(`/api/recordings?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setRecordings((prev) => prev.filter((r) => r.id !== id));
        if (selectedClip?.id === id) setSelectedClip(null);
        setStatusMessage("Deleted recording from storage.");
      }
    } finally {
      setBusy(null);
    }
  };

  const handleRetentionPurge = async (retentionDays: number) => {
    setBusy(`purge-${retentionDays}`);
    try {
      const res = await fetch(
        `/api/recordings?retentionDays=${encodeURIComponent(retentionDays)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        const data = await res.json();
        await loadRecordings();
        setStatusMessage(
          `Retention policy (${retentionDays}d) applied: removed ${data.deletedCount ?? 0} expired recording(s).`
        );
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="mt-6 bg-white rounded-3xl border border-slate-100 shadow-xs p-5 sm:p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#17345C] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            Authorized Recording Governance &amp; Retention ({recordings.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Play recorded audio/video, inspect explicit consent metadata, download authorized clips, or purge by retention window.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRetentionPurge(30)}
            disabled={busy === "purge-30"}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold disabled:opacity-60"
          >
            <Clock className="w-3.5 h-3.5" /> Purge &gt; 30 Days
          </button>
          <button
            type="button"
            onClick={() => void handleRetentionPurge(7)}
            disabled={busy === "purge-7"}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold disabled:opacity-60"
          >
            <Trash2 className="w-3.5 h-3.5" /> Purge &gt; 7 Days
          </button>
          <button
            type="button"
            onClick={() => void loadRecordings()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="px-3.5 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-medium flex items-center justify-between">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="font-bold text-blue-600 hover:text-blue-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {selectedClip && (
        <div className="p-4 rounded-2xl bg-slate-950 text-white space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <div>
              <span className="font-bold">{selectedClip.title}</span>
              <span className="ml-2 text-slate-400 font-mono">
                {selectedClip.type.toUpperCase()} &bull; {selectedClip.durationSeconds}s &bull; Consent:{" "}
                {selectedClip.consentStatus || "granted"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedClip(null)}
              className="text-slate-300 hover:text-white font-bold"
            >
              Close Player
            </button>
          </div>
          {selectedClip.type === "audio" ? (
            <audio controls autoPlay src={selectedClip.fileUrl} className="w-full" />
          ) : (
            <video
              controls
              autoPlay
              playsInline
              src={selectedClip.fileUrl}
              className="w-full max-h-80 rounded-xl bg-black"
            />
          )}
        </div>
      )}

      {recordings.length === 0 ? (
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-500">
          No authorized session recordings are currently stored.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 pr-3">Recording</th>
                <th className="py-2.5 px-3">Candidate</th>
                <th className="py-2.5 px-3">Consent &amp; Policy</th>
                <th className="py-2.5 px-3">Date &amp; Duration</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recordings.map((clip) => (
                <tr key={clip.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2 font-bold text-slate-900">
                      {clip.type === "audio" ? (
                        <FileAudio className="w-4 h-4 text-indigo-600 shrink-0" />
                      ) : (
                        <Film className="w-4 h-4 text-blue-600 shrink-0" />
                      )}
                      <span>{clip.title}</span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500">
                      Session {clip.sessionId} &bull; {(clip.fileSizeBytes / 1024).toFixed(1)} KB
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <Link
                      href={`/admin/accounts/${encodeURIComponent(clip.accountId)}`}
                      className="font-bold text-blue-700 hover:underline"
                    >
                      {clip.accountName}
                    </Link>
                  </td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Consent: {clip.consentStatus || "granted"}
                    </span>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      Auth: {clip.authorizedBy}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                    <div>{new Date(clip.createdAt).toLocaleString()}</div>
                    <div className="text-slate-400">Duration: {clip.durationSeconds}s</div>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedClip(clip)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px]"
                      >
                        <Play className="w-3 h-3 fill-white" /> Play
                      </button>
                      {clip.fileUrl && (
                        <a
                          href={`${clip.fileUrl}&download=1`}
                          download={clip.filename}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px]"
                        >
                          <Download className="w-3 h-3" /> Download
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleDeleteOne(clip.id)}
                        disabled={busy === clip.id}
                        className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                        title="Delete recording"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
