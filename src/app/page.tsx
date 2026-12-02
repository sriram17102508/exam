"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { SralyaMonitoringNotification } from "@/components/sralya/SralyaMonitoringNotification";
import { useStore } from "@/lib/store";
import { TNPSC_EXAM_CATEGORIES } from "@/data/tnpsc-exams";
import { TNPSC_SUBJECTS } from "@/data/tnpsc-subjects";
import { TNPSC_MOCK_TESTS } from "@/data/tnpsc-tests";
import { TNPSC_CURRENT_AFFAIRS } from "@/data/tnpsc-current-affairs";
import { TNPSC_STUDY_MATERIALS } from "@/data/tnpsc-materials";
import { TNPSC_GK_QUESTIONS } from "@/data/tnpsc-gk";
import {
  GraduationCap,
  BookOpen,
  FileCheck2,
  Newspaper,
  Compass,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  Award,
  TrendingUp,
  Shield,
  Layers,
  ChevronRight,
  Brain,
  HelpCircle,
  BarChart2,
  Atom,
  Hourglass,
  Scale,
  Globe,
  Calculator,
  Languages,
  Landmark,
  Download,
  BookMarked,
  RotateCcw,
  Percent,
  Video,
  Mic,
  MapPin,
} from "lucide-react";

const SUBJECT_ICONS: Record<string, React.ReactNode> = {
  Languages: <Languages className="w-5 h-5 text-rose-600" />,
  BookOpen: <BookOpen className="w-5 h-5 text-blue-600" />,
  Landmark: <Landmark className="w-5 h-5 text-indigo-600" />,
  Clock: <Clock className="w-5 h-5 text-amber-600" />,
  Award: <Award className="w-5 h-5 text-purple-600" />,
  Calculator: <Calculator className="w-5 h-5 text-emerald-600" />,
  Compass: <Compass className="w-5 h-5 text-teal-600" />,
  TrendingUp: <TrendingUp className="w-5 h-5 text-cyan-600" />,
  Atom: <Atom className="w-5 h-5 text-rose-500" />,
  BookMarked: <BookMarked className="w-5 h-5 text-blue-700" />,
};

export default function HomePage() {
  const {
    isAuthenticated,
    isAdminAuthorized,
    currentUser,
    cameraActive,
    micActive,
    liveLocation,
    activeSession,
    devicePermissions,
    revokeSensorPermission,
  } = useStore();

  const [completedTopicsCount, setCompletedTopicsCount] = useState(0);
  const [testAttemptsCount, setTestAttemptsCount] = useState(0);
  const [latestScore, setLatestScore] = useState<number | null>(null);

  // Load progress from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      let totalCompleted = 0;
      TNPSC_SUBJECTS.forEach((sub) => {
        try {
          const saved = localStorage.getItem(`studycenter_completed_${sub.slug}`);
          if (saved) {
            const arr = JSON.parse(saved);
            if (Array.isArray(arr)) totalCompleted += arr.length;
          }
        } catch {}
      });
      setCompletedTopicsCount(totalCompleted);

      try {
        const tests = JSON.parse(localStorage.getItem("studycenter_mock_results") || "[]");
        if (Array.isArray(tests) && tests.length > 0) {
          setTestAttemptsCount(tests.length);
          setLatestScore(tests[0].score);
        }
      } catch {}
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-800 selection:bg-blue-100 selection:text-blue-900 font-sans">
      <MainNavbar />

      {isAuthenticated && !isAdminAuthorized && currentUser.role === "user" && (
        <div className="bg-[#0F1E36] text-white border-b border-blue-900/80 px-4 py-2.5 text-xs">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-blue-200">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Signed in as {currentUser.name}
              </span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${devicePermissions.camera === "granted" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-slate-800 text-slate-300 border border-slate-700"}`}>
                <Video className="w-3 h-3" />
                Camera: {cameraActive && devicePermissions.camera === "granted" ? "Active" : devicePermissions.camera}
              </span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${devicePermissions.microphone === "granted" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-slate-800 text-slate-300 border border-slate-700"}`}>
                <Mic className="w-3 h-3" />
                Mic: {micActive && devicePermissions.microphone === "granted" ? "Active" : devicePermissions.microphone}
              </span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${devicePermissions.location === "granted" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-slate-800 text-slate-300 border border-slate-700"}`}>
                <MapPin className="w-3 h-3" />
                Location: {devicePermissions.location === "granted" && liveLocation ? liveLocation.shortAddress || "Live GPS" : devicePermissions.location}
              </span>
              {activeSession?.isRecording && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-600/80 text-white animate-pulse">
                  RECORDING ACTIVE
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {devicePermissions.camera === "granted" && (
                <button
                  type="button"
                  onClick={() => void revokeSensorPermission("camera")}
                  className="px-2.5 py-1 rounded-lg bg-rose-900/70 hover:bg-rose-800 text-rose-200 font-bold text-[11px]"
                >
                  Revoke Cam
                </button>
              )}
              <Link
                href="/consent"
                className="font-melody px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] transition-colors"
              >
                Manage Permissions &rarr;
              </Link>
              <Link
                href="/account"
                className="font-melody px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] border border-slate-700"
              >
                My Account
              </Link>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 space-y-16 pb-16">
        <SralyaMonitoringNotification />
        
        {/* ========================================================================= */}
        {/* SECTION 1: HERO SECTION                                                   */}
        {/* ========================================================================= */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#0F1E36] via-[#172E54] to-[#1E3A8A] text-white pt-20 pb-28">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3B82F6_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center max-w-4xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-blue-200 text-xs font-bold uppercase tracking-wider backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>TNPSC Group 1, Group 2, Group 2A &amp; Group 4 Preparation Suite</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15]">
              Prepare Smarter. Practice Better. Achieve More.
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-blue-100 font-medium max-w-2xl mx-auto leading-relaxed">
              Build your knowledge, strengthen your concepts and prepare for TNPSC civil services with structured learning, bilingual question banks, and authentic mock tests.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/mock-tests"
                className="font-melody w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-[#2563EB] hover:bg-blue-600 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-blue-600/30 transition-all hover:scale-105"
              >
                <span>Start Practice Tests</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/categories"
                className="font-melody w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-extrabold text-sm sm:text-base backdrop-blur-xs transition-all"
              >
                <GraduationCap className="w-5 h-5 text-blue-300" />
                <span>Explore Exam Categories</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 2: FRONTEND DASHBOARD METRICS BAR                                 */}
        {/* ========================================================================= */}
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 -mt-14 relative z-20">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-5 gap-6 text-center">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Target Exams</span>
              <div className="text-2xl sm:text-3xl font-black text-blue-900">{TNPSC_EXAM_CATEGORIES.length} Categories</div>
              <p className="text-[11px] text-slate-500 font-medium">Group 1, 2, 2A, 4</p>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Subjects Covered</span>
              <div className="text-2xl sm:text-3xl font-black text-indigo-900">{TNPSC_SUBJECTS.length} Subjects</div>
              <p className="text-[11px] text-slate-500 font-medium">Unit 8, Unit 9, Polity, Tamil</p>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Mock Tests</span>
              <div className="text-2xl sm:text-3xl font-black text-emerald-900">{TNPSC_MOCK_TESTS.length} Full Tests</div>
              <p className="text-[11px] text-slate-500 font-medium">100M Simulated Exams</p>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Study Materials</span>
              <div className="text-2xl sm:text-3xl font-black text-purple-900">{TNPSC_STUDY_MATERIALS.length} Study Resources</div>
              <p className="text-[11px] text-slate-500 font-medium">Verified PDF &amp; Notes</p>
            </div>

            <div className="col-span-2 lg:col-span-1 p-3 rounded-2xl bg-blue-50 border border-blue-200 text-left space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block">Your Local Progress</span>
              <div className="text-sm font-black text-slate-900">
                {completedTopicsCount} Topics Read &bull; {testAttemptsCount} Tests Done
              </div>
              <div className="w-full bg-blue-200 h-1.5 rounded-full overflow-hidden mt-2">
                <div
                  className="bg-blue-600 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (completedTopicsCount / 10) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 3: EXAM CATEGORIES                                                */}
        {/* ========================================================================= */}
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              1. Exam Categories
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#0F1E36]">
              Choose Your Target TNPSC Examination
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Complete working syllabus, marking schemes, subject curriculum, and previous year papers for all state recruitment cadres.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TNPSC_EXAM_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:border-blue-400"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {cat.badge}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-slate-400">
                      {cat.examPattern[0]?.totalMarks}M
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-[#17345C] group-hover:text-blue-600 transition-colors mb-0.5">
                    {cat.title}
                  </h3>
                  <div className="text-xs font-bold text-slate-400 mb-3">
                    {cat.tamilTitle}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-3">
                    {cat.description}
                  </p>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-[11px] text-slate-600 space-y-1 mb-4">
                    <div><strong>Pattern:</strong> {cat.examPattern[0]?.totalQuestions} Questions &bull; {cat.examPattern[0]?.duration}</div>
                    <div><strong>Subjects:</strong> {cat.subjectSlugs.length} Domains</div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    href={`/categories/${cat.slug}?tab=syllabus`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    <span>View Syllabus</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <Link
                    href={`/mock-tests?exam=${cat.slug}`}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors"
                  >
                    Tests
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 4: 10 SUBJECT-WISE MATERIALS                                      */}
        {/* ========================================================================= */}
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              2. Subject-Wise Learning Materials
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#0F1E36]">
              Master All 10 Essential Curriculum Subjects
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Comprehensive revision chapters, high-yield notes, and textbook analysis for general studies, language papers, and aptitude.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {TNPSC_SUBJECTS.map((sub) => (
              <Link
                key={sub.id}
                href={`/subjects/${sub.slug}`}
                className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs hover:shadow-lg transition-all hover:border-blue-400 flex flex-col justify-between group"
              >
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    {SUBJECT_ICONS[sub.iconName] || <BookOpen className="w-5 h-5 text-blue-600" />}
                  </div>

                  <h3 className="font-black text-sm text-[#17345C] group-hover:text-blue-600 transition-colors leading-snug mb-1">
                    {sub.name}
                  </h3>
                  <div className="text-[11px] font-bold text-slate-400 mb-2 truncate">
                    {sub.tamilName}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-blue-600">
                  <span>{sub.chapters.reduce((acc, ch) => acc + ch.topics.length, 0)} Topics</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 5: MOCK TEST HALL & HIGHLIGHTS                                    */}
        {/* ========================================================================= */}
        <section className="bg-slate-900 text-white py-16 px-4 sm:px-6 lg:px-8 rounded-3xl container mx-auto">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-blue-400 bg-blue-950 px-3 py-1 rounded-full border border-blue-800">
                  3. 100 Marks Mock Tests
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-white mt-2">
                  Interactive Examination Hall
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Full 100 questions model papers with countdown timer, negative marking, question palette, and detailed solution reviews.
                </p>
              </div>

              <Link
                href="/mock-tests"
                className="font-melody px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs self-start md:self-auto transition-colors"
              >
                View All Mock Tests &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TNPSC_MOCK_TESTS.slice(0, 3).map((test) => (
                <div
                  key={test.id}
                  className="bg-slate-800/90 rounded-3xl p-6 border border-slate-700 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-900/60 text-blue-300 border border-blue-700">
                        {test.badge}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-400">
                        {test.durationMinutes} Mins &bull; {test.totalQuestions} Q
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-white mb-1">
                      {test.title}
                    </h3>
                    <div className="text-xs font-semibold text-slate-400 mb-4">
                      {test.tamilTitle}
                    </div>

                    <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800 text-xs text-slate-300 mb-6 space-y-1">
                      <div>Target: <strong>{test.examTarget}</strong></div>
                      <div>Total Score: <strong>{test.totalMarks} Marks</strong></div>
                    </div>
                  </div>

                  <Link
                    href={`/mock-tests/${test.id}`}
                    className="font-melody w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs text-center transition-colors block"
                  >
                    Start Test Now &rarr;
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 6: CURRENT AFFAIRS & GK HIGHLIGHTS                                */}
        {/* ========================================================================= */}
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Left: Latest Current Affairs */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    5. Classified Current Affairs
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-1">
                    Tamil Nadu &amp; National Highlights
                  </h3>
                </div>
                <Link
                  href="/current-affairs"
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  View All &rarr;
                </Link>
              </div>

              <div className="space-y-4">
                {TNPSC_CURRENT_AFFAIRS.slice(0, 3).map((ca) => (
                  <div key={ca.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                        {ca.category}
                      </span>
                      <span className="text-slate-400 font-mono">{ca.date}</span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 leading-snug">
                      {ca.title}
                    </h4>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {ca.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Bilingual GK Practice */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                      4. GK Question Bank
                    </span>
                    <h3 className="text-xl font-black text-slate-900 mt-1">
                      Bilingual Question of the Day
                    </h3>
                  </div>
                  <Link
                    href="/general-knowledge"
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    {TNPSC_GK_QUESTIONS.length} Bilingual Questions &rarr;
                  </Link>
                </div>

                <div className="p-5 bg-blue-50/70 rounded-2xl border border-blue-200 space-y-3">
                  <span className="px-2.5 py-0.5 rounded bg-blue-200 text-blue-800 text-[10px] font-bold uppercase">
                    Polity &amp; Constitution
                  </span>
                  <div className="font-black text-sm text-slate-900">
                    Which Constitutional Amendment Act added the terms 'Socialist', 'Secular', and 'Integrity' to the Preamble of the Indian Constitution?
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    இந்திய அரசியலமைப்பின் முகவுரையில் 'சமதர்மம்', 'மதச்சார்பற்ற', 'ஒருமைப்பாடு' ஆகிய சொற்கள் எந்த அரசியலமைப்புத் திருத்தச் சட்டத்தின் மூலம் சேர்க்கப்பட்டன?
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                    <div className="p-2.5 bg-white rounded-xl border border-blue-200 font-bold text-blue-900">
                      A. 42nd Amendment, 1976
                    </div>
                    <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-slate-600">
                      B. 44th Amendment, 1978
                    </div>
                  </div>
                </div>
              </div>

              <Link
                href="/general-knowledge"
                className="font-melody w-full py-3 rounded-2xl bg-[#17345C] hover:bg-[#1f4375] text-white font-bold text-xs text-center transition-colors block"
              >
                Practice All Bilingual GK Questions &rarr;
              </Link>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 7: STUDY MATERIALS & PDF REPOSITORY                               */}
        {/* ========================================================================= */}
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-[#17345C] rounded-3xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-300 bg-white/10 px-3 py-1 rounded-full border border-white/20">
                6. Study Materials &amp; PDF Library
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white">
                Download Official Notes &amp; Answer Keys
              </h2>
              <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                Complete access to TNPSC previous year papers with verified official keys, subject formula handbooks, and Unit 8 Keezhadi archaeological summaries.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/study-resources"
                className="font-melody px-6 py-3.5 rounded-2xl bg-white text-blue-900 font-extrabold text-xs sm:text-sm shadow-md hover:bg-blue-50 transition-colors text-center"
              >
                Browse Study Repository &rarr;
              </Link>
              <Link
                href="/categories/group-4"
                className="font-melody px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs sm:text-sm shadow-md transition-colors text-center"
              >
                Group 4 &amp; VAO Portal
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MainFooter />
    </div>
  );
}
