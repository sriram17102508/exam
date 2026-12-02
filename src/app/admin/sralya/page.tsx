"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Sparkles,
  Search,
  RefreshCw,
  Clock,
  Award,
  Activity,
  FileBarChart,
  History,
  ShieldCheck,
  Laptop,
  CheckCircle2,
  XCircle,
  UserCheck,
  ExternalLink,
} from "lucide-react";

function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

function formatLocal(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export default function AdminSralyaMonitoringPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const loadAdminSralya = useCallback(async () => {
    setLoading(true);
    try {
      const localDateKey = new Date().toLocaleDateString("en-CA");
      const res = await fetch(
        `/api/sralya?mode=admin&dateKey=${encodeURIComponent(localDateKey)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        const list = data.users || [];
        setUsers(list);
        if (list.length > 0) {
          setSelectedUserId((prev) =>
            prev && list.some((u: any) => u.overview.userId === prev)
              ? prev
              : list[0].overview.userId
          );
        } else {
          setSelectedUserId("");
        }
      }
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAdminSralya();
  }, [loadAdminSralya]);

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.overview?.registeredName || "").toLowerCase().includes(q) ||
      (u.overview?.email || "").toLowerCase().includes(q) ||
      (u.overview?.userId || "").toLowerCase().includes(q)
    );
  });

  const selected =
    filteredUsers.find((u) => u.overview.userId === selectedUserId) ||
    users.find((u) => u.overview.userId === selectedUserId) ||
    filteredUsers[0] ||
    null;

  const maxWeeklySeconds = Math.max(
    60,
    ...(selected?.studyReports?.weeklyReport?.dailyBreakdown || []).map(
      (d: any) => d.totalSeconds || 0
    )
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-[11px] font-bold uppercase tracking-wider mb-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Sralya AI Analytics
          </div>
          <h1 className="text-2xl font-extrabold text-[#17345C] tracking-tight">
            Sralya AI Monitoring
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect active study sessions, daily &amp; weekly reports, completed test evaluations, login/logout history, and consent status across registered candidates.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAdminSralya()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-xs self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Sralya Data
        </button>
      </div>

      {/* Directory + Detailed User Sralya Report Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Registered Users Search & Selector */}
        <section className="lg:col-span-4 bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[#17345C] text-base">
              Registered Users ({filteredUsers.length})
            </h2>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {filteredUsers.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-500">
              {loading
                ? "Loading candidate Sralya records..."
                : "No registered candidates found."}
            </div>
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {filteredUsers.map((u) => {
                const isSelected = selected?.overview?.userId === u.overview.userId;
                return (
                  <button
                    key={u.overview.userId}
                    type="button"
                    onClick={() => setSelectedUserId(u.overview.userId)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all space-y-1.5 ${
                      isSelected
                        ? "bg-gradient-to-r from-violet-50 to-indigo-50 border-purple-300 shadow-xs"
                        : "bg-slate-50/70 hover:bg-slate-100 border-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 text-sm truncate">
                        {u.overview.registeredName}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          u.consentStatus?.studyMonitoringConsent
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {u.consentStatus?.studyMonitoringConsent ? "Active" : "Revoked"}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {u.overview.email}
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 pt-1">
                      <span>Study: {formatDuration(u.overview.totalStudySeconds)}</span>
                      <span>
                        Tests: {u.overview.testsCompleted} ({u.overview.averagePerformancePercentage}%)
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Detailed User Sralya Report Dashboard */}
        <section className="lg:col-span-8 space-y-5">
          {!selected ? (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-10 text-center space-y-2">
              <Sparkles className="w-10 h-10 text-purple-400 mx-auto" />
              <h2 className="text-base font-extrabold text-[#17345C]">
                Select a Candidate to Inspect Sralya AI Reports
              </h2>
              <p className="text-xs text-slate-500">
                Real study sessions, completed test evaluations, daily/weekly summaries, and login history will appear here once a registered user is selected.
              </p>
            </div>
          ) : (
            <>
              {/* Candidate Summary + Consent Status Header */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-5 h-5 text-purple-600" />
                      <h2 className="text-xl font-extrabold text-[#17345C]">
                        {selected.overview.registeredName}
                      </h2>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {selected.overview.email} &bull; User ID:{" "}
                      <span className="font-mono">{selected.overview.userId}</span>
                    </p>
                  </div>

                  <Link
                    href={`/admin/accounts/${encodeURIComponent(selected.overview.accountId)}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                  >
                    <span>Device &amp; Proctoring Profile</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Top KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100">
                    <span className="text-[10px] font-bold uppercase text-purple-700 block">
                      Total Study Duration
                    </span>
                    <span className="text-lg font-black text-purple-950 mt-0.5 block">
                      {formatDuration(selected.overview.totalStudySeconds)}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100">
                    <span className="text-[10px] font-bold uppercase text-indigo-700 block">
                      Completed Tests
                    </span>
                    <span className="text-lg font-black text-indigo-950 mt-0.5 block">
                      {selected.overview.testsCompleted}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                    <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                      Overall Performance
                    </span>
                    <span className="text-lg font-black text-emerald-900 mt-0.5 block">
                      {selected.overview.averagePerformancePercentage}%
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-slate-500 block">
                      Study Status
                    </span>
                    <span className="text-xs font-bold text-slate-900 mt-1 block">
                      {selected.overview.currentStudyStatus}
                    </span>
                  </div>
                </div>

                {/* Monitoring & Sensor Consent Matrix */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-bold text-slate-700 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-purple-600" />
                    Consent Status:
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      selected.consentStatus?.studyMonitoringConsent
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    Sralya Monitoring:{" "}
                    {selected.consentStatus?.studyMonitoringConsent ? "Granted / Active" : "Revoked"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-semibold">
                    Cam: <strong>{selected.consentStatus?.camera}</strong>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-semibold">
                    Mic: <strong>{selected.consentStatus?.microphone}</strong>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-semibold">
                    Loc: <strong>{selected.consentStatus?.location}</strong>
                  </span>
                </div>
              </div>

              {/* Daily & Weekly Study Reports */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-4">
                <h3 className="font-bold text-[#17345C] text-base flex items-center gap-2">
                  <FileBarChart className="w-4 h-4 text-purple-600" />
                  Daily &amp; Weekly Study Reports
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-purple-700 block">
                      Daily Study Report ({selected.studyReports.dailyReport.dateKey})
                    </span>
                    <div className="text-lg font-black text-slate-900">
                      {formatDuration(selected.studyReports.dailyReport.studySeconds)}
                    </div>
                    <p className="text-slate-600">{selected.studyReports.dailyReport.summary}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-indigo-700 block">
                      Weekly Study Report (Last 7 Days)
                    </span>
                    <div className="text-lg font-black text-slate-900">
                      {formatDuration(selected.studyReports.weeklyReport.studySeconds)}
                    </div>
                    <p className="text-slate-600">
                      Active Days: {selected.studyReports.weeklyReport.studyDaysActive} &bull; Tests:{" "}
                      {selected.studyReports.weeklyReport.testsCompleted} &bull; Avg:{" "}
                      {selected.studyReports.weeklyReport.avgScorePercentage}%
                    </p>
                  </div>
                </div>

                {/* 7-Day Activity Bar Chart */}
                <div className="grid grid-cols-7 gap-2 items-end h-28 pt-3 px-2 bg-slate-50 rounded-2xl border border-slate-100 pb-2">
                  {(selected.studyReports.weeklyReport.dailyBreakdown || []).map((day: any) => {
                    const pct = Math.max(
                      6,
                      Math.round(((day.totalSeconds || 0) / maxWeeklySeconds) * 100)
                    );
                    return (
                      <div key={day.dateKey} className="flex flex-col items-center justify-end h-full gap-1">
                        <span className="text-[10px] font-mono text-slate-600">
                          {Math.round((day.totalSeconds || 0) / 60)}m
                        </span>
                        <div className="w-full max-w-[28px] flex-1 flex items-end bg-purple-100/70 rounded-lg overflow-hidden">
                          <div
                            className="w-full bg-gradient-to-t from-violet-600 to-indigo-500 rounded-lg"
                            style={{ height: `${day.totalSeconds > 0 ? pct : 6}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">
                          {day.dateKey.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Completed Tests & Individual Sralya Reports */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#17345C] text-base flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-600" />
                    Individual Test Reports ({selected.studyReports.reports.length})
                  </h3>
                  <span className="text-xs text-slate-500">
                    High: {selected.testPerformance.highestScore}% &bull; Low:{" "}
                    {selected.testPerformance.lowestScore}%
                  </span>
                </div>

                {selected.studyReports.reports.length === 0 ? (
                  <p className="text-xs text-slate-500 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    This candidate has not completed any mock tests yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selected.studyReports.reports.map((rep: any) => (
                      <div
                        key={rep.id}
                        className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900 text-sm">{rep.testTitle}</div>
                            <div className="text-[11px] text-slate-500">
                              {formatLocal(rep.completedAt)} &bull; Time Taken:{" "}
                              {formatDuration(rep.timeTakenSeconds)}
                            </div>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-900 font-black">
                            {rep.scoreObtained}/{rep.totalMarks} ({rep.percentage}%)
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-3 text-[11px]">
                          <span className="text-emerald-700 font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Correct: {rep.correctAnswers}
                          </span>
                          <span className="text-rose-700 font-bold inline-flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> Incorrect: {rep.incorrectAnswers}
                          </span>
                          <span className="text-slate-600 font-semibold">
                            Total Questions: {rep.totalQuestions}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                          <p className="text-slate-700">
                            <strong>Summary:</strong> {rep.performanceSummary}
                          </p>
                          {Array.isArray(rep.improvementSuggestions) &&
                            rep.improvementSuggestions.length > 0 && (
                              <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                                {rep.improvementSuggestions.map((s: string, idx: number) => (
                                  <li key={idx}>{s}</li>
                                ))}
                              </ul>
                            )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Study Sessions & Login/Logout History */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Study Sessions */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-3">
                  <h3 className="font-bold text-[#17345C] text-sm flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-600" />
                    Study Sessions ({selected.studyMonitoring.sessionsHistory.length})
                  </h3>
                  {selected.studyMonitoring.sessionsHistory.length === 0 ? (
                    <p className="text-xs text-slate-500">No study sessions logged yet.</p>
                  ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {selected.studyMonitoring.sessionsHistory.map((ss: any) => (
                        <div
                          key={ss.id}
                          className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between font-bold text-slate-900">
                            <span>{ss.pageRoute || "/"}</span>
                            <span className="text-purple-700">
                              {formatDuration(ss.activeDurationSeconds)}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-slate-500">
                            Start: {formatLocal(ss.startedAt)}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500">
                            End: {ss.endedAt ? formatLocal(ss.endedAt) : "Active"}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Login & Logout History */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-3">
                  <h3 className="font-bold text-[#17345C] text-sm flex items-center gap-2">
                    <History className="w-4 h-4 text-indigo-600" />
                    Login &amp; Logout History ({selected.loginActivity.records.length})
                  </h3>
                  {selected.loginActivity.records.length === 0 ? (
                    <p className="text-xs text-slate-500">No login records found.</p>
                  ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {selected.loginActivity.records.map((lr: any) => (
                        <div
                          key={lr.id}
                          className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900 flex items-center gap-1.5">
                              <Laptop className="w-3.5 h-3.5 text-slate-500" />
                              {lr.deviceName}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                lr.status === "active"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : lr.status === "revoked"
                                  ? "bg-rose-100 text-rose-700"
                                  : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              {lr.status.replace("_", " ")}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 flex items-center gap-1 font-mono">
                            <Clock className="w-3 h-3" /> In: {formatLocal(lr.loginAt)}
                          </div>
                          <div className="text-[11px] text-slate-600 font-mono">
                            Out: {lr.logoutAt ? formatLocal(lr.logoutAt) : "Ongoing"} &bull;{" "}
                            {formatDuration(lr.durationSeconds)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
