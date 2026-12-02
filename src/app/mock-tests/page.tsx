"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import {
  TNPSC_MOCK_TESTS,
  TNPSC_SUBJECT_CATEGORIES,
  MockTestItem,
  MockTestCategory,
} from "@/data/tnpsc-tests";
import {
  FileCheck2,
  Clock,
  Award,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Layers,
  ArrowRight,
  Sparkles,
  BarChart3,
  Calendar,
  RotateCcw,
  Percent,
  Search,
  Filter,
  BookOpen,
  Scale,
  Globe,
  TrendingUp,
  Atom,
  Calculator,
  ScrollText,
  Building2,
  Languages,
  Zap,
  Globe2,
} from "lucide-react";

function MockTestsContent() {
  const searchParams = useSearchParams();
  const initialCategory = (searchParams.get("category") as MockTestCategory) || "all";
  const initialSubject = searchParams.get("subject") || "all";
  const initialMarks = searchParams.get("marks") || "all";
  const initialExam = searchParams.get("exam") || "";

  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject);
  const [selectedMarks, setSelectedMarks] = useState<string>(initialMarks);
  const [selectedExam, setSelectedExam] = useState<string>(initialExam);
  const [search, setSearch] = useState("");
  const [recentAttempts, setRecentAttempts] = useState<any[]>([]);

  // Load recent attempts from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("studycenter_mock_results");
      if (saved) {
        try {
          setRecentAttempts(JSON.parse(saved));
        } catch { }
      }
    }
  }, []);

  // Sync category or exam if passed in query param
  useEffect(() => {
    if (searchParams.get("category")) {
      setActiveCategory(searchParams.get("category") as string);
    }
    const exam = searchParams.get("exam") || "";
    setSelectedExam(exam);
  }, [searchParams]);

  // Filter tests based on active Category, Subject, Marks, Exam, and Search text
  const filteredTests = TNPSC_MOCK_TESTS.filter((test) => {
    // 0. Exam Target Filter
    const cleanExam = selectedExam.replace(/-/g, " ").toLowerCase();
    const matchesExam =
      !selectedExam ||
      test.examTarget.toLowerCase().includes(cleanExam) ||
      test.slug.toLowerCase().includes(selectedExam.toLowerCase()) ||
      (selectedExam === "group-2a" && test.examTarget.toLowerCase().includes("group 2")) ||
      test.examTarget.toLowerCase().includes("all tnpsc");

    // 1. Category Tab Filter
    const matchesCategory =
      activeCategory === "all" || test.category === activeCategory;

    // 2. Subject Filter (especially when under "subject" category)
    const matchesSubject =
      selectedSubject === "all" ||
      (test.subjectKey && test.subjectKey.toLowerCase() === selectedSubject.toLowerCase()) ||
      test.title.toLowerCase().includes(selectedSubject.toLowerCase());

    // 3. Marks Filter (50 Marks, 100 Marks, etc.)
    const matchesMarks =
      selectedMarks === "all" ||
      (selectedMarks === "100" && test.totalMarks === 100) ||
      (selectedMarks === "50" && test.totalMarks === 50) ||
      (selectedMarks === "20" && test.totalMarks === 20);

    // 4. Search Query Filter
    const cleanSearch = search.trim().toLowerCase();
    const matchesSearch =
      !cleanSearch ||
      test.title.toLowerCase().includes(cleanSearch) ||
      test.examTarget.toLowerCase().includes(cleanSearch) ||
      (test.tamilTitle && test.tamilTitle.toLowerCase().includes(cleanSearch)) ||
      (test.badge && test.badge.toLowerCase().includes(cleanSearch));

    return matchesExam && matchesCategory && matchesSubject && matchesMarks && matchesSearch;
  });

  // Category Tab Definitions matching User's 4 explicit requirements + Essentials
  const categoryTabs = [
    { key: "all", label: "All Tests" },
    { key: "groups", label: "Group 1, 2, 3, 4 (100M)" },
    { key: "short", label: "Short Tests (50 Marks)" },
    { key: "subject", label: "Subject-wise (50Q & 100Q)" },
    { key: "ca2026", label: "Current Affairs 2026 (Worldwide)" },
    { key: "daily", label: "Daily MCQ" },
    { key: "pyq", label: "Previous Years" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <MainNavbar />

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0F1E36] via-[#172E54] to-[#1E3A8A] text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold tracking-wide uppercase backdrop-blur-sm">
            <Award className="w-4 h-4 text-amber-300" />
            Comprehensive Simulated Examination Center
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
            Mock Tests &amp; Practice Examinations
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-blue-100/90 max-w-3xl mx-auto font-normal leading-relaxed">
            Practice with full 100-mark examinations (Group 1, 2, 3, 4), rapid 50-mark short drills, 10 subject-specific tests (50Q &amp; 100Q), and 2026 worldwide current affairs.
          </p>

          {/* Quick Rules Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 text-xs font-semibold text-blue-200">
            <span className="bg-white/10 px-3 py-1 rounded-full border border-white/20">
              1. Group 1, 2, 3, 4 (100 Marks)
            </span>
            <span className="bg-white/10 px-3 py-1 rounded-full border border-white/20">
              2. Short Tests (50 Marks)
            </span>
            <span className="bg-white/10 px-3 py-1 rounded-full border border-white/20">
              3. 10 Subjects (50Q &amp; 100Q)
            </span>
            <span className="bg-white/10 px-3 py-1 rounded-full border border-white/20">
              4. 2026 Worldwide Current Affairs
            </span>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Recent Attempts Widget */}
        {recentAttempts.length > 0 && (
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>Your Recent Test Performance</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  if (confirm("Clear your test history?")) {
                    localStorage.removeItem("studycenter_mock_results");
                    setRecentAttempts([]);
                  }
                }}
                className="text-xs text-rose-600 hover:underline font-semibold"
              >
                Clear History
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {recentAttempts.slice(0, 3).map((att, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                  <div className="font-bold text-slate-900 truncate mb-1">{att.testTitle}</div>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Score: <strong className="text-blue-700">{att.score}/{att.totalQuestions}</strong></span>
                    <span className="text-emerald-700 font-bold">{att.percentage}% Accuracy</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Primary Filter Bar matching User Screenshot styling */}
        <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            
            {/* Main Category Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
              {categoryTabs.map((tab) => {
                const isActive = activeCategory === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setActiveCategory(tab.key);
                      if (tab.key !== "subject") {
                        setSelectedSubject("all");
                      }
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                      isActive
                        ? "bg-[#17345C] text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Search Input Box matching Screenshot */}
            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search tests..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:bg-white transition-all font-medium"
              />
            </div>
          </div>

          {/* Requirement 3: Secondary Subject-Wise Filter Bar (10 Subjects) */}
          {(activeCategory === "subject" || activeCategory === "all") && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-700 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                  <span>Choose from 10 Subjects (Each has 50 Questions &amp; 100 Questions Tests):</span>
                </span>
                {selectedSubject !== "all" && (
                  <button
                    type="button"
                    onClick={() => setSelectedSubject("all")}
                    className="text-[11px] text-blue-600 font-bold hover:underline"
                  >
                    Clear Subject Filter &times;
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                <button
                  type="button"
                  onClick={() => setSelectedSubject("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                    selectedSubject === "all"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  All 10 Subjects
                </button>
                {TNPSC_SUBJECT_CATEGORIES.map((sub) => {
                  const isSelected = selectedSubject === sub.key;
                  return (
                    <button
                      key={sub.key}
                      type="button"
                      onClick={() => {
                        setSelectedSubject(sub.key);
                        setActiveCategory("subject");
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      <span>{sub.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Marks Filter Row (50M vs 100M) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-500">Filter Marks:</span>
              {[
                { key: "all", label: "All Marks" },
                { key: "100", label: "100 Marks (100Q)" },
                { key: "50", label: "50 Marks (50Q)" },
                { key: "20", label: "20 Marks (20Q)" },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setSelectedMarks(m.key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    selectedMarks === m.key
                      ? "bg-blue-100 text-blue-900 border border-blue-300 font-bold"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="text-slate-500 font-medium">
              Showing <strong>{filteredTests.length}</strong> practice tests
            </div>
          </div>
        </div>

        {/* Active Exam Filter Banner */}
        {selectedExam && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-3xl p-5 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs font-bold text-sm">
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white">
                    Exam Filter Active
                  </span>
                  <span className="text-xs text-slate-500 font-medium">Targeted Selection</span>
                </div>
                <h4 className="text-base font-black text-blue-950 mt-0.5">
                  Showing Mock Tests for {selectedExam.replace(/-/g, " ").toUpperCase()}
                </h4>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedExam("");
                setActiveCategory("all");
              }}
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-blue-700 font-bold text-xs border border-blue-200 shadow-2xs transition-all hover:border-blue-400 self-start sm:self-auto"
            >
              <span>Show All Exams</span>
              <span className="ml-1 text-slate-400">&times;</span>
            </button>
          </div>
        )}

        {/* Tests Grid matching User Screenshot cards */}
        {filteredTests.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTests.map((test) => (
              <div
                key={test.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:border-blue-300"
              >
                <div>
                  {/* Top Badge & Time Row matching screenshot */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {test.badge}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500">
                      {test.totalQuestions} Q &bull; {test.durationMinutes} Mins
                    </span>
                  </div>

                  {/* Test Title in Bold Navy */}
                  <h3 className="text-lg font-black text-[#17345C] group-hover:text-blue-600 transition-colors mb-1 leading-snug">
                    {test.title}
                  </h3>
                  {test.tamilTitle && (
                    <div className="text-xs font-bold text-slate-400 mb-3 font-tamil">
                      {test.tamilTitle}
                    </div>
                  )}

                  {/* Target, Max Marks & Pattern info box matching screenshot */}
                  <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 space-y-1 mb-6">
                    <div>
                      <strong className="text-slate-700">Target:</strong> {test.examTarget}
                    </div>
                    <div>
                      <strong className="text-slate-700">Max Marks:</strong> {test.totalMarks} Marks
                    </div>
                    <div>
                      <strong className="text-slate-700">Pattern:</strong> 4 Options, Negative Marking: None
                    </div>
                  </div>
                </div>

                {/* Bottom Row matching screenshot: Free Access on Left, Start Test button on Right */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Free Access</span>
                  </span>
                  <Link
                    href={`/mock-tests/${test.id}`}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all hover:scale-105"
                  >
                    Start Test &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
            <FileCheck2 className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="font-extrabold text-base text-slate-800 mb-1">
              No Tests Found Matching Your Selection
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              Try resetting the subject or category filter to view all available mock tests.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setSelectedSubject("all");
                setSelectedMarks("all");
                setSearch("");
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </main>

      <MainFooter />
    </div>
  );
}

export default function MockTestsIndexPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-xs">
          Loading TNPSC Mock Tests...
        </div>
      }
    >
      <MockTestsContent />
    </Suspense>
  );
}
