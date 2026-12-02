"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { useStore } from "@/lib/store";
import { TestAttemptResult } from "@/types";
import {
  User,
  Mail,
  Calendar,
  Smartphone,
  ShieldCheck,
  Award,
  BookOpen,
  LogOut,
  Video,
  Mic,
  MapPin,
  Clock,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Shield,
  Layers,
} from "lucide-react";

export default function AccountProfilePage() {
  const router = useRouter();
  const { currentUser, logout, devices, activeSession, devicePermissions, deviceSessionId, revokeSensorPermission } = useStore();
  const [recentAttempts, setRecentAttempts] = useState<TestAttemptResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUserData() {
      try {
        const res = await fetch("/api/mock-tests");
        if (res.ok) {
          const data = await res.json();
          setRecentAttempts(data.recentAttempts || []);
        }
      } catch (err) {
        console.error("Failed to load user attempts:", err);
      } finally {
        setLoading(false);
      }
    }
    loadUserData();
  }, []);

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  const studentProfile = {
    name: currentUser?.name || "Karthik Raja",
    email: currentUser?.email || "student@studycenter.org",
    gradeOrExam: "TNPSC Group 1 & Combined Civil Services 2026",
    center: "Chennai Central Examination Academy",
    joinedDate: "January 14, 2026",
    lastLogin: new Date().toLocaleString(),
    avatarUrl:
      currentUser?.avatarUrl ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <MainNavbar />

      {/* Hero Banner */}
      <section className="bg-gradient-to-b from-blue-900 via-indigo-950 to-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-blue-950">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center gap-6">
          <img
            src={studentProfile.avatarUrl}
            alt={studentProfile.name}
            className="w-24 h-24 rounded-full object-cover border-4 border-blue-400 shadow-xl"
          />
          <div className="text-center sm:text-left flex-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300 bg-blue-800/80 px-3 py-1 rounded-full border border-blue-700">
              Verified Candidate Profile
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
              {studentProfile.name}
            </h1>
            <p className="text-xs sm:text-sm text-blue-200 mt-1">{studentProfile.email}</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 mt-3 text-xs text-blue-200">
              <span>Target: <strong>{studentProfile.gradeOrExam}</strong></span>
              <span>•</span>
              <span>Center: {studentProfile.center}</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 bg-rose-600/90 hover:bg-rose-600 text-white font-bold text-xs rounded-xl transition shadow"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </section>

      {/* Main Account Details */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Quick Highlights Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="text-xs font-bold text-slate-500 uppercase mb-1">
              Registered Devices
            </div>
            <div className="text-2xl font-black text-slate-900">
              {devices.length || 1}
            </div>
            <div className="text-[11px] text-emerald-600 font-medium mt-1">Authorized Browser & Tablet</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="text-xs font-bold text-slate-500 uppercase mb-1">
              Mock Tests Completed
            </div>
            <div className="text-2xl font-black text-blue-600">
              {recentAttempts.length}
            </div>
            <div className="text-[11px] text-slate-400 font-medium mt-1">100-mark full evaluations</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="text-xs font-bold text-slate-500 uppercase mb-1">
              Average Performance
            </div>
            <div className="text-2xl font-black text-emerald-600">
              {recentAttempts.length > 0
                ? (
                    recentAttempts.reduce((a, c) => a + c.percentage, 0) /
                    recentAttempts.length
                  ).toFixed(1)
                : 78.5}%
            </div>
            <div className="text-[11px] text-emerald-600 font-medium mt-1">Exam Readiness Index</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="text-xs font-bold text-slate-500 uppercase mb-1">
              Enrolled Since
            </div>
            <div className="text-sm font-bold text-slate-800 mt-2">
              {studentProfile.joinedDate}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">Last Login: Today</div>
          </div>
        </div>

        {/* 2-Column Section: Privacy & Permissions Status vs Exam Records */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Privacy, Disclaimer & Sensor Status */}
          <div className="lg:col-span-5 space-y-6">
            {/* Sensor Permissions Status Card */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-slate-900 text-sm">
                    Transparent Sensor Permissions
                  </h3>
                </div>
                <Link
                  href="/consent"
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  Manage
                </Link>
              </div>

              <div className="space-y-3 text-xs">
                {[
                  { key: "camera" as const, label: "Camera Access", desc: "Authorized live sessions only", icon: <Video className="w-4 h-4 text-blue-600" />, state: devicePermissions.camera },
                  { key: "microphone" as const, label: "Microphone Access", desc: "Authorized audio sessions only", icon: <Mic className="w-4 h-4 text-indigo-600" />, state: devicePermissions.microphone },
                  { key: "location" as const, label: "Location Access", desc: "Active GPS zone verification", icon: <MapPin className="w-4 h-4 text-emerald-600" />, state: devicePermissions.location },
                  { key: "recording" as const, label: "Session Recording", desc: "Disclosed clips only", icon: <ShieldCheck className="w-4 h-4 text-purple-600" />, state: devicePermissions.recording },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2.5">
                      {item.icon}
                      <div>
                        <div className="font-bold text-slate-800">{item.label}</div>
                        <div className="text-[10px] text-slate-400">{item.desc}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                          item.state === "granted"
                            ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                            : item.state === "denied" || item.state === "revoked"
                              ? "text-rose-700 bg-rose-50 border-rose-200"
                              : "text-slate-600 bg-white border-slate-200"
                        }`}
                      >
                        {item.state}
                      </span>
                      {item.state === "granted" && (
                        <button
                          type="button"
                          onClick={() => void revokeSensorPermission(item.key)}
                          className="text-[10px] font-bold text-rose-600 hover:underline"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed flex items-center justify-between">
                <span>Device Session: <code className="font-mono">{deviceSessionId || "browser-session"}</code></span>
                <Link href="/consent" className="font-bold text-blue-600 hover:underline">
                  Edit All &rarr;
                </Link>
              </div>
            </div>

            {/* Quick Link to Join Session with Meeting ID */}
            <div className="bg-gradient-to-br from-indigo-900 to-blue-900 text-white rounded-3xl p-6 shadow-md">
              <h3 className="font-bold text-base mb-1">Join Live Check-in Session</h3>
              <p className="text-xs text-blue-100 mb-4 leading-relaxed">
                Have a guardian meeting or check-in ID? Enter your session ID to connect your verified video, audio, and location telemetry.
              </p>
              <Link
                href="/session/join"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-white text-blue-950 font-bold text-xs rounded-xl hover:bg-blue-50 transition"
              >
                Open Join Session Portal <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Column: Examination History & Records */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Your Mock Test History & Records
                </h3>
                <p className="text-xs text-slate-500">
                  Review past examination submissions, accuracy scores, and answer keys.
                </p>
              </div>
              <Link
                href="/mock-tests"
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                Take New Test &rarr;
              </Link>
            </div>

            {recentAttempts.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                <Award className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p>No mock test attempts recorded yet.</p>
                <Link
                  href="/mock-tests"
                  className="mt-3 inline-block px-4 py-2 bg-blue-600 text-white rounded-xl font-bold text-xs"
                >
                  Start Your First 100-Mark Mock Test
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentAttempts.map((attempt) => (
                  <div
                    key={attempt.id}
                    className="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-slate-900">
                        {attempt.testTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                        <span>Score: {attempt.marksObtained.toFixed(2)}/100</span>
                        <span>•</span>
                        <span>Accuracy: {attempt.percentage.toFixed(1)}%</span>
                        <span>•</span>
                        <span>{new Date(attempt.completedAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <Link
                      href={`/mock-tests/${attempt.testId}`}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-blue-600 font-bold text-xs hover:bg-blue-50 transition shadow-xs"
                    >
                      Review Key
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <MainFooter />
    </div>
  );
}
