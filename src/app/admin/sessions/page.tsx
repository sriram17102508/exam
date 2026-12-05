"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { LiveSession, SessionState, RecordingClip, Invitation } from "@/types";
import {
  Radio,
  Plus,
  Play,
  Square,
  Clock,
  Video,
  Mic,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye,
  X,
  Filter,
  Search,
  Trash2,
  RotateCcw,
  Copy,
  Check,
  Share2,
  ExternalLink,
  Sparkles,
  Film,
  Download,
} from "lucide-react";
import { formatTime, formatDate } from "@/lib/utils";

export default function LiveSessionsPage() {
  const {
    sessions,
    childrenList,
    createSessionRequest,
    startSession,
    endSession,
    deleteSession,
    clearAllSessions,
    resetSampleSessions,
  } = useStore();

  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedSessionModal, setSelectedSessionModal] = useState<LiveSession | null>(null);
  const [newlyCreatedSession, setNewlyCreatedSession] = useState<LiveSession | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [recordings, setRecordings] = useState<RecordingClip[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [latestInvitation, setLatestInvitation] = useState<Invitation | null>(null);

  const fetchRecordings = useCallback(async () => {
    try {
      const [recRes, invRes] = await Promise.all([
        fetch("/api/recordings", { cache: "no-store" }),
        fetch("/api/invitations", { cache: "no-store" }),
      ]);
      if (recRes.ok) {
        const data = await recRes.json();
        setRecordings(data.recordings || []);
      }
      if (invRes.ok) {
        const invData = await invRes.json();
        setInvitations(invData.invitations || []);
      }
    } catch {}
  }, []);

  useEffect(() => {
    void fetchRecordings();
    let ch: BroadcastChannel | null = null;
    try {
      ch = new BroadcastChannel("studycenter_recordings_relay");
      ch.onmessage = (ev) => {
        if (ev.data?.type === "RECORDING_SAVED") {
          void fetchRecordings();
        }
      };
    } catch {}
    return () => {
      if (ch) ch.close();
    };
  }, [fetchRecordings]);

  const getClipsForSession = (sessionId: string) =>
    recordings.filter(
      (r) =>
        (r.sessionId === sessionId || r.sessionId.toLowerCase() === sessionId.toLowerCase()) &&
        Boolean(r.fileUrl)
    );

  // Deduplicate children list by name and id - NO DUPLICATE DATAS:
  const uniqueChildren = Array.from(
    new Map(childrenList.map((c) => [c.name.trim().toLowerCase(), c])).values()
  );

  // Create form state
  const [selectedChildId, setSelectedChildId] = useState(uniqueChildren[0]?.id || "guest");
  const [inviteUserName, setInviteUserName] = useState("");
  const [maxDuration, setMaxDuration] = useState(60);
  const [reason, setReason] = useState("Live examination proctoring & safety verification");

  const copyToClipboard = (text: string, type: "id" | "link", key: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      if (type === "id") {
        setCopiedId(key);
        setTimeout(() => setCopiedId(null), 2500);
      } else {
        setCopiedLink(key);
        setTimeout(() => setCopiedLink(null), 2500);
      }
    }
  };

  const filteredSessions = sessions.filter((s) => {
    const matchesFilter = filterStatus === "all" || s.status === filterStatus;
    const matchesSearch =
      (s.id || "").toLowerCase().includes(search.toLowerCase()) ||
      (s.childName || "").toLowerCase().includes(search.toLowerCase()) ||
      (s.parentName || "").toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetName =
      selectedChildId === "guest" || uniqueChildren.length === 0
        ? inviteUserName.trim() || "Invited Candidate"
        : uniqueChildren.find((c) => c.id === selectedChildId)?.name;
    const createdSession = createSessionRequest(
      selectedChildId || "guest",
      Number(maxDuration),
      reason,
      targetName
    );
    try {
      const res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitedName: targetName || "Invited Candidate",
          purpose: reason,
          maxDurationMinutes: Number(maxDuration),
          expiresInHours: 48,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.invitation) {
          setLatestInvitation(data.invitation);
        }
        await fetchRecordings();
      }
    } catch {}
    setIsCreateModalOpen(false);
    setInviteUserName("");
    setNewlyCreatedSession(createdSession);
  };

  const handleRevokeInvitation = async (invitationId: string) => {
    try {
      const res = await fetch("/api/invitations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "revoke", id: invitationId }),
      });
      if (res.ok) {
        await fetchRecordings();
      }
    } catch {}
  };

  const getStatusBadge = (status: SessionState) => {
    switch (status) {
      case "active":
        return "bg-emerald-100 text-emerald-800 border-emerald-200 animate-pulse";
      case "ready":
        return "bg-indigo-100 text-indigo-800 border-indigo-200";
      case "awaiting_permission":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "completed":
        return "bg-slate-100 text-slate-700 border-slate-200";
      case "expired":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "declined":
      case "disconnected":
        return "bg-rose-100 text-rose-800 border-rose-200";
      case "pending":
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
            Live Session Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Explicitly authorized, time-bound check-ins. All sessions auto-terminate upon expiration.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {sessions.length > 0 ? (
            <button
              onClick={clearAllSessions}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs shadow-xs transition-all"
              title="Remove all sessions"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove All ({sessions.length})</span>
            </button>
          ) : (
            <button
              onClick={resetSampleSessions}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold text-xs shadow-xs transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Demo Sessions (4)</span>
            </button>
          )}

          <Link
            href="/session/join"
            target="_blank"
            className="font-melody inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold text-xs shadow-xs transition-all"
            title="Open student check-in room in a new browser tab"
          >
            <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
            <span>Open Student Join Room</span>
          </Link>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Session Request</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, child, or parent..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {["all", "active", "ready", "awaiting_permission", "completed", "expired"].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all whitespace-nowrap ${
                filterStatus === st
                  ? "bg-[#17345C] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Sessions Table (10 Columns required) */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5">Session ID</th>
                <th className="px-4 py-3.5">Candidate Name</th>
                <th className="px-4 py-3.5">Exam Controller / Board</th>
                <th className="px-3 py-3.5 text-center">Camera</th>
                <th className="px-3 py-3.5 text-center">Audio</th>
                <th className="px-3 py-3.5 text-center">Location</th>
                <th className="px-4 py-3.5">Start Time</th>
                <th className="px-4 py-3.5">Duration</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredSessions.map((session) => (
                <tr key={session.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Session ID */}
                  <td className="px-4 py-3 font-mono font-bold text-blue-700 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span>{session.id}</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(session.id, "id", session.id)}
                        className="p-1 rounded hover:bg-blue-100 text-slate-400 hover:text-blue-600 transition-colors"
                        title="Copy Meeting ID"
                      >
                        {copiedId === session.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>

                  {/* Child Name & Avatar */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <img
                        src={session.childAvatar}
                        alt={session.childName}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <span className="font-bold text-slate-900">{session.childName}</span>
                    </div>
                  </td>

                  {/* Parent Account */}
                  <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                    {session.parentName}
                  </td>

                  {/* Camera Status */}
                  <td className="px-3 py-3 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex p-1.5 rounded-lg ${
                        session.cameraStatus === "active"
                          ? "bg-emerald-100 text-emerald-700"
                          : session.cameraStatus === "denied"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-slate-100 text-slate-400"
                      }`}
                      title={`Camera: ${session.cameraStatus}`}
                    >
                      <Video className="w-3.5 h-3.5" />
                    </span>
                  </td>

                  {/* Audio Status */}
                  <td className="px-3 py-3 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex p-1.5 rounded-lg ${
                        session.audioStatus === "active"
                          ? "bg-emerald-100 text-emerald-700"
                          : session.audioStatus === "muted"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-slate-100 text-slate-400"
                      }`}
                      title={`Audio: ${session.audioStatus}`}
                    >
                      <Mic className="w-3.5 h-3.5" />
                    </span>
                  </td>

                  {/* Location Status */}
                  <td className="px-3 py-3 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex p-1.5 rounded-lg ${
                        session.locationStatus === "active"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-400"
                      }`}
                      title={`Location: ${session.locationStatus}`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                    </span>
                  </td>

                  {/* Start Time */}
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {formatDate(session.startTime)}
                  </td>

                  {/* Duration */}
                  <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px]">
                    <span className="font-bold text-slate-900">
                      {formatTime(session.elapsedSeconds)}
                    </span>{" "}
                    / {session.maxDurationMinutes}:00
                  </td>

                  {/* Session Status */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusBadge(
                        session.status
                      )}`}
                    >
                      {session.status.replace("_", " ")}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {session.status === "ready" && (
                        <button
                          onClick={() => startSession(session.id)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-xs"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Start</span>
                        </button>
                      )}

                      {session.status === "active" && (
                        <>
                          <Link
                            href="/admin/camera"
                            className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px]"
                          >
                            Live
                          </Link>
                          <button
                            onClick={() => endSession(session.id, "Ended by user")}
                            className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px]"
                            title="End active session"
                          >
                            <Square className="w-3 h-3 fill-white" />
                          </button>
                        </>
                      )}

                      {/* Copy Shareable Link */}
                      <button
                        type="button"
                        onClick={() => {
                          const base = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
                          copyToClipboard(`${base}/session/join?id=${session.id}`, "link", session.id);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Copy student check-in invite link"
                      >
                        {copiedLink === session.id ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Share2 className="w-4 h-4" />
                        )}
                      </button>

                      {/* Direct Link to Student Join Room */}
                      <Link
                        href={`/session/join?id=${session.id}`}
                        target="_blank"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Open student check-in room in new tab"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>

                      {/* Recorded Video Clip Shortcut */}
                      {getClipsForSession(session.id).length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedSessionModal(session)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] border border-indigo-200 transition-colors"
                          title="Watch recorded video clip"
                        >
                          <Film className="w-3 h-3" />
                          <span>Video</span>
                        </button>
                      )}

                      <button
                        onClick={() => setSelectedSessionModal(session)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                        title="View session details and recorded video clip"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => deleteSession(session.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete session record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State when no sessions match or all sessions removed */}
        {filteredSessions.length === 0 && (
          <div className="p-12 text-center max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 border border-blue-100">
              <Radio className="w-7 h-7" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 mb-1">
              No Live Sessions Found
            </h3>
            <p className="text-xs text-slate-500 mb-5 leading-relaxed">
              There are currently zero active or scheduled check-in sessions. All 4 demo sessions have been removed.
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Session</span>
              </button>
              <button
                onClick={resetSampleSessions}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore 4 Sessions</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Persisted Admin User Invitations Section */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="font-bold text-[#17345C] text-base">
              Persisted Candidate Invitations ({invitations.length})
            </h2>
            <p className="text-xs text-slate-500">
              Unique token-gated links with expiration tracking and user-account association
            </p>
          </div>
          {latestInvitation && (
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs">
              <span className="font-bold text-emerald-800">
                Latest Token: <code className="font-mono">{latestInvitation.token}</code>
              </span>
              <button
                type="button"
                onClick={() => {
                  const base = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
                  copyToClipboard(
                    `${base}/session/join?invite=${encodeURIComponent(latestInvitation.token)}`,
                    "link",
                    latestInvitation.id
                  );
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700"
              >
                {copiedLink === latestInvitation.id ? "Copied!" : "Copy Invite URL"}
              </button>
            </div>
          )}
        </div>

        {invitations.length === 0 ? (
          <p className="text-xs text-slate-500">
            No persistent invitations issued yet. Use &ldquo;Create Session&rdquo; above to generate an invitation token.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2 pr-3">Token</th>
                  <th className="py-2 px-3">Intended / Registered User</th>
                  <th className="py-2 px-3">Purpose</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Expires At</th>
                  <th className="py-2 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invitations.map((inv) => {
                  const joinUrl =
                    typeof window !== "undefined"
                      ? `${window.location.origin}/session/join?invite=${encodeURIComponent(inv.token)}`
                      : `/session/join?invite=${encodeURIComponent(inv.token)}`;
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-mono font-bold text-blue-700">
                        {inv.token}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900">
                          {inv.acceptedByName || inv.invitedName || "Candidate"}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {inv.acceptedByEmail || inv.invitedEmail || "Unclaimed"}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{inv.purpose}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                            inv.status === "accepted"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : inv.status === "pending"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                        {new Date(inv.expiresAt).toLocaleString()}
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => copyToClipboard(joinUrl, "link", inv.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px]"
                          >
                            {copiedLink === inv.id ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedLink === inv.id ? "Copied" : "Copy Link"}</span>
                          </button>
                          <Link
                            href={`/session/join?invite=${encodeURIComponent(inv.token)}`}
                            target="_blank"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                            title="Open Invitation Join Link"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                          {inv.status === "pending" && (
                            <button
                              type="button"
                              onClick={() => void handleRevokeInvitation(inv.id)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px]"
                              title="Revoke invitation link"
                            >
                              <XCircle className="w-3 h-3" />
                              <span>Revoke</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Session Details Drawer / Modal */}
      {selectedSessionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded">
                ID: {selectedSessionModal.id}
              </span>
              <button
                onClick={() => setSelectedSessionModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="font-extrabold text-slate-900 text-lg mt-4 mb-2">
              Session Telemetry & Audit Record
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Reason: <em>"{selectedSessionModal.reason}"</em>
            </p>

            <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Child:</span>
                <span className="font-bold text-slate-900">{selectedSessionModal.childName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Requested By:</span>
                <span className="font-bold text-slate-900">{selectedSessionModal.requestedBy}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Maximum Approved Duration:</span>
                <span className="font-bold text-slate-900">{selectedSessionModal.maxDurationMinutes} Minutes</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Elapsed Check-in Time:</span>
                <span className="font-bold text-emerald-600">{formatTime(selectedSessionModal.elapsedSeconds)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Status:</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${getStatusBadge(selectedSessionModal.status)}`}>
                  {selectedSessionModal.status}
                </span>
              </div>
              {selectedSessionModal.sessionNotes && (
                <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-600">
                  <strong>Notes:</strong> {selectedSessionModal.sessionNotes}
                </div>
              )}
            </div>

            {/* Recorded Video Clip Player */}
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-blue-600" />
                  <span>Recorded Session Video Clip</span>
                </h4>
              </div>

              {(() => {
                const clips = getClipsForSession(selectedSessionModal.id).filter((c) => c.fileUrl);
                if (clips.length === 0) {
                  return (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                      <p className="font-bold">No video clip was saved for this session.</p>
                      <p className="text-[11px] text-amber-800 leading-relaxed">
                        Sessions completed before video clip capture was enabled do not have stored media files. Start a new live session or click <strong>Record 5s Clip</strong> in Live Camera to capture &amp; replay video here.
                      </p>
                      <Link
                        href="/admin/camera"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] transition-colors"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Open Live Camera to Record</span>
                      </Link>
                    </div>
                  );
                }

                return (
                  <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                    {clips.map((clip) => (
                      <div key={clip.id} className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950">
                        {clip.type === "audio" ? (
                          <div className="p-3 bg-slate-900">
                            <audio
                              controls
                              preload="metadata"
                              src={clip.fileUrl}
                              className="w-full h-10"
                            />
                          </div>
                        ) : (
                          <video
                            controls
                            playsInline
                            preload="metadata"
                            src={clip.fileUrl}
                            className="w-full max-h-56 bg-black"
                          />
                        )}
                        <div className="px-3.5 py-2.5 bg-slate-900 text-white flex items-center justify-between gap-2 text-[11px]">
                          <div className="truncate">
                            <span className="font-bold">{clip.title}</span>
                            <span className="text-slate-400 ml-2 font-mono">
                              {clip.durationSeconds}s &bull; {(clip.fileSizeBytes / 1024).toFixed(1)} KB
                            </span>
                          </div>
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
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Session Request Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-base">Create Session &amp; Invite User</h3>
              <button onClick={() => setIsCreateModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 mt-6">
              {uniqueChildren.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Select User or Invite New
                  </label>
                  <select
                    value={selectedChildId}
                    onChange={(e) => setSelectedChildId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="guest">+ Invite New User via Link</option>
                    {uniqueChildren.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.grade})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {(selectedChildId === "guest" || uniqueChildren.length === 0) && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Invited User Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Karthik Raja"
                    value={inviteUserName}
                    onChange={(e) => setInviteUserName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Maximum Duration (Auto-Terminates)
                </label>
                <select
                  value={maxDuration}
                  onChange={(e) => setMaxDuration(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={15}>15 Minutes (Quick Check-in)</option>
                  <option value={30}>30 Minutes (Standard Session)</option>
                  <option value={60}>1 Hour (Default Exam Check)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Purpose / Reason
                </label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-[11px] text-blue-900 leading-relaxed">
                <strong>Recording Rule:</strong> Once the invited user opens the link, approves the Disclaimer, and logs in, video &amp; audio automatically start streaming and recording.
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
                >
                  Generate Invite ID &amp; Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Generated Session & Meeting Invite Modal */}
      {newlyCreatedSession && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 animate-in zoom-in-95 duration-200 border border-blue-100 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Session Created Successfully
                </span>
              </div>
              <button
                onClick={() => setNewlyCreatedSession(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 text-center space-y-1">
              <h3 className="font-extrabold text-slate-900 text-xl tracking-tight">
                Meeting ID & Join Portal Ready
              </h3>
              <p className="text-xs text-slate-500">
                Share this Meeting ID or Link with <strong>{newlyCreatedSession.childName}</strong>. Once they log in, check the consent tick marks, and authorize media, the live feed activates here.
              </p>
            </div>

            {/* Big Meeting ID Display */}
            <div className="mt-5 p-4 rounded-2xl bg-blue-50/80 border border-blue-200 text-center space-y-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Meeting ID / Session Code
              </span>
              <div className="flex items-center justify-center gap-3">
                <span className="font-mono text-2xl font-black text-[#17345C] tracking-wider select-all">
                  {newlyCreatedSession.id}
                </span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(newlyCreatedSession.id, "id", "modal-id")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-blue-700 border border-blue-300 font-bold text-xs shadow-xs transition-colors"
                >
                  {copiedId === "modal-id" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy ID</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Shareable Link Input */}
            <div className="mt-4 space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Direct User Invite Link
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={
                    typeof window !== "undefined"
                      ? `${window.location.origin}/session/join?id=${newlyCreatedSession.id}&name=${encodeURIComponent(newlyCreatedSession.childName)}`
                      : `http://localhost:3000/session/join?id=${newlyCreatedSession.id}&name=${encodeURIComponent(newlyCreatedSession.childName)}`
                  }
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl select-all focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const base = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
                    copyToClipboard(`${base}/session/join?id=${newlyCreatedSession.id}&name=${encodeURIComponent(newlyCreatedSession.childName)}`, "link", "modal-link");
                  }}
                  className="shrink-0 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors"
                >
                  {copiedLink === "modal-link" ? "Copied!" : "Copy Link"}
                </button>
              </div>
            </div>

            {/* Live Flow Steps Explanation */}
            <div className="mt-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1.5">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Next Steps for Invited User:</span>
              </div>
              <p>1. User opens the invite link and verifies their name &amp; Meeting ID.</p>
              <p>2. User opens/approves the <strong>Disclaimer</strong> tick box &mdash; camera, microphone, and GPS permissions activate.</p>
              <p>3. User clicks <strong>&ldquo;Enter Monitored Session with Verified ID&rdquo;</strong> &mdash; video &amp; audio automatically start recording while redirecting to the landing page.</p>
            </div>

            {/* Modal Actions */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setNewlyCreatedSession(null)}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close &amp; Return
              </button>

              <Link
                href={`/session/join?id=${newlyCreatedSession.id}&name=${encodeURIComponent(newlyCreatedSession.childName)}`}
                target="_blank"
                className="font-melody w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all hover:scale-105"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Invite Link in New Tab</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
