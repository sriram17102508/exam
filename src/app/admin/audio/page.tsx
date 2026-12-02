"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Square,
  Play,
  Clock,
  Shield,
  Activity,
  CheckCircle2,
  AlertCircle,
  Wifi,
} from "lucide-react";
import { formatTime } from "@/lib/utils";
import { Child } from "@/types";

const DEFAULT_CANDIDATE: Child = {
  id: "cand-default",
  name: "Karthik Raja",
  avatarUrl: "/avatars/candidate.png",
  deviceName: "Karthik's Exam Terminal",
  connectionStatus: "online",
  batteryLevel: 98,
  schoolName: "Chennai Central Exam Academy",
  age: 24,
  grade: "TNPSC Group 1",
  parentId: "usr-01",
  parentName: "Examination Control Board",
  deviceId: "ak-2025",
  lastActive: "Just now",
  locationStatus: "active",
  consentStatus: "granted",
  currentLocation: {
    latitude: 13.0827,
    longitude: 80.2707,
    address: "TNPSC Examination Hall 101, Chennai, TN",
    lastUpdated: "Just now",
  },
};

export default function AudioModulePage() {
  const {
    childrenList,
    sessions,
    activeSession,
    serverAccounts,
    serverTelemetry,
    startSession,
    endSession,
    micActive,
    isMuted,
    toggleMute,
    createSessionRequest,
  } = useStore();

  const activeLiveSession = sessions.find((s) => s.status === "active") || activeSession || null;

  // Strictly deduplicate by name (No Duplicate Datas)
  const uniqueChildren = Array.from(
    new Map(childrenList.map((c) => [c.name.trim().toLowerCase(), c])).values()
  );

  const [selectedChildId, setSelectedChildId] = useState(
    activeLiveSession?.childId || uniqueChildren[0]?.id || ""
  );

  useEffect(() => {
    if (activeLiveSession?.childId) {
      setSelectedChildId(activeLiveSession.childId);
    } else if (uniqueChildren.length > 0 && !uniqueChildren.some((c) => c.id === selectedChildId)) {
      setSelectedChildId(uniqueChildren[0].id);
    }
  }, [activeLiveSession, uniqueChildren, selectedChildId]);

  const currentSession = activeLiveSession || (uniqueChildren.find((c) => c.id === selectedChildId)
    ? sessions.find(
      (s) => s.childId === selectedChildId && (s.status === "ready" || s.status === "awaiting_permission")
    )
    : null);

  const matchedChild = uniqueChildren.find((c) => c.id === selectedChildId) || uniqueChildren[0];
  const selectedChild: Child = activeLiveSession
    ? {
      id: activeLiveSession.childId,
      name: activeLiveSession.childName || "Karthik Raja",
      avatarUrl: activeLiveSession.childAvatar || "/avatars/candidate.png",
      deviceName: `${(activeLiveSession.childName || "Candidate").split(" ")[0]}'s Exam Terminal`,
      connectionStatus: "online" as const,
      batteryLevel: 98,
      schoolName: "Chennai Central Exam Academy",
      age: 24,
      grade: "TNPSC Group 1",
      parentId: "usr-01",
      parentName: "Examination Control Board",
      deviceId: "ak-2025",
      lastActive: "Just now",
      locationStatus: "active" as const,
      consentStatus: "granted" as const,
      currentLocation: {
        latitude: 13.0827,
        longitude: 80.2707,
        address: "TNPSC Examination Hall 101, Chennai, TN",
        lastUpdated: "Just now",
      },
    }
    : (matchedChild || DEFAULT_CANDIDATE);

  const remoteAudioEntry =
    serverTelemetry[selectedChildId] ||
    Object.values(serverTelemetry).find((t: any) => t?.micActive || t?.micStatus === "granted") ||
    null;
  const matchedServerAccount =
    serverAccounts.find((a) => a.id === selectedChildId) || serverAccounts[0] || null;
  const isStreamActive =
    currentSession?.status === "active" ||
    Boolean(remoteAudioEntry?.micActive) ||
    micActive;
  const remoteMicStatus =
    remoteAudioEntry?.micStatus || matchedServerAccount?.micStatus || (isStreamActive ? "granted" : "not_requested");

  // Sound wave bar heights driven by real live candidate mic level when streaming
  const [waveBars, setWaveBars] = useState<number[]>([
    25, 45, 60, 80, 50, 70, 95, 60, 40, 75, 90, 55, 30, 65, 85, 70, 45, 80, 60, 35,
  ]);

  useEffect(() => {
    if (isStreamActive && !isMuted) {
      const baseLevel = typeof remoteAudioEntry?.audioLevel === "number" ? Math.max(15, remoteAudioEntry.audioLevel) : 45;
      const interval = setInterval(() => {
        setWaveBars(
          Array.from({ length: 24 }, () => Math.min(100, Math.floor(baseLevel * (0.55 + Math.random() * 0.9))))
        );
      }, 150);
      return () => clearInterval(interval);
    } else {
      setWaveBars(Array.from({ length: 24 }, () => 10));
    }
  }, [isStreamActive, isMuted, remoteAudioEntry?.audioLevel]);

  const handleStart = async () => {
    if (!selectedChild) return;
    if (currentSession) {
      await startSession(currentSession.id);
    } else {
      const newSess = createSessionRequest(selectedChild.id, 15, "Two-way voice safety check");
      await startSession(newSess.id);
    }
  };

  const handleEnd = () => {
    if (currentSession) {
      endSession(currentSession.id, "Ended by guardian from Audio Module");
    }
  };

  if (!selectedChild && !activeLiveSession && uniqueChildren.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
            Authorized Live Audio Stream
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Two-way authorized audio communication. Strictly ephemeral — zero hidden recording.
          </p>
        </div>
        <div className="bg-white rounded-3xl p-10 sm:p-14 border border-slate-200 text-center max-w-lg mx-auto shadow-xs">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <MicOff className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2">No Candidate Accounts Enrolled</h3>
          <p className="text-xs sm:text-sm text-slate-500 mb-6">
            There are currently zero candidate profiles registered. Register a candidate profile or generate a direct meeting ID to start an authorized live check-in.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/admin/children"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
            >
              Register Candidate Profile
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
            >
              Generate Meeting ID
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
              Authorized Live Audio Stream
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${isStreamActive
                ? isMuted
                  ? "bg-amber-500 text-white"
                  : "bg-emerald-500 text-white animate-pulse"
                : "bg-slate-400 text-white"
                }`}
            >
              {isStreamActive ? (isMuted ? "Audio Muted" : "Active & Listening") : "Standby"}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Two-way authorized audio communication. Strictly ephemeral — zero hidden recording, zero download capability.
          </p>
        </div>

        {/* Candidate Selector - Strictly Deduplicated, No Duplicate Datas */}
        {uniqueChildren.length > 0 && (
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-500">Candidate:</label>
            <select
              value={selectedChildId}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {uniqueChildren.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.connectionStatus})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Animated Audio Visualizer & Level Meter */}
        <div className="lg:col-span-2 bg-[#17345C] text-white rounded-3xl p-8 border border-slate-700 shadow-xl flex flex-col justify-between min-h-[440px]">
          {/* Top Session Telemetry */}
          <div className="flex items-center justify-between pb-6 border-b border-slate-700/60">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/40 border border-blue-400/30 flex items-center justify-center text-blue-300">
                <Mic className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-mono text-blue-300">
                  SESSION: {currentSession ? currentSession.id : "STANDBY"}
                </span>
                <h3 className="font-extrabold text-lg text-white">
                  {selectedChild?.name || "Candidate"}'s Audio Channel
                </h3>
              </div>
            </div>

            <div className="text-right font-mono">
              <span className="text-xs text-slate-400 uppercase tracking-wider block">Duration</span>
              <span className="text-xl font-black text-emerald-400">
                {currentSession ? formatTime(currentSession.elapsedSeconds) : "00:00"}
              </span>
            </div>
          </div>

          {/* Soundwave Visualizer Canvas */}
          <div className="py-12 flex flex-col items-center justify-center">
            {isStreamActive ? (
              <div className="w-full max-w-lg">
                {/* Wave Bars */}
                <div className="flex items-center justify-center gap-1.5 h-36">
                  {waveBars.map((height, i) => (
                    <div
                      key={i}
                      className={`w-2.5 rounded-full transition-all duration-150 ${isMuted
                        ? "bg-slate-600 h-2"
                        : "bg-gradient-to-t from-blue-500 via-teal-400 to-emerald-400"
                        }`}
                      style={{ height: `${isMuted ? 4 : height}%` }}
                    />
                  ))}
                </div>

                <div className="text-center mt-6">
                  <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-700/50 px-3 py-1 rounded-full">
                    {isMuted ? "Audio Muted by Guardian" : "Voice Frequency: 120 Hz – 3.4 kHz (Speech Optimized)"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center max-w-sm">
                <div className="w-16 h-16 rounded-3xl bg-slate-800 text-slate-500 flex items-center justify-center mx-auto mb-3">
                  <MicOff className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-white mb-1">Microphone Standby</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Audio channels only transmit during a visible, active safety session initiated with child consent.
                </p>
              </div>
            )}
          </div>

          {/* Controls Bar */}
          <div className="pt-6 border-t border-slate-700/60 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {isStreamActive ? (
                <>
                  <button
                    onClick={handleEnd}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow transition-all"
                  >
                    <Square className="w-3.5 h-3.5 fill-white" />
                    <span>End Voice Session</span>
                  </button>

                  <button
                    onClick={toggleMute}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs border transition-colors ${isMuted
                      ? "bg-amber-600 border-amber-500 text-white"
                      : "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
                      }`}
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isMuted ? "Unmute Audio" : "Mute Audio"}</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={handleStart}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow transition-all"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Live Audio Stream</span>
                </button>
              )}
            </div>

            <div className="text-xs text-slate-400 flex items-center gap-3 font-mono">
              <span className="flex items-center gap-1">
                <Wifi className="w-3.5 h-3.5 text-emerald-400" /> WebRTC Opus (48 kbps)
              </span>
              <span>&bull;</span>
              <span>No Recording</span>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Audio Telemetry & Privacy Specs */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              Microphone Telemetry
            </h3>

            <div className="space-y-3 text-xs text-slate-700">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Child:</span>
                <span className="font-bold text-slate-900">{selectedChild?.name || "Candidate"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Input Device:</span>
                <span className="font-semibold text-slate-800">{selectedChild?.deviceName || "Exam Terminal 01"} Built-in Mic</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Microphone Status:</span>
                <span className={`font-bold px-2 py-0.5 rounded ${isStreamActive ? "text-emerald-700 bg-emerald-50" : remoteMicStatus === "denied" ? "text-rose-700 bg-rose-50" : "text-slate-700 bg-slate-100"}`}>
                  {isStreamActive ? (isMuted ? "Muted" : "Active Stream (Granted)") : remoteMicStatus === "denied" ? "Denied" : remoteMicStatus === "granted" ? "Granted (Ready)" : "Standby"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Noise Suppression:</span>
                <span className="font-bold text-slate-800">Enabled (WebRTC Echo Cancellation)</span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-amber-50/70 border border-amber-200 space-y-2 text-xs text-amber-900">
            <div className="flex items-center gap-2 font-bold text-amber-950">
              <Shield className="w-4 h-4 text-amber-600" />
              <span>No Audio Download Policy</span>
            </div>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              Per strict child privacy compliance, audio streams are streamed in memory over peer-to-peer WebRTC and never written to permanent disk storage or made downloadable.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
