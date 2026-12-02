"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useStore } from "@/lib/store";
import { Sparkles, ShieldCheck, CheckCircle2, Clock, Ban, Activity, FileBarChart } from "lucide-react";

interface SralyaNotificationProps {
  compact?: boolean;
  onOpenDashboard?: (tab?: string) => void;
}

export function SralyaMonitoringNotification({
  compact = false,
  onOpenDashboard,
}: SralyaNotificationProps) {
  const { currentUser, isAuthenticated, isAdminAuthorized, deviceSessionId, serverDeviceSessions } = useStore();
  const [studyConsent, setStudyConsent] = useState(true);
  const [perfConsent, setPerfConsent] = useState(true);
  const [testsCompleted, setTestsCompleted] = useState(0);
  const [busy, setBusy] = useState(false);

  const activeDeviceRevoked = serverDeviceSessions.some(
    (d) => d.id === deviceSessionId && d.status === "revoked"
  );

  const syncStatus = useCallback(async () => {
    if (!isAuthenticated || isAdminAuthorized || currentUser.role !== "user" || !currentUser.id) return;
    try {
      const localDateKey = new Date().toLocaleDateString("en-CA");
      const res = await fetch(
        `/api/sralya?userId=${encodeURIComponent(currentUser.id)}&dateKey=${encodeURIComponent(localDateKey)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        const dash = data.dashboard;
        if (dash?.settings) {
          setStudyConsent(dash.settings.studyMonitoringConsent !== false);
          setPerfConsent(dash.settings.performanceTrackingConsent !== false);
        }
        if (typeof dash?.testPerformance?.testsCompleted === "number") {
          setTestsCompleted(dash.testPerformance.testsCompleted);
        }
      }
    } catch {}
  }, [isAuthenticated, isAdminAuthorized, currentUser?.id, currentUser?.role]);

  useEffect(() => {
    void syncStatus();
    const handler = () => void syncStatus();
    window.addEventListener("studycenter:sralya-updated", handler);
    return () => window.removeEventListener("studycenter:sralya-updated", handler);
  }, [syncStatus]);

  if (!isAuthenticated || isAdminAuthorized || currentUser.role !== "user") {
    return null;
  }

  const isMonitoringActive = studyConsent && !activeDeviceRevoked;
  const isPerfActive = perfConsent && !activeDeviceRevoked;

  const handleToggleMonitoring = async () => {
    setBusy(true);
    try {
      const next = !studyConsent;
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
        setStudyConsent(next);
        setPerfConsent(next);
        window.dispatchEvent(new CustomEvent("studycenter:sralya-updated"));
      }
    } finally {
      setBusy(false);
    }
  };

  const openPanel = () => {
    if (onOpenDashboard) {
      onOpenDashboard("overview");
    } else if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("studycenter:sralya-open", { detail: { tab: "overview" } }));
    }
  };

  return (
    <div
      className={`${
        compact
          ? "rounded-2xl p-4"
          : "max-w-7xl mx-auto mt-4 px-4 sm:px-6 lg:px-8"
      }`}
    >
      <div
        className={`relative overflow-hidden rounded-3xl border shadow-xs ${
          isMonitoringActive
            ? "bg-gradient-to-r from-violet-50/95 via-purple-50/90 to-indigo-50/95 border-purple-200/80"
            : "bg-slate-50 border-rose-200"
        } ${compact ? "p-4" : "p-5 sm:p-6"}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs">
                <Sparkles className="w-3 h-3" />
                Sralya AI Transparency Notice
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  isMonitoringActive
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isMonitoringActive ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
                  }`}
                />
                {isMonitoringActive ? "Study Monitoring Active" : activeDeviceRevoked ? "Device Session Revoked" : "Monitoring Paused by User"}
              </span>
            </div>

            <h2 className="text-base sm:text-lg font-extrabold text-[#2E1065]">
              Your Study is Monitored by Sralya AI
            </h2>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-3xl">
              Sralya AI monitors your study activity and tracks your learning performance. Your performance will be evaluated at the end of your test, and a detailed performance report will be generated.
            </p>

            {/* 4 Transparent Status Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <div className="p-2.5 rounded-2xl bg-white/85 border border-purple-100 text-xs">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Study Monitoring
                </span>
                <span className={`font-bold flex items-center gap-1 mt-0.5 ${isMonitoringActive ? "text-emerald-700" : "text-rose-700"}`}>
                  <Activity className="w-3.5 h-3.5" />
                  {isMonitoringActive ? "Active" : "Paused / Revoked"}
                </span>
              </div>

              <div className="p-2.5 rounded-2xl bg-white/85 border border-purple-100 text-xs">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Performance Tracking
                </span>
                <span className={`font-bold flex items-center gap-1 mt-0.5 ${isPerfActive ? "text-purple-700" : "text-slate-500"}`}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isPerfActive ? "Enabled" : "Disabled"}
                </span>
              </div>

              <div className="p-2.5 rounded-2xl bg-white/85 border border-purple-100 text-xs">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Test Evaluation
                </span>
                <span className="font-bold text-indigo-700 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5" />
                  {testsCompleted > 0 ? `Pending (${testsCompleted} Done)` : "Pending"}
                </span>
              </div>

              <div className="p-2.5 rounded-2xl bg-white/85 border border-purple-100 text-xs">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Report Generation
                </span>
                <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                  <FileBarChart className="w-3.5 h-3.5 text-purple-600" />
                  After Test Completion
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 flex items-start gap-1.5 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
              <span>
                <strong>What is actually tracked:</strong> Active foreground study duration, mock test scores/timing (rule-based analysis), and login/logout timestamps. Inactive background tabs are excluded. Camera, microphone, and GPS stay inactive unless separately approved in Privacy &amp; Consent.
              </span>
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-col items-center lg:items-stretch gap-2 shrink-0">
            <button
              type="button"
              onClick={openPanel}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 text-white text-xs font-bold shadow-sm transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Open Sralya AI Dashboard</span>
            </button>
            <button
              type="button"
              disabled={busy || activeDeviceRevoked}
              onClick={() => void handleToggleMonitoring()}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition disabled:opacity-50 ${
                isMonitoringActive
                  ? "bg-white hover:bg-rose-50 text-rose-700 border-rose-200"
                  : "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600"
              }`}
            >
              <Ban className="w-3.5 h-3.5" />
              <span>
                {busy
                  ? "Updating..."
                  : isMonitoringActive
                  ? "Revoke Study Monitoring"
                  : "Enable Study Monitoring"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
