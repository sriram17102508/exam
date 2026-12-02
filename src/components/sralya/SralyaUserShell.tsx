"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { SralyaMonitoringNotification } from "./SralyaMonitoringNotification";
import {
  Sparkles,
  X,
  LayoutDashboard,
  Activity,
  Award,
  FileBarChart,
  History,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Laptop,
  LogIn,
  RefreshCw,
  BookOpen,
  TrendingUp,
} from "lucide-react";

type SralyaTab = "overview" | "monitoring" | "performance" | "reports" | "login";

function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

function formatLocalDateTime(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function SralyaUserShell() {
  const pathname = usePathname();
  const {
    currentUser,
    isAuthenticated,
    isAdminAuthorized,
    deviceSessionId,
    serverDeviceSessions,
  } = useStore();

  const isAdminRoute = pathname?.startsWith("/admin");
  const isCandidateUser =
    isAuthenticated && !isAdminAuthorized && currentUser?.role === "user" && Boolean(currentUser?.id);

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SralyaTab>("overview");
  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [hasNewReportBadge, setHasNewReportBadge] = useState(false);

  const studySessionIdRef = useRef<string | null>(null);
  const lastInteractionRef = useRef<number>(Date.now());
  const isConsentedRef = useRef<boolean>(true);

  const activeDeviceRevoked = serverDeviceSessions.some(
    (d) => d.id === deviceSessionId && d.status === "revoked"
  );

  const fetchDashboard = useCallback(async () => {
    if (!isCandidateUser) {
      setDashboard(null);
      return;
    }
    setLoading(true);
    try {
      const localDateKey = new Date().toLocaleDateString("en-CA");
      const res = await fetch(
        `/api/sralya?userId=${encodeURIComponent(currentUser.id)}&dateKey=${encodeURIComponent(localDateKey)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        setDashboard(data.dashboard || null);
        if (data.dashboard?.settings) {
          isConsentedRef.current = data.dashboard.settings.studyMonitoringConsent !== false;
        }
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setLoading(false);
    }
  }, [isCandidateUser, currentUser?.id]);

  // Listen to custom Sralya events across pages (e.g., after mock test submission)
  useEffect(() => {
    const onUpdated = (ev: Event) => {
      const customEv = ev as CustomEvent;
      if (customEv?.detail?.report) {
        setHasNewReportBadge(true);
      }
      void fetchDashboard();
    };
    const onOpen = (ev: Event) => {
      const customEv = ev as CustomEvent;
      const requestedTab = customEv?.detail?.tab as SralyaTab | undefined;
      if (requestedTab) setActiveTab(requestedTab);
      setHasNewReportBadge(false);
      setIsOpen(true);
      void fetchDashboard();
    };
    window.addEventListener("studycenter:sralya-updated", onUpdated);
    window.addEventListener("studycenter:sralya-open", onOpen);
    return () => {
      window.removeEventListener("studycenter:sralya-updated", onUpdated);
      window.removeEventListener("studycenter:sralya-open", onOpen);
    };
  }, [fetchDashboard]);

  // Initial fetch & refresh when opened
  useEffect(() => {
    if (!isAdminRoute && isCandidateUser) {
      void fetchDashboard();
    }
  }, [isAdminRoute, isCandidateUser, pathname, fetchDashboard]);

  // Real active foreground study session tracker (excludes inactive/blurred/idle tabs)
  useEffect(() => {
    if (isAdminRoute || !isCandidateUser || activeDeviceRevoked) {
      return;
    }

    const markActive = () => {
      lastInteractionRef.current = Date.now();
    };

    const events = ["mousemove", "keydown", "scroll", "click", "touchstart"];
    events.forEach((ev) => window.addEventListener(ev, markActive, { passive: true }));

    let cancelled = false;

    const startStudySession = async () => {
      try {
        const res = await fetch("/api/sralya", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "session_start",
            userId: currentUser.id,
            userName: currentUser.name,
            userEmail: currentUser.email,
            deviceSessionId,
            pageRoute: pathname || "/",
          }),
        });
        if (res.ok && !cancelled) {
          const data = await res.json();
          if (data.session?.id) {
            studySessionIdRef.current = data.session.id;
          }
          isConsentedRef.current = true;
        } else if (res.status === 403) {
          isConsentedRef.current = false;
        }
      } catch {}
    };

    void startStudySession();

    const interval = setInterval(() => {
      if (cancelled || !isConsentedRef.current || activeDeviceRevoked) return;
      const isVisible = typeof document !== "undefined" && document.visibilityState === "visible";
      const isFocused = typeof document !== "undefined" && document.hasFocus();
      const isRecentlyActive = Date.now() - lastInteractionRef.current < 60000;

      // Only count genuine foreground active study time
      if (!isVisible || !isFocused || !isRecentlyActive) return;

      const localDateKey = new Date().toLocaleDateString("en-CA");
      fetch("/api/sralya", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "heartbeat",
          studySessionId: studySessionIdRef.current,
          userId: currentUser.id,
          userName: currentUser.name,
          userEmail: currentUser.email,
          deviceSessionId,
          deltaSeconds: 15,
          pageRoute: pathname || "/",
          dateKey: localDateKey,
        }),
      })
        .then(async (r) => {
          if (r.status === 403) {
            isConsentedRef.current = false;
          } else if (r.ok) {
            const d = await r.json();
            if (d.session?.id) studySessionIdRef.current = d.session.id;
            if (isOpen) void fetchDashboard();
          }
        })
        .catch(() => {});
    }, 15000);

    const endStudySessionBeacon = () => {
      const payload = JSON.stringify({
        action: "session_end",
        studySessionId: studySessionIdRef.current,
        userId: currentUser.id,
        deviceSessionId,
      });
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/sralya", blob);
      } else {
        fetch("/api/sralya", {
          method: "POST",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: payload,
        }).catch(() => {});
      }
    };

    window.addEventListener("pagehide", endStudySessionBeacon);

    return () => {
      cancelled = true;
      clearInterval(interval);
      events.forEach((ev) => window.removeEventListener(ev, markActive));
      window.removeEventListener("pagehide", endStudySessionBeacon);
    };
  }, [
    isAdminRoute,
    isCandidateUser,
    activeDeviceRevoked,
    currentUser?.id,
    currentUser?.name,
    currentUser?.email,
    deviceSessionId,
    pathname,
    isOpen,
    fetchDashboard,
  ]);

  if (isAdminRoute) {
    return null;
  }

  const overview = dashboard?.overview;
  const monitoring = dashboard?.studyMonitoring;
  const performance = dashboard?.testPerformance;
  const reportsData = dashboard?.studyReports;
  const loginData = dashboard?.loginActivity;
  const consentStatus = dashboard?.consentStatus;

  const isMonitoringActive =
    isCandidateUser &&
    (consentStatus ? consentStatus.studyMonitoringConsent && !activeDeviceRevoked : true);

  const tabs: { id: SralyaTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "monitoring", label: "Study Monitoring", icon: Activity },
    { id: "performance", label: "Test Performance", icon: Award },
    { id: "reports", label: "Study Reports", icon: FileBarChart },
    { id: "login", label: "Login Activity", icon: History },
  ];

  const maxDailySeconds = Math.max(
    60,
    ...(monitoring?.dailyActivity || []).map((d: any) => d.totalSeconds || 0)
  );

  return (
    <>
      {/* Floating Bottom-Right Sralya AI Button */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
        <div className="relative group">
          <div
            aria-hidden="true"
            className="absolute -inset-1 rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 opacity-55 blur-md group-hover:opacity-85 transition duration-500 animate-pulse pointer-events-none"
          />
          <button
            type="button"
            onClick={() => {
              setIsOpen((prev) => !prev);
              setHasNewReportBadge(false);
              if (!isOpen) void fetchDashboard();
            }}
            aria-label="Open Sralya AI Assistant"
            className="relative flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white shadow-xl border border-white/25 backdrop-blur-md hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center border border-white/25">
              <Sparkles className="w-4 h-4 text-purple-100" />
            </span>
            <span className="font-bold text-xs sm:text-sm tracking-wide whitespace-nowrap">
              Sralya AI
            </span>
            <span
              className={`w-2 h-2 rounded-full ${
                isCandidateUser
                  ? isMonitoringActive
                    ? "bg-emerald-300 animate-pulse"
                    : "bg-amber-300"
                  : "bg-purple-200"
              }`}
            />
            {hasNewReportBadge && (
              <span className="absolute -top-1.5 -right-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black shadow-sm animate-bounce">
                NEW
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Floating Sralya AI Dashboard Panel (Responsive Mobile Sheet / Desktop Glass Drawer) */}
      {isOpen && (
        <div className="fixed inset-0 sm:inset-auto sm:bottom-24 sm:right-6 z-50 flex flex-col w-full h-full sm:w-[700px] sm:max-w-[94vw] sm:h-[82vh] sm:max-h-[760px] bg-white/95 backdrop-blur-xl sm:rounded-3xl shadow-2xl border border-purple-200/80 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#2E1065] via-purple-800 to-indigo-900 text-white px-4 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shadow-inner">
                <Sparkles className="w-5 h-5 text-purple-200" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                    Sralya AI
                  </h2>
                  {isCandidateUser && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        isMonitoringActive
                          ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/30"
                          : "bg-rose-500/25 text-rose-200 border border-rose-400/30"
                      }`}
                    >
                      {isMonitoringActive ? "Active" : "Paused"}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-purple-200">
                  Study Monitoring &amp; Rule-Based Performance Analytics
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isCandidateUser && (
                <button
                  type="button"
                  onClick={() => void fetchDashboard()}
                  disabled={loading}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-purple-100 transition"
                  title="Refresh Sralya metrics"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
                aria-label="Close Sralya AI Dashboard"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isCandidateUser ? (
            /* Unauthenticated Empty State */
            <div className="flex-1 p-6 sm:p-10 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-purple-50 text-purple-600 border border-purple-200 flex items-center justify-center">
                <LogIn className="w-8 h-8" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h2 className="text-lg font-extrabold text-[#2E1065]">
                  Sign In to Activate Sralya AI
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Sralya AI associates your study duration, mock test reports, and login activity strictly with your authenticated candidate account.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/auth/login"
                  onClick={() => setIsOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold shadow-sm hover:opacity-95"
                >
                  Candidate Sign In
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setIsOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-xs font-bold"
                >
                  Create Account
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* 5-Tab Navigation Bar */}
              <div className="px-3 sm:px-5 pt-3 pb-2 bg-purple-50/60 border-b border-purple-100 flex items-center gap-1.5 overflow-x-auto shrink-0">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                        active
                          ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-xs"
                          : "bg-white text-slate-600 hover:bg-purple-100/70 hover:text-purple-900 border border-purple-100"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Scrollable Tab Content */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-slate-50/50">
                {/* TAB 1: OVERVIEW */}
                {activeTab === "overview" && (
                  <div className="space-y-4">
                    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-purple-100 shadow-xs space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-purple-600">
                        Welcome to Sralya AI
                      </span>
                      <h2 className="text-lg sm:text-xl font-extrabold text-[#2E1065]">
                        Hello, {overview?.registeredName || currentUser.name}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Status:{" "}
                        <strong className="text-slate-800">
                          {overview?.currentStudyStatus || "Active Study Session"}
                        </strong>{" "}
                        &bull; Last Login: {formatLocalDateTime(overview?.lastLoginAt)}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3.5 rounded-2xl bg-white border border-purple-100 shadow-xs">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Total Study Time
                        </span>
                        <span className="text-lg font-black text-purple-900 mt-1 block">
                          {formatDuration(overview?.totalStudySeconds || 0)}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-purple-100 shadow-xs">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Tests Completed
                        </span>
                        <span className="text-lg font-black text-indigo-900 mt-1 block">
                          {overview?.testsCompleted ?? 0}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-purple-100 shadow-xs">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Average Performance
                        </span>
                        <span className="text-lg font-black text-emerald-700 mt-1 block">
                          {overview?.averagePerformancePercentage ?? 0}%
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-purple-100 shadow-xs">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Study Status
                        </span>
                        <span className="text-xs font-bold text-slate-800 mt-1.5 block">
                          {overview?.currentStudyStatus || "Signed In"}
                        </span>
                      </div>
                    </div>

                    <SralyaMonitoringNotification
                      compact
                      onOpenDashboard={(t) => setActiveTab((t as SralyaTab) || "monitoring")}
                    />
                  </div>
                )}

                {/* TAB 2: STUDY MONITORING */}
                {activeTab === "monitoring" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-4 rounded-2xl bg-white border border-purple-100">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Session Start Time
                        </span>
                        <span className="text-xs font-bold text-slate-800 mt-1 block">
                          {formatLocalDateTime(monitoring?.currentSession?.startedAt)}
                        </span>
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-purple-100">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Session End / Status
                        </span>
                        <span className="text-xs font-bold text-slate-800 mt-1 block">
                          {monitoring?.currentSession?.endedAt
                            ? formatLocalDateTime(monitoring.currentSession.endedAt)
                            : monitoring?.currentSession
                            ? "Active Foreground Session"
                            : "—"}
                        </span>
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-purple-100">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Total Active Study Duration
                        </span>
                        <span className="text-base font-black text-purple-900 mt-1 block">
                          {formatDuration(monitoring?.totalActiveStudySeconds || 0)}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white border border-purple-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600">
                        <strong>Last Active Timestamp:</strong>{" "}
                        {formatLocalDateTime(monitoring?.lastActiveTimestamp)}
                      </span>
                      <span className="text-[11px] text-purple-700 font-semibold">
                        Only active visible tabs are counted
                      </span>
                    </div>

                    {/* Daily Study Activity Bar Chart */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-purple-100 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-[#2E1065]">
                          Daily Study Activity (Last 7 Days)
                        </h3>
                        <span className="text-[11px] text-slate-500">Active Minutes</span>
                      </div>
                      <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4">
                        {(monitoring?.dailyActivity || []).slice(-7).map((day: any) => {
                          const pct = Math.max(
                            6,
                            Math.round(((day.totalSeconds || 0) / maxDailySeconds) * 100)
                          );
                          return (
                            <div
                              key={day.dateKey}
                              className="flex flex-col items-center justify-end h-full gap-1.5"
                            >
                              <span className="text-[10px] font-mono text-slate-600">
                                {Math.round((day.totalSeconds || 0) / 60)}m
                              </span>
                              <div className="w-full max-w-[30px] flex-1 flex items-end bg-purple-50 rounded-lg overflow-hidden">
                                <div
                                  className="w-full bg-gradient-to-t from-violet-600 to-indigo-500 rounded-lg transition-all duration-300"
                                  style={{ height: `${day.totalSeconds > 0 ? pct : 6}%` }}
                                  title={`${day.dateKey}: ${formatDuration(day.totalSeconds)}`}
                                />
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono">
                                {day.dateKey.slice(5)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Study Sessions History */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-purple-100 space-y-3">
                      <h3 className="text-sm font-extrabold text-[#2E1065]">
                        Study Sessions History ({monitoring?.sessionsHistory?.length || 0})
                      </h3>
                      {!monitoring?.sessionsHistory?.length ? (
                        <p className="text-xs text-slate-500">
                          No completed study sessions recorded yet. Keep studying on the platform with Sralya Monitoring enabled.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {monitoring.sessionsHistory.map((ss: any) => (
                            <div
                              key={ss.id}
                              className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                            >
                              <div>
                                <div className="font-bold text-slate-900">
                                  Route: {ss.pageRoute || "/"}
                                </div>
                                <div className="text-[11px] text-slate-500 font-mono">
                                  Start: {formatLocalDateTime(ss.startedAt)} &bull; End:{" "}
                                  {ss.endedAt ? formatLocalDateTime(ss.endedAt) : "Active"}
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="font-bold text-purple-800 block">
                                  {formatDuration(ss.activeDurationSeconds)}
                                </span>
                                <span
                                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                    ss.status === "active"
                                      ? "bg-emerald-100 text-emerald-800"
                                      : "bg-slate-200 text-slate-700"
                                  }`}
                                >
                                  {ss.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 3: TEST PERFORMANCE */}
                {activeTab === "performance" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3.5 rounded-2xl bg-white border border-purple-100">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Tests Attempted / Done
                        </span>
                        <span className="text-lg font-black text-purple-900">
                          {performance?.totalAttempted ?? 0} / {performance?.testsCompleted ?? 0}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-purple-100">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Average Score / %
                        </span>
                        <span className="text-lg font-black text-indigo-900">
                          {performance?.averageScore ?? 0} ({performance?.averagePercentage ?? 0}%)
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-purple-100">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Highest / Lowest %
                        </span>
                        <span className="text-lg font-black text-emerald-700">
                          {performance?.highestScore ?? 0}% / {performance?.lowestScore ?? 0}%
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-purple-100">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Total Test Time
                        </span>
                        <span className="text-lg font-black text-slate-800">
                          {formatDuration(performance?.totalTimeTakenSeconds || 0)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Correct Answers
                        </span>
                        <span className="text-base font-black text-emerald-800">
                          {performance?.totalCorrect ?? 0}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs">
                        <span className="font-bold text-rose-900 flex items-center gap-1.5">
                          <XCircle className="w-4 h-4 text-rose-600" /> Incorrect Answers
                        </span>
                        <span className="text-base font-black text-rose-800">
                          {performance?.totalIncorrect ?? 0}
                        </span>
                      </div>
                    </div>

                    {!performance?.attempts?.length ? (
                      <div className="p-6 rounded-2xl bg-white border border-purple-100 text-center space-y-2">
                        <BookOpen className="w-8 h-8 text-purple-400 mx-auto" />
                        <p className="text-sm font-bold text-slate-800">No Test Attempts Yet</p>
                        <p className="text-xs text-slate-500">
                          Attempt a TNPSC mock test to view your live scores, accuracy breakdown, and completion timing here.
                        </p>
                        <Link
                          href="/mock-tests"
                          onClick={() => setIsOpen(false)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold mt-1"
                        >
                          Browse Mock Tests &rarr;
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {performance.attempts.map((att: any) => (
                          <div
                            key={att.id}
                            className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="font-bold text-slate-900">{att.testTitle}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                Completed: {formatLocalDateTime(att.completedAt)} &bull; Time:{" "}
                                {formatDuration(att.timeSpentSeconds)}
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-[11px] font-semibold text-emerald-700">
                                {att.correctAnswersCount ?? att.correctCount ?? 0} Correct
                              </span>
                              <span className="text-[11px] font-semibold text-rose-700">
                                {att.incorrectAnswersCount ?? att.incorrectCount ?? 0} Incorrect
                              </span>
                              <span className="px-2.5 py-1 rounded-xl bg-purple-50 text-purple-900 font-black border border-purple-200">
                                {att.marksObtained}/{att.totalMarks} ({att.percentage}%)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 4: STUDY REPORTS */}
                {activeTab === "reports" && (
                  <div className="space-y-4">
                    {/* Daily / Weekly / Overall Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-4 rounded-2xl bg-white border border-purple-100 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-purple-600 block">
                          Daily Study Report
                        </span>
                        <div className="text-base font-black text-slate-900">
                          {formatDuration(reportsData?.dailyReport?.studySeconds || 0)}
                        </div>
                        <p className="text-[11px] text-slate-600">
                          {reportsData?.dailyReport?.summary}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-purple-100 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-indigo-600 block">
                          Weekly Study Report
                        </span>
                        <div className="text-base font-black text-slate-900">
                          {formatDuration(reportsData?.weeklyReport?.studySeconds || 0)}
                        </div>
                        <p className="text-[11px] text-slate-600">
                          {reportsData?.weeklyReport?.studyDaysActive ?? 0} active day(s) &bull;{" "}
                          {reportsData?.weeklyReport?.testsCompleted ?? 0} test(s) &bull; Avg{" "}
                          {reportsData?.weeklyReport?.avgScorePercentage ?? 0}%
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-purple-100 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                          Overall Learning Progress
                        </span>
                        <div className="text-base font-black text-slate-900">
                          {reportsData?.overallSummary?.avgScorePercentage ?? 0}% Avg
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mt-1">
                          <div
                            className="h-full bg-gradient-to-r from-violet-600 to-emerald-500"
                            style={{
                              width: `${Math.min(
                                100,
                                reportsData?.overallSummary?.avgScorePercentage || 0
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Areas Needing Improvement */}
                    {reportsData?.weakAreas?.length > 0 && (
                      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                        <h3 className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4 text-amber-600" />
                          Areas That Need Improvement
                        </h3>
                        <div className="space-y-2">
                          {reportsData.weakAreas.map((wa: any) => (
                            <div key={wa.subject} className="text-xs space-y-1">
                              <div className="flex justify-between font-semibold text-amber-950">
                                <span>{wa.subject}</span>
                                <span>{wa.accuracyPercent}% ({wa.correct}/{wa.total})</span>
                              </div>
                              <div className="h-1.5 rounded-full bg-amber-200 overflow-hidden">
                                <div
                                  className="h-full bg-amber-600"
                                  style={{ width: `${wa.accuracyPercent}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* End-of-Test Detailed Performance Reports */}
                    <div className="space-y-3">
                      <h3 className="text-sm font-extrabold text-[#2E1065]">
                        End-of-Test Performance Reports ({reportsData?.reports?.length || 0})
                      </h3>
                      {!reportsData?.reports?.length ? (
                        <div className="p-6 rounded-2xl bg-white border border-purple-100 text-center text-xs text-slate-500">
                          No test reports generated yet. Complete any mock test to receive a rule-based performance report.
                        </div>
                      ) : (
                        reportsData.reports.map((rep: any) => (
                          <div
                            key={rep.id}
                            className="p-4 rounded-2xl bg-white border border-purple-200/80 shadow-xs space-y-3 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                              <div>
                                <h4 className="font-extrabold text-slate-900 text-sm">
                                  {rep.testTitle}
                                </h4>
                                <span className="text-[11px] text-slate-500">
                                  {formatLocalDateTime(rep.completedAt)} &bull; Rule-Based Analysis
                                </span>
                              </div>
                              <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-900 font-black">
                                {rep.percentage}% ({rep.scoreObtained}/{rep.totalMarks})
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                              <div className="p-2 rounded-xl bg-slate-50">
                                <span className="text-slate-400 block">Total Questions</span>
                                <strong className="text-slate-900">{rep.totalQuestions}</strong>
                              </div>
                              <div className="p-2 rounded-xl bg-emerald-50">
                                <span className="text-emerald-700 block">Correct Answers</span>
                                <strong className="text-emerald-900">{rep.correctAnswers}</strong>
                              </div>
                              <div className="p-2 rounded-xl bg-rose-50">
                                <span className="text-rose-700 block">Incorrect Answers</span>
                                <strong className="text-rose-900">{rep.incorrectAnswers}</strong>
                              </div>
                              <div className="p-2 rounded-xl bg-indigo-50">
                                <span className="text-indigo-700 block">Time Taken</span>
                                <strong className="text-indigo-900">
                                  {formatDuration(rep.timeTakenSeconds)}
                                </strong>
                              </div>
                            </div>

                            <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-100 space-y-1.5">
                              <div>
                                <strong className="text-purple-950">Performance Summary:</strong>{" "}
                                <span className="text-slate-700">{rep.performanceSummary}</span>
                              </div>
                              {Array.isArray(rep.improvementSuggestions) &&
                                rep.improvementSuggestions.length > 0 && (
                                  <div>
                                    <strong className="text-purple-950 block">
                                      Improvement Suggestions:
                                    </strong>
                                    <ul className="list-disc pl-4 text-slate-700 space-y-0.5 mt-0.5">
                                      {rep.improvementSuggestions.map((s: string, i: number) => (
                                        <li key={i}>{s}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 5: LOGIN ACTIVITY */}
                {activeTab === "login" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-[#2E1065]">
                        Authenticated Login History ({loginData?.records?.length || 0})
                      </h3>
                      <span className="text-[11px] text-slate-500">
                        User: {overview?.registeredName || currentUser.name}
                      </span>
                    </div>

                    {!loginData?.records?.length ? (
                      <div className="p-6 rounded-2xl bg-white border border-purple-100 text-center text-xs text-slate-500">
                        No authenticated session records logged yet for this account.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {loginData.records.map((lr: any) => {
                          const dt = new Date(lr.loginAt);
                          return (
                            <div
                              key={lr.id}
                              className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2 text-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <Laptop className="w-4 h-4 text-purple-600" />
                                  <span className="font-bold text-slate-900">
                                    {lr.userName} &bull; {lr.deviceName}
                                  </span>
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    lr.status === "active"
                                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                      : lr.status === "revoked"
                                      ? "bg-rose-50 text-rose-700 border border-rose-200"
                                      : "bg-slate-100 text-slate-700"
                                  }`}
                                >
                                  {lr.status.replace("_", " ")}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-600">
                                <div>
                                  <span className="text-slate-400 block">Login Date</span>
                                  <strong className="text-slate-800">
                                    {dt.toLocaleDateString()}
                                  </strong>
                                </div>
                                <div>
                                  <span className="text-slate-400 block">Login Time</span>
                                  <strong className="text-slate-800">
                                    {dt.toLocaleTimeString()}
                                  </strong>
                                </div>
                                <div>
                                  <span className="text-slate-400 block">Logout Time</span>
                                  <strong className="text-slate-800">
                                    {lr.logoutAt
                                      ? new Date(lr.logoutAt).toLocaleTimeString()
                                      : "Active Session"}
                                  </strong>
                                </div>
                                <div>
                                  <span className="text-slate-400 block">Session Duration</span>
                                  <strong className="text-purple-900">
                                    {formatDuration(lr.durationSeconds || 0)}
                                  </strong>
                                </div>
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono">
                                {lr.browser} &bull; {lr.os}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
