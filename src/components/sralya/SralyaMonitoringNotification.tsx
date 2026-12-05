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
          ? ""
          : "max-w-7xl mx-auto mt-4 px-4 sm:px-6 lg:px-8"
      }`}
    >
      <div
        className={`relative overflow-hidden rounded-2xl border ${
          isMonitoringActive
            ? "bg-white border-slate-200/90"
            : "bg-rose-50/40 border-rose-200"
        } ${compact ? "p-4 sm:p-5" : "p-5 sm:p-6 shadow-xs"}`}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-[10px] font-semibold uppercase tracking-wider">
                <Sparkles className="w-3 h-3 text-indigo-500" />
                Sralya AI Notice
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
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

            <div className="flex flex-wrap items-center gap-2">
              {!compact && (
                <button
                  type="button"
                  onClick={openPanel}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-xs transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Open Sralya AI Dashboard</span>
                </button>
              )}
              <button
                type="button"
                disabled={busy || activeDeviceRevoked}
                onClick={() => void handleToggleMonitoring()}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition disabled:opacity-50 cursor-pointer ${
                  isMonitoringActive
                    ? "bg-white hover:bg-rose-50 text-rose-600 border-rose-200"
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

          <div className="space-y-1">
            <h2 className="font-poppins text-sm sm:text-base font-medium text-slate-900">
              Your Study is Monitored by Sralya AI
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sralya AI monitors your study activity and tracks your learning performance. Your performance will be evaluated at the end of your test, and a detailed performance report will be generated.
            </p>
          </div>

          {/* 4 Clean Status Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
              <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                Monitoring
              </span>
              <span className={`font-medium flex items-center gap-1.5 mt-1 ${isMonitoringActive ? "text-emerald-700" : "text-rose-700"}`}>
                <Activity className="w-3.5 h-3.5 shrink-0" />
                <span>{isMonitoringActive ? "Active" : "Paused"}</span>
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
              <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                Performance
              </span>
              <span className={`font-medium flex items-center gap-1.5 mt-1 ${isPerfActive ? "text-indigo-700" : "text-slate-500"}`}>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{isPerfActive ? "Enabled" : "Disabled"}</span>
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
              <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                Evaluation
              </span>
              <span className="font-medium text-slate-800 flex items-center gap-1.5 mt-1">
                <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span>{testsCompleted > 0 ? `Pending (${testsCompleted} Done)` : "Pending"}</span>
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
              <span className="text-[10px] uppercase tracking-wide text-slate-400 block">
                Reports
              </span>
              <span className="font-medium text-slate-800 flex items-center gap-1.5 mt-1">
                <FileBarChart className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span>After Test Completion</span>
              </span>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 flex items-start gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
            <span>
              <strong>Tracked only while active:</strong> Foreground study time, test scores/timing, and login/logout timestamps. Camera, microphone, and GPS remain off unless approved in Consent.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
