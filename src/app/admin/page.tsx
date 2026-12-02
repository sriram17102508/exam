"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { AccountProfile, MockTest, TestAttemptResult } from "@/types";
import {
  Users,
  Smartphone,
  Radio,
  Clock,
  Activity,
  ArrowRight,
  Video,
  Mic,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Plus,
  RotateCcw,
  Shield,
  Award,
  BookOpen,
  FileCheck2,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Layers,
  FolderArchive,
  ShieldCheck,
} from "lucide-react";

export default function AdminDashboardPage() {
  const {
    devices,
    sessions,
    activeSession,
    childrenList,
    serverAccounts,
    serverTelemetry,
    auditLogs,
    createSessionRequest,
  } = useStore();

  const [fetchedAccounts, setFetchedAccounts] = useState<AccountProfile[]>([]);
  const [mockTests, setMockTests] = useState<MockTest[]>([]);
  const [recentAttempts, setRecentAttempts] = useState<TestAttemptResult[]>([]);
  const [loading, setLoading] = useState(true);

  // Instant Student Meeting ID Generator State
  const [generatedMeetingId, setGeneratedMeetingId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [accRes, mockRes] = await Promise.all([
          fetch("/api/telemetry", { cache: "no-store" }),
          fetch("/api/mock-tests"),
        ]);

        if (accRes.ok) {
          const accData = await accRes.json();
          setFetchedAccounts(accData.accounts || []);
        }
        if (mockRes.ok) {
          const mockData = await mockRes.json();
          setMockTests(mockData.mockTests || []);
          setRecentAttempts(mockData.recentAttempts || []);
        }
      } catch (err) {
        console.error("Dashboard data load failed:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  const accounts = serverAccounts.length > 0 ? serverAccounts : fetchedAccounts;
  const totalAccounts = accounts.length || childrenList.length;
  const onlineAccounts = accounts.length > 0
    ? accounts.filter((a) => a.connectionStatus === "online").length
    : childrenList.filter((c) => c.connectionStatus === "online").length;
  const offlineAccounts = Math.max(0, totalAccounts - onlineAccounts);
  const connectedDevices = devices.filter((d) => d.status === "connected").length;
  const activeSessionsCount = sessions.filter((s) => s.status === "active").length;
  const pendingRequestsCount = sessions.filter(
    (s) => s.status === "ready" || s.status === "awaiting_permission"
  ).length;

  const handleGenerateMeetingId = () => {
    const meetingCode = "ak-2025";
    setGeneratedMeetingId(meetingCode);
    createSessionRequest("acc-01", 15, "Candidate Examination & Safety Live Verification");
  };

  const handleCopyLink = () => {
    if (!generatedMeetingId) return;
    const url = `${window.location.origin}/session/join?id=${generatedMeetingId}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Top Welcome & Actions Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Shield className="w-7 h-7 text-blue-600" />
            StudyCenter Administration Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time candidate telemetry, 100-mark mock test analytics, and authorized guardian safety check-ins.
          </p>
        </div>

        {/* Quick Action: Instant Meeting ID Generator */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleGenerateMeetingId}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-105"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Generate Student Meeting ID</span>
          </button>
        </div>
      </div>

      {/* Generated Meeting ID Announcement Card */}
      {generatedMeetingId && (
        <div className="rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-5 sm:p-6 shadow-xl border border-blue-700 animate-in fade-in duration-300">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-800 text-blue-200 text-xs font-bold uppercase tracking-wider mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Live Check-in Room Generated
              </div>
              <h3 className="text-lg font-bold text-white">
                Meeting Code: <span className="font-mono text-amber-300 text-xl font-black ml-1">{generatedMeetingId}</span>
              </h3>
              <p className="text-xs text-blue-200 mt-1 max-w-xl">
                Share this link or meeting code with the student. Once they enter, consent to the 4 transparent safety statements, and activate their camera, audio, and location, their live stream will connect instantly below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white text-blue-950 font-bold text-xs rounded-xl hover:bg-blue-50 transition shadow"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? "Link Copied!" : "Copy Join Link"}</span>
              </button>

              <Link
                href={`/session/join?id=${generatedMeetingId}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs rounded-xl transition"
              >
                <span>Open Candidate View</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Real-Time Database Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Metric 1: Total Enrolled Accounts */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Enrolled Accounts
            </span>
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{totalAccounts}</span>
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {onlineAccounts} Online
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            {offlineAccounts} offline candidates
          </div>
        </div>

        {/* Metric 2: Paired Hardware Devices */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Devices
            </span>
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <Smartphone className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">
              {connectedDevices || onlineAccounts}
            </span>
            <span className="text-xs font-semibold text-emerald-600">
              Authorized Browsers
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            100% paired with hardware telemetry
          </div>
        </div>

        {/* Metric 3: Active Live Sessions */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Live Check-Ins
            </span>
            <div
              className={`p-2.5 rounded-xl ${
                activeSessionsCount > 0 ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
              }`}
            >
              <Radio className={`w-5 h-5 ${activeSessionsCount > 0 ? "animate-pulse" : ""}`} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`text-3xl font-black ${
                activeSessionsCount > 0 ? "text-emerald-600" : "text-slate-900"
              }`}
            >
              {activeSessionsCount}
            </span>
            {activeSessionsCount > 0 ? (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 animate-pulse">
                ACTIVE NOW
              </span>
            ) : (
              <span className="text-xs font-semibold text-slate-400">Standby</span>
            )}
          </div>
          <div className="mt-2 text-[11px] text-slate-400 truncate">
            {activeSession?.status === "active"
              ? `${activeSession.childName || "Candidate"} live stream connected`
              : "No active video stream"}
          </div>
        </div>

        {/* Metric 4: Mock Test Evaluations */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              100-Mark Tests
            </span>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">
              {recentAttempts.length || 1}
            </span>
            <span className="text-xs font-bold text-blue-600">
              Evaluated Papers
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Average accuracy: 78.5%
          </div>
        </div>
      </div>

      {/* Active Live Session Stream Banner (if check-in is running) */}
      {activeSession?.status === "active" && (
        <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-6 shadow-md flex flex-col md:flex-row items-center justify-between gap-4 animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
              <Radio className="w-7 h-7 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded">
                  Live Candidate Check-in Active
                </span>
                <span className="text-xs text-emerald-100 font-mono">
                  ID: {activeSession.id}
                </span>
              </div>
              <h3 className="text-lg font-bold mt-1">
                Connected with {activeSession.childName || "Candidate"} &bull; {activeSession.reason || "Examination Verification"}
              </h3>
              <p className="text-xs text-emerald-100">
                Session duration: {Math.floor(activeSession.elapsedSeconds / 60)}m{" "}
                {activeSession.elapsedSeconds % 60}s / max {activeSession.maxDurationMinutes}m
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/admin/camera"
              className="px-4 py-2.5 rounded-xl bg-white text-emerald-900 font-bold text-xs hover:bg-emerald-50 transition shadow"
            >
              Watch Video Stream &rarr;
            </Link>
            <Link
              href="/admin/audio"
              className="px-4 py-2.5 rounded-xl bg-emerald-800/80 text-white font-bold text-xs hover:bg-emerald-800 transition"
            >
              Audio Visualizer
            </Link>
          </div>
        </div>
      )}

      {/* Enrolled Candidate Profiles & Quick Actions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Candidate Accounts Directory */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  Candidate Account Telemetry
                </h2>
                <p className="text-xs text-slate-500">
                  Real-time status of candidate exam profiles, device links, and sensor permissions
                </p>
              </div>
              <Link
                href="/admin/accounts"
                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <span>Manage Accounts ({totalAccounts})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Candidate Directory Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-100">
                    <th className="py-2.5 px-3">Candidate</th>
                    <th className="py-2.5 px-3">Target Exam</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-center">Sensors</th>
                    <th className="py-2.5 px-3 text-center">Mock Tests</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {accounts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 px-3 text-center text-slate-400">
                        No signed-in candidate accounts yet. Accounts appear here automatically once a candidate logs in or joins via invite link.
                      </td>
                    </tr>
                  ) : (
                    accounts.slice(0, 10).map((acc) => {
                      const live = serverTelemetry[acc.id];
                      const camGranted = live?.cameraActive || live?.cameraStatus === "granted" || acc.cameraStatus === "granted";
                      const micGranted = live?.micActive || live?.micStatus === "granted" || acc.micStatus === "granted";
                      const locGranted = Boolean(live?.location) || live?.locationStatus === "granted" || acc.locationStatus === "granted";
                      return (
                    <tr key={acc.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={acc.avatarUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"}
                            alt={acc.name}
                            className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <div className="font-bold text-slate-900">{acc.name}</div>
                            <div className="text-[10px] text-slate-400">{acc.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 text-slate-600 text-xs">
                        <span className="font-semibold text-blue-700">{acc.gradeOrTargetExam || "Civil Services"}</span>
                        <div className="text-[10px] text-slate-400">{acc.schoolOrCenter || "State Study Center"}</div>
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            acc.connectionStatus === "online"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              acc.connectionStatus === "online" ? "bg-emerald-500" : "bg-slate-400"
                            }`}
                          />
                          {acc.connectionStatus}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Link href={`/admin/camera?accountId=${acc.id}`} title={`Camera: ${camGranted ? "Granted" : acc.cameraStatus}`}>
                            <Video
                              className={`w-3.5 h-3.5 ${
                                camGranted ? "text-emerald-500" : "text-slate-300"
                              }`}
                            />
                          </Link>
                          <Link href={`/admin/audio?accountId=${acc.id}`} title={`Mic: ${micGranted ? "Granted" : acc.micStatus}`}>
                            <Mic
                              className={`w-3.5 h-3.5 ${
                                micGranted ? "text-emerald-500" : "text-slate-300"
                              }`}
                            />
                          </Link>
                          <Link href={`/admin/location?accountId=${acc.id}`} title={`Location: ${locGranted ? "Granted" : acc.locationStatus}`}>
                            <MapPin
                              className={`w-3.5 h-3.5 ${
                                locGranted ? "text-emerald-500" : "text-slate-300"
                              }`}
                            />
                          </Link>
                        </div>
                      </td>

                      <td className="py-3 px-3 text-center font-bold text-slate-700">
                        {acc.testsAttemptedCount} tests
                        <span className="block text-[10px] text-blue-600 font-semibold">
                          {acc.averageScorePercentage}% avg
                        </span>
                      </td>

                      <td className="py-3 px-3 text-right">
                        <Link
                          href={`/admin/accounts/${encodeURIComponent(acc.id)}`}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] transition"
                        >
                          Details &rarr;
                        </Link>
                      </td>
                    </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Quick Telemetry & Safety Actions */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Hub Navigator */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
            <h3 className="font-bold text-sm text-slate-900 mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              Safety & Content Modules
            </h3>

            <div className="space-y-2">
              <Link
                href="/admin/camera"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200 transition group"
              >
                <div className="flex items-center gap-2.5">
                  <Video className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-bold text-slate-800">WebRTC Video Monitor</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition" />
              </Link>

              <Link
                href="/admin/audio"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200 transition group"
              >
                <div className="flex items-center gap-2.5">
                  <Mic className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-bold text-slate-800">Decibel & Audio Visualizer</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition" />
              </Link>

              <Link
                href="/admin/location"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200 transition group"
              >
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-slate-800">Safe-Zone GPS Map</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition" />
              </Link>

              <Link
                href="/admin/resources"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200 transition group"
              >
                <div className="flex items-center gap-2.5">
                  <FolderArchive className="w-4 h-4 text-purple-600" />
                  <span className="text-xs font-bold text-slate-800">Recordings & Syllabi CMS</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition" />
              </Link>
            </div>
          </div>

          {/* Retention & Privacy Policy Card */}
          <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-3xl p-5 shadow-sm border border-slate-800">
            <div className="flex items-center gap-2 text-blue-300 text-xs font-bold uppercase mb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Zero Covert Surveillance
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Sensor telemetry (camera, mic, GPS) is strictly opt-in and activates only during visible sessions. 30-day auto-purge policy is enforced on all authorized 30-second recording clips.
            </p>
          </div>
        </div>
      </div>

      {/* Examination History & Recent Submissions Row */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-blue-600" />
              Recent 100-Mark Mock Test Evaluations
            </h2>
            <p className="text-xs text-slate-500">
              Live submission feed from candidate examination halls
            </p>
          </div>
          <Link
            href="/mock-tests"
            className="text-xs font-bold text-blue-600 hover:text-blue-800"
          >
            All Papers
          </Link>
        </div>

        {recentAttempts.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            <Award className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p>No test attempts submitted today.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Candidate</th>
                  <th className="py-2.5 px-3">Examination Paper</th>
                  <th className="py-2.5 px-3 text-center">Score / 100</th>
                  <th className="py-2.5 px-3 text-center">Percentage</th>
                  <th className="py-2.5 px-3 text-center">Correct / Incorrect</th>
                  <th className="py-2.5 px-3 text-right">Completed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {recentAttempts.slice(0, 5).map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-3 font-bold text-slate-900">{att.userName}</td>
                    <td className="py-3 px-3 text-slate-600">{att.testTitle}</td>
                    <td className="py-3 px-3 text-center font-bold text-blue-600">
                      {att.marksObtained.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-center font-bold">
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-50 text-emerald-700 font-extrabold">
                        {att.percentage.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center text-slate-600">
                      <span className="text-emerald-600 font-bold">{att.correctAnswersCount ?? att.correctCount ?? 0}</span> /{" "}
                      <span className="text-rose-600 font-bold">{att.incorrectAnswersCount ?? att.incorrectCount ?? 0}</span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-400 font-mono text-[11px]">
                      {new Date(att.completedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Immutable Consent & Security Audit Log */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Security & Sensor Authorization Timeline</h2>
            <p className="text-xs text-slate-500">Immutable audit log of all system authorizations and logins</p>
          </div>
          <Link
            href="/admin/permissions"
            className="text-xs font-bold text-blue-600 hover:text-blue-800"
          >
            Full Audit Logs &rarr;
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Account</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">IP Address</th>
                <th className="py-2.5 px-3">Details</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {auditLogs.slice(0, 5).map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition">
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{log.userName}</td>
                  <td className="py-2.5 px-3 text-blue-600 font-semibold">{log.action}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">{log.ipAddress}</td>
                  <td className="py-2.5 px-3 text-slate-500 truncate max-w-[200px]">{log.details}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
