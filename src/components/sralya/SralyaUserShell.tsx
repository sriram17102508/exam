"use client";

import React, { useState, useEffect, useCallback, useRef, useId } from "react";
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
  Timer,
  LogOut,
  Play,
  Pause,
  Download,
  Target,
  Calendar,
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

function formatTimer(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, "0")).join(":");
}

function formatShortTime(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  } catch {
    return iso;
  }
}

function formatLocalDateTime(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function SralyaRobotAvatar({ className = "w-10 h-10" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const headId = `sralyaHeadGrad-${uid}`;
  const visorId = `sralyaVisorGrad-${uid}`;
  const bodyId = `sralyaBodyGrad-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} animate-sralya-float drop-shadow-md`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={headId} x1="12" y1="16" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#EDE9FE" />
          <stop offset="100%" stopColor="#C4B5FD" />
        </linearGradient>
        <linearGradient id={visorId} x1="18" y1="24" x2="46" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
        <linearGradient id={bodyId} x1="20" y1="46" x2="44" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDD6FE" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>

      {/* Antenna pulse glow & stem */}
      <circle cx="32" cy="9" r="5" fill="#67E8F9" fillOpacity="0.35" className="animate-sralya-antenna" />
      <rect x="30.5" y="10" width="3" height="8" rx="1.5" fill="#C4B5FD" />
      <circle cx="32" cy="9" r="3" fill="#22D3EE" />

      {/* Waving robot hand */}
      <g className="animate-sralya-wave">
        <path
          d="M14 44 C9 42 7 37 10 34 C12 32 15 35 15 38"
          stroke="#DDD6FE"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="9.5" cy="34.5" r="2.6" fill="#67E8F9" />
      </g>

      {/* Side ear pods */}
      <rect x="9" y="27" width="5" height="12" rx="2.5" fill="#38BDF8" />
      <rect x="50" y="27" width="5" height="12" rx="2.5" fill="#38BDF8" />

      {/* Robot head shell */}
      <rect x="13" y="17" width="38" height="30" rx="13" fill={`url(#${headId})`} stroke="#FFFFFF" strokeWidth="1.5" />

      {/* Dark AI visor */}
      <rect x="18.5" y="23" width="27" height="17" rx="8.5" fill={`url(#${visorId})`} />

      {/* Blinking glowing eyes */}
      <rect x="23" y="28.5" width="5" height="6" rx="2.5" fill="#38BDF8" className="animate-sralya-eye" />
      <rect x="36" y="28.5" width="5" height="6" rx="2.5" fill="#38BDF8" className="animate-sralya-eye" />
      <circle cx="24.5" cy="30" r="1" fill="#E0F2FE" />
      <circle cx="37.5" cy="30" r="1" fill="#E0F2FE" />

      {/* Friendly smile */}
      <path d="M27.5 36.2 C29.5 38.2 34.5 38.2 36.5 36.2" stroke="#67E8F9" strokeWidth="1.8" strokeLinecap="round" />

      {/* Shoulders */}
      <path d="M21 48.5 C21 46.5 43 46.5 43 48.5 L45 56 C45 57.5 43.5 58.5 42 58.5 L22 58.5 C20.5 58.5 19 57.5 19 56 Z" fill={`url(#${bodyId})`} />
      <circle cx="32" cy="53" r="2.2" fill="#22D3EE" />
    </svg>
  );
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
  const [unsyncedSeconds, setUnsyncedSeconds] = useState(0);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(60);
  const [togglingTimer, setTogglingTimer] = useState(false);

  const studySessionIdRef = useRef<string | null>(null);
  const lastInteractionRef = useRef<number>(Date.now());
  const isConsentedRef = useRef<boolean>(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedGoal = Number(localStorage.getItem("studycenter_sralya_daily_goal"));
    if ([30, 60, 120].includes(savedGoal)) {
      setDailyGoalMinutes(savedGoal);
    }
  }, []);

  useEffect(() => {
    if (!isCandidateUser) {
      setActiveTab("overview");
      setUnsyncedSeconds(0);
      setIsOpen(false);
    }
  }, [isCandidateUser]);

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
            setUnsyncedSeconds(0);
            if (isOpen) void fetchDashboard();
          }
        })
        .catch(() => {});
    }, 15000);

    // 1-second live present study timer tick while tab is visible
    const tickInterval = setInterval(() => {
      if (cancelled || !isConsentedRef.current || activeDeviceRevoked) return;
      const isVisible = typeof document !== "undefined" && document.visibilityState === "visible";
      if (!isVisible) return;
      setUnsyncedSeconds((prev) => Math.min(prev + 1, 59));
    }, 1000);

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
      clearInterval(tickInterval);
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

  const liveOffset = isMonitoringActive ? unsyncedSeconds : 0;
  const baseSessionSeconds = monitoring?.currentSession?.status === "active"
    ? monitoring?.currentSession?.activeDurationSeconds || 0
    : 0;
  const presentSessionSeconds = baseSessionSeconds + liveOffset;
  const liveTodaySeconds = (overview?.todayStudySeconds ?? reportsData?.dailyReport?.studySeconds ?? 0) + liveOffset;
  const liveTotalStudySeconds = (overview?.totalStudySeconds ?? 0) + liveOffset;
  const dailyGoalSeconds = dailyGoalMinutes * 60;
  const dailyGoalProgressPct = Math.min(100, Math.round((liveTodaySeconds / Math.max(1, dailyGoalSeconds)) * 100));

  const currentLoginAt = overview?.currentLoginAt || overview?.lastLoginAt;
  const lastLogoutAt = overview?.lastLogoutAt;

  const handleSelectGoal = (mins: number) => {
    setDailyGoalMinutes(mins);
    if (typeof window !== "undefined") {
      localStorage.setItem("studycenter_sralya_daily_goal", String(mins));
    }
  };

  const handleQuickToggleMonitoring = async () => {
    if (!isCandidateUser || togglingTimer || activeDeviceRevoked) return;
    setTogglingTimer(true);
    try {
      const next = !isMonitoringActive;
      const res = await fetch("/api/sralya", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          userId: currentUser.id,
          userName: currentUser.name,
          studyMonitoringConsent: next,
          performanceTrackingConsent: next,
        }),
      });
      if (res.ok) {
        isConsentedRef.current = next;
        window.dispatchEvent(new CustomEvent("studycenter:sralya-updated"));
      }
    } finally {
      setTogglingTimer(false);
    }
  };

  const handleDownloadReport = () => {
    if (typeof window === "undefined") return;
    const studentName = overview?.registeredName || currentUser.name;
    const dailyRows = (monitoring?.dailyActivity || [])
      .slice(-7)
      .map(
        (d: any) =>
          `  - ${d.dateKey}: ${formatDuration(d.totalSeconds || 0)} | ${d.sessionCount || 0} session(s) | ${d.testsCompletedCount || 0} test(s)`
      )
      .join("\n");
    const lines = [
      "STUDYCENTER — SRALYA AI DAILY LEARNING REPORT",
      `Generated: ${new Date().toLocaleString()}`,
      `Student: ${studentName} (${overview?.email || currentUser.email || ""})`,
      "",
      "SESSION & ATTENDANCE",
      `  Present Timer      : ${formatTimer(presentSessionSeconds)}`,
      `  Current Login Time : ${formatLocalDateTime(currentLoginAt)}`,
      `  Last Logout Time   : ${lastLogoutAt ? formatLocalDateTime(lastLogoutAt) : "Active Session"}`,
      `  Study Status       : ${overview?.currentStudyStatus || "Active Study Session"}`,
      "",
      "DAILY & OVERALL LEARNING TIME",
      `  Today's Study Time : ${formatDuration(liveTodaySeconds)} (Goal: ${dailyGoalMinutes}m — ${dailyGoalProgressPct}%)`,
      `  Weekly Study Time  : ${formatDuration(reportsData?.weeklyReport?.studySeconds || 0)} (${reportsData?.weeklyReport?.studyDaysActive ?? 0} active days)`,
      `  Total Study Time   : ${formatDuration(liveTotalStudySeconds)}`,
      "",
      "DAILY BREAKDOWN (LAST 7 DAYS)",
      dailyRows || "  No daily logs yet.",
      "",
      "TEST PERFORMANCE",
      `  Tests Completed    : ${performance?.testsCompleted ?? 0}`,
      `  Average Score      : ${performance?.averagePercentage ?? 0}%`,
      `  Best / Lowest      : ${performance?.highestScore ?? 0}% / ${performance?.lowestScore ?? 0}%`,
      `  Summary            : ${reportsData?.overallSummary?.latestSummary || "No tests completed yet."}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sralya-study-report-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: SralyaTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "monitoring", label: "Study Monitoring", icon: Activity },
    { id: "performance", label: "Test Performance", icon: Award, badge: performance?.testsCompleted || undefined },
    { id: "reports", label: "Study Reports", icon: FileBarChart, badge: reportsData?.reports?.length || undefined },
    { id: "login", label: "Login Activity", icon: History },
  ];

  const maxDailySeconds = Math.max(
    60,
    ...(monitoring?.dailyActivity || []).map((d: any) => d.totalSeconds || 0),
    liveTodaySeconds
  );

  return (
    <>
      {/* Floating Bottom-Right Sralya AI Robot Chatbot Trigger */}
      <div className="fixed bottom-[26px] right-4 sm:bottom-[34px] sm:right-6 z-50">
        <div className="relative group">
          {/* Outer orbital glowing ring */}
          <div
            aria-hidden="true"
            className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 opacity-60 blur-md group-hover:opacity-95 transition duration-500 animate-pulse pointer-events-none"
          />
          <button
            type="button"
            onClick={() => {
              setIsOpen((prev) => !prev);
              setHasNewReportBadge(false);
              if (!isOpen) void fetchDashboard();
            }}
            aria-label="Open Sralya AI Assistant"
            className="relative flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full bg-gradient-to-r from-[#1E1B4B] via-[#5B21B6] to-[#4338CA] text-white shadow-2xl border border-white/25 backdrop-blur-md hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <span className="relative w-11 h-11 rounded-full bg-gradient-to-tr from-violet-700/90 to-indigo-500/80 border border-cyan-300/40 flex items-center justify-center shadow-inner overflow-visible shrink-0">
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-cyan-300/40 animate-ping opacity-30 pointer-events-none"
              />
              <SralyaRobotAvatar className="w-10 h-10 -mt-0.5" />
            </span>

            <div className="font-poppins flex flex-col items-start text-left pr-0.5">
              <div className="flex items-center gap-1.5">
                <span className="font-poppins font-normal uppercase text-xs sm:text-sm tracking-wider whitespace-nowrap text-white">
                  SRALYA AI
                </span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    isCandidateUser
                      ? isMonitoringActive
                        ? "bg-emerald-400 animate-pulse"
                        : "bg-amber-300"
                      : "bg-cyan-300 animate-pulse"
                  }`}
                />
              </div>
              <span className="font-poppins font-normal uppercase text-[10px] tracking-wider text-cyan-200/90 leading-tight whitespace-nowrap flex items-center gap-1">
                <span>AI ASSISTANT</span>
                <span className="inline-flex items-end gap-[2px] h-2.5" aria-hidden="true">
                  <span className="w-[2px] h-2 bg-cyan-300 rounded-full animate-soundwave" />
                  <span className="w-[2px] h-2.5 bg-violet-200 rounded-full animate-soundwave" style={{ animationDelay: "0.2s" }} />
                  <span className="w-[2px] h-1.5 bg-cyan-300 rounded-full animate-soundwave" style={{ animationDelay: "0.4s" }} />
                </span>
              </span>
            </div>

            {hasNewReportBadge && (
              <span className="absolute -top-1.5 -right-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black shadow-sm animate-bounce">
                NEW
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Floating Sralya AI Dashboard Panel (Clean Minimal Student UI) */}
      {isOpen && (
        <div className="fixed inset-0 sm:inset-auto sm:bottom-[106px] sm:right-6 z-50 flex flex-col w-full h-full sm:w-[740px] sm:max-w-[94vw] sm:h-[84vh] sm:max-h-[780px] bg-white sm:rounded-3xl shadow-2xl border border-slate-200/90 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-200">
          {/* Minimal Header */}
          <div className="bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#3730A3] text-white px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-white/10 border border-cyan-300/30 flex items-center justify-center shrink-0 overflow-visible">
                <SralyaRobotAvatar className="w-9 h-9" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-poppins font-normal uppercase text-sm sm:text-base tracking-wider text-white">
                    SRALYA AI
                  </h2>
                  {isCandidateUser && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium uppercase ${
                        isMonitoringActive
                          ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
                          : "bg-rose-500/20 text-rose-200 border border-rose-400/30"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isMonitoringActive ? "bg-emerald-300 animate-pulse" : "bg-rose-300"}`} />
                      {isMonitoringActive ? "Active" : "Paused"}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-indigo-200/90 truncate">
                  Study Timer, Attendance &amp; Daily Learning Report
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isCandidateUser && (
                <div
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-mono tabular-nums text-cyan-100"
                  title="Present Active Study Timer"
                >
                  <Timer className="w-3.5 h-3.5 text-cyan-300" />
                  <span>{formatTimer(presentSessionSeconds)}</span>
                </div>
              )}
              {isCandidateUser && (
                <button
                  type="button"
                  onClick={() => void fetchDashboard()}
                  disabled={loading}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-indigo-100 transition cursor-pointer"
                  title="Refresh Sralya metrics"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                aria-label="Close Sralya AI Dashboard"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isCandidateUser ? (
            /* Unauthenticated Empty State */
            <div className="flex-1 p-6 sm:p-10 flex flex-col items-center justify-center text-center space-y-4 bg-slate-50/40">
              <div className="w-16 h-16 rounded-3xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
                <LogIn className="w-8 h-8" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h2 className="font-poppins text-lg font-medium text-slate-900">
                  Sign In to Activate Sralya AI
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Sign in to track your live study timer, daily learning time, login &amp; logout attendance, and mock test reports.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/auth/login"
                  onClick={() => setIsOpen(false)}
                  className="font-poppins px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-xs transition"
                >
                  Candidate Sign In
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Minimal Pill Tab Navigation */}
              <div className="px-3 sm:px-5 py-2.5 bg-white border-b border-slate-200/80 flex items-center gap-1.5 overflow-x-auto shrink-0">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`font-poppins inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                        active
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                      {typeof tab.badge === "number" && tab.badge > 0 && (
                        <span
                          className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] ${
                            active ? "bg-white/20 text-white" : "bg-indigo-100 text-indigo-700"
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Clean Minimal Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#F8FAFC]">
                {/* TAB 1: OVERVIEW */}
                {activeTab === "overview" && (
                  <div className="space-y-4">
                    {/* Hero Card: Student Greeting + Live Present Timer + Daily Goal */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-[11px] font-medium uppercase tracking-wider text-indigo-600">
                            Welcome Back
                          </span>
                          <h2 className="font-poppins text-lg sm:text-xl font-medium text-slate-900">
                            Hello, {overview?.registeredName || currentUser.name}
                          </h2>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                                isMonitoringActive
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200"
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${isMonitoringActive ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                              {overview?.currentStudyStatus || "Active Study Session"}
                            </span>
                          </div>
                        </div>

                        {/* Live Present Timer Box */}
                        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                          <div>
                            <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                              Present Timer
                            </span>
                            <span className="font-poppins text-lg sm:text-xl font-medium font-mono tabular-nums text-indigo-700">
                              {formatTimer(presentSessionSeconds)}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={togglingTimer || activeDeviceRevoked}
                            onClick={() => void handleQuickToggleMonitoring()}
                            className={`p-2 rounded-xl border text-xs transition cursor-pointer disabled:opacity-50 ${
                              isMonitoringActive
                                ? "bg-white hover:bg-amber-50 text-slate-700 border-slate-200"
                                : "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600"
                            }`}
                            title={isMonitoringActive ? "Pause live timer" : "Resume live timer"}
                          >
                            {isMonitoringActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Login Time & Logout Time Attendance Strip */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70">
                          <span className="text-[10px] uppercase tracking-wide text-slate-400 flex items-center gap-1">
                            <LogIn className="w-3 h-3 text-emerald-600" />
                            Login Time
                          </span>
                          <span className="text-xs font-medium text-slate-800 mt-1 block">
                            {formatLocalDateTime(currentLoginAt)}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70">
                          <span className="text-[10px] uppercase tracking-wide text-slate-400 flex items-center gap-1">
                            <LogOut className="w-3 h-3 text-slate-500" />
                            Last Logout Time
                          </span>
                          <span className="text-xs font-medium text-slate-800 mt-1 block">
                            {lastLogoutAt ? formatLocalDateTime(lastLogoutAt) : "Active Session"}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100">
                          <span className="text-[10px] uppercase tracking-wide text-indigo-600 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Today&apos;s Learning
                          </span>
                          <span className="font-poppins text-sm font-medium text-indigo-900 mt-1 block tabular-nums">
                            {formatDuration(liveTodaySeconds)}
                          </span>
                        </div>
                      </div>

                      {/* Daily Learning Goal Progress */}
                      <div className="pt-1 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-slate-600 flex items-center gap-1.5">
                            <Target className="w-3.5 h-3.5 text-indigo-600" />
                            <span>
                              Daily Goal Progress: <strong className="font-medium text-slate-900">{dailyGoalProgressPct}%</strong> ({formatDuration(liveTodaySeconds)} / {dailyGoalMinutes}m)
                            </span>
                          </span>
                          <div className="flex items-center gap-1">
                            {[30, 60, 120].map((m) => (
                              <button
                                key={m}
                                type="button"
                                onClick={() => handleSelectGoal(m)}
                                className={`px-2 py-0.5 rounded-lg text-[10px] border transition cursor-pointer ${
                                  dailyGoalMinutes === m
                                    ? "bg-indigo-600 text-white border-indigo-600"
                                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                                }`}
                              >
                                {m >= 60 ? `${m / 60}h` : `${m}m`}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${Math.max(dailyGoalProgressPct, liveTodaySeconds > 0 ? 3 : 0)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* 4 Minimal Key Metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Total Study Time
                        </span>
                        <span className="font-poppins text-base sm:text-lg font-medium text-slate-900 mt-1 block tabular-nums">
                          {formatDuration(liveTotalStudySeconds)}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Tests Completed
                        </span>
                        <span className="font-poppins text-base sm:text-lg font-medium text-indigo-700 mt-1 block">
                          {overview?.testsCompleted ?? 0}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Average Score
                        </span>
                        <span className="font-poppins text-base sm:text-lg font-medium text-emerald-700 mt-1 block">
                          {overview?.averagePerformancePercentage ?? 0}%
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex flex-col justify-between">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Quick Action
                        </span>
                        <Link
                          href="/mock-tests"
                          onClick={() => setIsOpen(false)}
                          className="text-xs font-medium text-indigo-600 hover:text-indigo-800 mt-1 inline-flex items-center gap-1"
                        >
                          Practice Mock Test &rarr;
                        </Link>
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
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Present Timer
                        </span>
                        <span className="font-poppins text-base font-medium font-mono tabular-nums text-indigo-700 mt-1 block">
                          {formatTimer(presentSessionSeconds)}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Today&apos;s Learning
                        </span>
                        <span className="font-poppins text-base font-medium text-slate-900 mt-1 block tabular-nums">
                          {formatDuration(liveTodaySeconds)}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Session Start
                        </span>
                        <span className="text-xs font-medium text-slate-800 mt-1 block">
                          {formatShortTime(monitoring?.currentSession?.startedAt || currentLoginAt)}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Total Active Study
                        </span>
                        <span className="font-poppins text-base font-medium text-slate-900 mt-1 block tabular-nums">
                          {formatDuration(liveTotalStudySeconds)}
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600">
                        <strong>Last Active:</strong>{" "}
                        {formatLocalDateTime(monitoring?.lastActiveTimestamp)}
                      </span>
                      <span className="text-[11px] text-indigo-600 font-medium">
                        Counts active visible study tabs only
                      </span>
                    </div>

                    {/* Daily Study Activity Bar Chart */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-poppins text-sm font-medium text-slate-900">
                          Daily Learning Time (Last 7 Days)
                        </h3>
                        <span className="text-[11px] text-slate-500">Active Minutes</span>
                      </div>
                      <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4">
                        {(monitoring?.dailyActivity || []).slice(-7).map((day: any, idx: number, arr: any[]) => {
                          const isLast = idx === arr.length - 1;
                          const secs = (day.totalSeconds || 0) + (isLast ? liveOffset : 0);
                          const pct = Math.max(
                            6,
                            Math.round((secs / maxDailySeconds) * 100)
                          );
                          return (
                            <div
                              key={day.dateKey}
                              className="flex flex-col items-center justify-end h-full gap-1.5"
                            >
                              <span className="text-[10px] font-mono text-slate-600">
                                {Math.round(secs / 60)}m
                              </span>
                              <div className="w-full max-w-[30px] flex-1 flex items-end bg-slate-100 rounded-lg overflow-hidden">
                                <div
                                  className="w-full bg-indigo-500 rounded-lg transition-all duration-300"
                                  style={{ height: `${secs > 0 ? pct : 6}%` }}
                                  title={`${day.dateKey}: ${formatDuration(secs)}`}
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
                    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 space-y-3">
                      <h3 className="font-poppins text-sm font-medium text-slate-900">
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
                              className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs"
                            >
                              <div>
                                <div className="font-medium text-slate-900">
                                  Page: {ss.pageRoute || "/"}
                                </div>
                                <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                                  Login/Start: {formatLocalDateTime(ss.startedAt)} &bull; End:{" "}
                                  {ss.endedAt ? formatLocalDateTime(ss.endedAt) : "Active"}
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="font-medium text-indigo-700 block tabular-nums">
                                  {formatDuration(
                                    (ss.activeDurationSeconds || 0) +
                                      (ss.id === monitoring?.currentSession?.id ? liveOffset : 0)
                                  )}
                                </span>
                                <span
                                  className={`text-[10px] uppercase px-2 py-0.5 rounded-full ${
                                    ss.status === "active"
                                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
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
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Tests Attempted / Done
                        </span>
                        <span className="font-poppins text-lg font-medium text-slate-900 mt-1 block">
                          {performance?.totalAttempted ?? 0} / {performance?.testsCompleted ?? 0}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Average Score / %
                        </span>
                        <span className="font-poppins text-lg font-medium text-indigo-700 mt-1 block">
                          {performance?.averageScore ?? 0} ({performance?.averagePercentage ?? 0}%)
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Highest / Lowest %
                        </span>
                        <span className="font-poppins text-lg font-medium text-emerald-700 mt-1 block">
                          {performance?.highestScore ?? 0}% / {performance?.lowestScore ?? 0}%
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Total Test Time
                        </span>
                        <span className="font-poppins text-lg font-medium text-slate-900 mt-1 block tabular-nums">
                          {formatDuration(performance?.totalTimeTakenSeconds || 0)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between text-xs">
                        <span className="font-medium text-emerald-900 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Correct Answers
                        </span>
                        <span className="font-poppins text-base font-medium text-emerald-800">
                          {performance?.totalCorrect ?? 0}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 flex items-center justify-between text-xs">
                        <span className="font-medium text-rose-900 flex items-center gap-1.5">
                          <XCircle className="w-4 h-4 text-rose-600" /> Incorrect Answers
                        </span>
                        <span className="font-poppins text-base font-medium text-rose-800">
                          {performance?.totalIncorrect ?? 0}
                        </span>
                      </div>
                    </div>

                    {!performance?.attempts?.length ? (
                      <div className="p-6 rounded-2xl bg-white border border-slate-200/80 text-center space-y-2">
                        <BookOpen className="w-8 h-8 text-indigo-400 mx-auto" />
                        <p className="text-sm font-medium text-slate-900">No Test Attempts Yet</p>
                        <p className="text-xs text-slate-500">
                          Attempt a TNPSC mock test to view your live scores, accuracy breakdown, and completion timing here.
                        </p>
                        <Link
                          href="/mock-tests"
                          onClick={() => setIsOpen(false)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium mt-1"
                        >
                          Browse Mock Tests &rarr;
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {performance.attempts.map((att: any) => (
                          <div
                            key={att.id}
                            className="p-4 rounded-2xl bg-white border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="font-medium text-slate-900">{att.testTitle}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                Completed: {formatLocalDateTime(att.completedAt)} &bull; Time:{" "}
                                {formatDuration(att.timeSpentSeconds)}
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-[11px] font-medium text-emerald-700">
                                {att.correctAnswersCount ?? att.correctCount ?? 0} Correct
                              </span>
                              <span className="text-[11px] font-medium text-rose-700">
                                {att.incorrectAnswersCount ?? att.incorrectCount ?? 0} Incorrect
                              </span>
                              <span className="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-900 font-medium border border-indigo-200">
                                {att.marksObtained}/{att.totalMarks} ({att.percentage}%)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 4: STUDY REPORTS (DAILY LEARNING REPORT + EXPORT + TEST REPORTS) */}
                {activeTab === "reports" && (
                  <div className="space-y-4">
                    {/* Top Action Bar with Report Export */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-poppins text-sm font-medium text-slate-900">
                          Daily Learning &amp; Attendance Report
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Login: {formatShortTime(currentLoginAt)} &bull; Logout:{" "}
                          {lastLogoutAt ? formatShortTime(lastLogoutAt) : "Active Session"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleDownloadReport}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-xs transition cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Report</span>
                      </button>
                    </div>

                    {/* Daily / Weekly / Overall Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-1">
                        <span className="text-[10px] uppercase tracking-wide text-indigo-600 block">
                          Daily Study Report
                        </span>
                        <div className="font-poppins text-lg font-medium text-slate-900 tabular-nums">
                          {formatDuration(liveTodaySeconds)}
                        </div>
                        <p className="text-[11px] text-slate-600">
                          {dailyGoalProgressPct}% of {dailyGoalMinutes}m daily goal &bull;{" "}
                          {reportsData?.dailyReport?.testsCompleted ?? 0} test(s) today
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-1">
                        <span className="text-[10px] uppercase tracking-wide text-slate-500 block">
                          Weekly Study Report
                        </span>
                        <div className="font-poppins text-lg font-medium text-slate-900 tabular-nums">
                          {formatDuration((reportsData?.weeklyReport?.studySeconds || 0) + liveOffset)}
                        </div>
                        <p className="text-[11px] text-slate-600">
                          {reportsData?.weeklyReport?.studyDaysActive ?? 0} active day(s) &bull;{" "}
                          {reportsData?.weeklyReport?.testsCompleted ?? 0} test(s) &bull; Avg{" "}
                          {reportsData?.weeklyReport?.avgScorePercentage ?? 0}%
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-1">
                        <span className="text-[10px] uppercase tracking-wide text-emerald-700 block">
                          Overall Learning Progress
                        </span>
                        <div className="font-poppins text-lg font-medium text-slate-900">
                          {reportsData?.overallSummary?.avgScorePercentage ?? 0}% Avg
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mt-1">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500"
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

                    {/* 7-Day Daily Learning Time Table */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-2.5">
                      <h3 className="font-poppins text-sm font-medium text-slate-900">
                        Daily Learning Time Log (Last 7 Days)
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="text-[10px] uppercase tracking-wide text-slate-400 border-b border-slate-100">
                              <th className="py-2 pr-3 font-medium">Date</th>
                              <th className="py-2 px-3 font-medium">Learning Time</th>
                              <th className="py-2 px-3 font-medium">Sessions</th>
                              <th className="py-2 px-3 font-medium">Tests</th>
                              <th className="py-2 pl-3 text-right font-medium">Goal Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {(monitoring?.dailyActivity || []).slice(-7).reverse().map((day: any, i: number) => {
                              const secs = (day.totalSeconds || 0) + (i === 0 ? liveOffset : 0);
                              const met = secs >= dailyGoalSeconds;
                              return (
                                <tr key={day.dateKey} className="text-slate-700">
                                  <td className="py-2 pr-3 font-mono text-[11px]">
                                    {day.dateKey}{i === 0 ? " (Today)" : ""}
                                  </td>
                                  <td className="py-2 px-3 font-medium tabular-nums">
                                    {formatDuration(secs)}
                                  </td>
                                  <td className="py-2 px-3">{day.sessionCount || 0}</td>
                                  <td className="py-2 px-3">{day.testsCompletedCount || 0}</td>
                                  <td className="py-2 pl-3 text-right">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] ${
                                        met
                                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                          : secs > 0
                                          ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                                          : "bg-slate-100 text-slate-500"
                                      }`}
                                    >
                                      {met ? "Goal Met" : secs > 0 ? "In Progress" : "No Activity"}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Areas Needing Improvement */}
                    {reportsData?.weakAreas?.length > 0 && (
                      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xs font-medium text-amber-900 flex items-center gap-1.5">
                            <TrendingUp className="w-4 h-4 text-amber-600" />
                            Areas That Need Improvement
                          </h3>
                          <Link
                            href="/mock-tests"
                            onClick={() => setIsOpen(false)}
                            className="text-[11px] font-medium text-amber-800 hover:underline"
                          >
                            Practice Weak Subjects &rarr;
                          </Link>
                        </div>
                        <div className="space-y-2">
                          {reportsData.weakAreas.map((wa: any) => (
                            <div key={wa.subject} className="text-xs space-y-1">
                              <div className="flex justify-between font-medium text-amber-950">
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
                      <h3 className="font-poppins text-sm font-medium text-slate-900">
                        End-of-Test Performance Reports ({reportsData?.reports?.length || 0})
                      </h3>
                      {!reportsData?.reports?.length ? (
                        <div className="p-6 rounded-2xl bg-white border border-slate-200/80 text-center text-xs text-slate-500">
                          No test reports generated yet. Complete any mock test to receive a rule-based performance report.
                        </div>
                      ) : (
                        reportsData.reports.map((rep: any) => (
                          <div
                            key={rep.id}
                            className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-3 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                              <div>
                                <h4 className="font-medium text-slate-900 text-sm">
                                  {rep.testTitle}
                                </h4>
                                <span className="text-[11px] text-slate-500">
                                  {formatLocalDateTime(rep.completedAt)} &bull; Rule-Based Analysis
                                </span>
                              </div>
                              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-800 font-medium border border-indigo-200">
                                {rep.percentage}% ({rep.scoreObtained}/{rep.totalMarks})
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                              <div className="p-2 rounded-xl bg-slate-50">
                                <span className="text-slate-400 block">Total Questions</span>
                                <strong className="font-medium text-slate-900">{rep.totalQuestions}</strong>
                              </div>
                              <div className="p-2 rounded-xl bg-emerald-50">
                                <span className="text-emerald-700 block">Correct Answers</span>
                                <strong className="font-medium text-emerald-900">{rep.correctAnswers}</strong>
                              </div>
                              <div className="p-2 rounded-xl bg-rose-50">
                                <span className="text-rose-700 block">Incorrect Answers</span>
                                <strong className="font-medium text-rose-900">{rep.incorrectAnswers}</strong>
                              </div>
                              <div className="p-2 rounded-xl bg-indigo-50">
                                <span className="text-indigo-700 block">Time Taken</span>
                                <strong className="font-medium text-indigo-900">
                                  {formatDuration(rep.timeTakenSeconds)}
                                </strong>
                              </div>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                              <div>
                                <strong className="font-medium text-slate-900">Performance Summary:</strong>{" "}
                                <span className="text-slate-700">{rep.performanceSummary}</span>
                              </div>
                              {Array.isArray(rep.improvementSuggestions) &&
                                rep.improvementSuggestions.length > 0 && (
                                  <div>
                                    <strong className="font-medium text-slate-900 block">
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
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Current Login Time
                        </span>
                        <span className="text-xs font-medium text-slate-900 mt-1 block">
                          {formatLocalDateTime(currentLoginAt)}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Last Logout Time
                        </span>
                        <span className="text-xs font-medium text-slate-900 mt-1 block">
                          {lastLogoutAt ? formatLocalDateTime(lastLogoutAt) : "Active Session"}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                          Present Session Timer
                        </span>
                        <span className="font-poppins text-sm font-medium font-mono tabular-nums text-indigo-700 mt-1 block">
                          {formatTimer(presentSessionSeconds)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <h3 className="font-poppins text-sm font-medium text-slate-900">
                        Authenticated Login History ({loginData?.records?.length || 0})
                      </h3>
                      <span className="text-[11px] text-slate-500">
                        User: {overview?.registeredName || currentUser.name}
                      </span>
                    </div>

                    {!loginData?.records?.length ? (
                      <div className="p-6 rounded-2xl bg-white border border-slate-200/80 text-center text-xs text-slate-500">
                        No authenticated session records logged yet for this account.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {loginData.records.map((lr: any) => {
                          const dt = new Date(lr.loginAt);
                          return (
                            <div
                              key={lr.id}
                              className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-2 text-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <Laptop className="w-4 h-4 text-indigo-600" />
                                  <span className="font-medium text-slate-900">
                                    {lr.userName} &bull; {lr.deviceName}
                                  </span>
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] uppercase ${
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
                                  <strong className="font-medium text-slate-800">
                                    {dt.toLocaleDateString()}
                                  </strong>
                                </div>
                                <div>
                                  <span className="text-slate-400 block">Login Time</span>
                                  <strong className="font-medium text-slate-800">
                                    {dt.toLocaleTimeString()}
                                  </strong>
                                </div>
                                <div>
                                  <span className="text-slate-400 block">Logout Time</span>
                                  <strong className="font-medium text-slate-800">
                                    {lr.logoutAt
                                      ? new Date(lr.logoutAt).toLocaleTimeString()
                                      : "Active Session"}
                                  </strong>
                                </div>
                                <div>
                                  <span className="text-slate-400 block">Session Duration</span>
                                  <strong className="font-medium text-indigo-700 tabular-nums">
                                    {formatDuration(
                                      (lr.durationSeconds || 0) + (lr.status === "active" ? liveOffset : 0)
                                    )}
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
