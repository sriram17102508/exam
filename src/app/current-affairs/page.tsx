"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { TNPSC_CURRENT_AFFAIRS, CurrentAffairsItem } from "@/data/tnpsc-current-affairs";
import {
  Calendar,
  Search,
  Bookmark,
  CheckCircle2,
  Sparkles,
  HelpCircle,
  Clock,
  Tag,
  ArrowRight,
  Filter,
  Check,
  ChevronDown,
  Layers,
  Award,
  Globe2,
  BookmarkCheck,
  AlertCircle,
} from "lucide-react";

export default function CurrentAffairsPage() {
  const [activeTab, setActiveTab] = useState<"all" | "daily" | "weekly" | "monthly">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  // Quiz state for current affair items: itemId -> userChoice
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [expandedQuizId, setExpandedQuizId] = useState<string | null>(null);

  // Load bookmarks
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("studycenter_bookmarks_ca");
      if (saved) {
        try {
          setBookmarkedIds(JSON.parse(saved));
        } catch {}
      }
    }
  }, []);

  const toggleBookmark = (id: string) => {
    let next: string[];
    if (bookmarkedIds.includes(id)) {
      next = bookmarkedIds.filter((x) => x !== id);
    } else {
      next = [...bookmarkedIds, id];
    }
    setBookmarkedIds(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("studycenter_bookmarks_ca", JSON.stringify(next));
    }
  };

  const categories = [
    "All",
    "International",
    "National",
    "Tamil Nadu",
    "Economy",
    "Science & Technology",
    "Government Schemes",
    "Awards",
    "Sports",
    "Environment",
    "Important Days",
  ];

  const filteredItems = TNPSC_CURRENT_AFFAIRS.filter((item) => {
    const matchesTab = activeTab === "all" || item.timeframe === activeTab;
    const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.tamilTitle && item.tamilTitle.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesTab && matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <MainNavbar />

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0F1E36] via-[#172E54] to-[#1E3A8A] text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold tracking-wide uppercase backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-amber-300" />
            Classified TNPSC Examination Current Affairs
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
            Daily, Weekly &amp; Monthly Current Affairs
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-blue-100/90 max-w-3xl mx-auto font-normal leading-relaxed">
            Targeted coverage of Tamil Nadu state affairs, national policies, economic indices, space breakthroughs, and welfare schemes tailored for TNPSC Group 1, 2, and 4.
          </p>

          {/* Search Box */}
          <div className="max-w-2xl mx-auto relative pt-4">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 mt-2" />
            <input
              type="text"
              placeholder="Search current affairs, schemes, awards, ports, spaceports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium shadow-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        
        {/* 2026 Worldwide Current Affairs Mock Tests Banner */}
        <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0F1E36] via-[#172E54] to-[#1E3A8A] text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-md">
          <div className="space-y-1 text-center md:text-left">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 bg-amber-400/20 px-2.5 py-0.5 rounded-full border border-amber-300/30">
              2026 Examination Drills
            </span>
            <h2 className="text-lg sm:text-xl font-black text-white">
              Take 2026 Worldwide Current Affairs Mock Tests
            </h2>
            <p className="text-xs text-blue-200">
              Practice timed 100-mark full tests &amp; 50-mark rapid speed drills covering all 2026 events.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/mock-tests?category=ca2026"
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-all shadow-sm"
            >
              100M Mega Mock Test &rarr;
            </Link>
            <Link
              href="/mock-tests/test-ca-2026-50m"
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs rounded-xl transition-all"
            >
              50M Speed Test &rarr;
            </Link>
          </div>
        </div>

        {/* Verification and Sample Notice */}
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-start gap-3 text-xs text-blue-900">
          <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <strong>2026 Worldwide &amp; National Coverage:</strong> All entries are structured around authentic 2026 international summits, UN treaties, Union Budget 2026-27, ISRO space missions, and Tamil Nadu state policy milestones.
          </div>
        </div>

        {/* Timeframe Tabs and Category Filters */}
        <div className="space-y-4">
          {/* Timeframe Tabs */}
          <div className="flex items-center justify-center gap-2">
            {[
              { key: "all", label: "All Updates" },
              { key: "daily", label: "Daily Current Affairs" },
              { key: "weekly", label: "Weekly Roundups" },
              { key: "monthly", label: "Monthly Digest" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === tab.key
                    ? "bg-[#17345C] text-white shadow-xs"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Categories Horizontal Scroll */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  selectedCategory === cat
                    ? "bg-blue-600 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span>Showing <strong>{filteredItems.length}</strong> current affairs articles</span>
          {bookmarkedIds.length > 0 && (
            <span className="text-blue-600 font-semibold">
              {bookmarkedIds.length} Bookmarked
            </span>
          )}
        </div>

        {/* Current Affairs Cards */}
        <div className="space-y-6">
          {filteredItems.map((item) => {
            const isBookmarked = bookmarkedIds.includes(item.id);
            const userChoice = quizAnswers[item.id];
            const hasQuizAnswered = userChoice !== undefined;
            const isQuizOpen = expandedQuizId === item.id;

            return (
              <article
                key={item.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:border-blue-200 transition-colors space-y-4"
              >
                {/* Meta Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {item.category}
                    </span>
                    <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {item.date}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(item.id)}
                    className={`p-2 rounded-xl transition-colors ${
                      isBookmarked
                        ? "bg-blue-50 text-blue-600"
                        : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                    }`}
                    title={isBookmarked ? "Remove Bookmark" : "Bookmark Article"}
                  >
                    {isBookmarked ? (
                      <BookmarkCheck className="w-4 h-4 fill-blue-600" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Title */}
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                    {item.title}
                  </h2>
                  {item.tamilTitle && (
                    <div className="text-xs font-bold text-slate-500 mt-1">
                      {item.tamilTitle}
                    </div>
                  )}
                </div>

                {/* Summary */}
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {item.summary}
                </p>

                {/* Key Points Bulleted */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
                  <span className="font-bold text-slate-900 block uppercase tracking-wider text-[11px]">
                    Core Facts &amp; Data Points:
                  </span>
                  <ul className="space-y-1 pl-4 list-disc text-slate-600">
                    {item.keyPoints.map((kp, kIdx) => (
                      <li key={kIdx}>{kp}</li>
                    ))}
                  </ul>
                </div>

                {/* Exam Significance Tag */}
                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>
                    <strong>Exam Linkage:</strong> {item.examSignificance}
                  </span>
                </div>

                {/* Practice Quiz Accordion */}
                {item.practiceQuestion && (
                  <div className="pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setExpandedQuizId(isQuizOpen ? null : item.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>
                        {isQuizOpen ? "Hide Concept Practice Question" : "Practice Related TNPSC Question"}
                      </span>
                    </button>

                    {isQuizOpen && (
                      <div className="mt-3 p-4 bg-blue-50/50 rounded-2xl border border-blue-200/80 space-y-3 text-xs animate-in fade-in-50 duration-150">
                        <div className="font-bold text-slate-900">
                          {item.practiceQuestion.question}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {item.practiceQuestion.options.map((opt, oIdx) => {
                            const isChosen = userChoice === oIdx;
                            const isRight = oIdx === item.practiceQuestion?.answer;

                            let optClass = "bg-white border-slate-200 text-slate-700 hover:border-slate-300";
                            if (hasQuizAnswered) {
                              if (isRight) {
                                optClass = "bg-emerald-100 border-emerald-500 text-emerald-900 font-bold";
                              } else if (isChosen && !isRight) {
                                optClass = "bg-rose-100 border-rose-500 text-rose-900 font-bold";
                              }
                            }

                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() =>
                                  setQuizAnswers((prev) => ({
                                    ...prev,
                                    [item.id]: oIdx,
                                  }))
                                }
                                className={`p-2.5 rounded-xl border text-left transition-colors flex items-center gap-2 ${optClass}`}
                              >
                                <span className="w-4 h-4 rounded-full border flex items-center justify-center font-bold text-[10px] shrink-0">
                                  {String.fromCharCode(65 + oIdx)}
                                </span>
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {hasQuizAnswered && (
                          <div className="p-3 bg-white rounded-xl border border-blue-200 text-slate-700">
                            <strong>Explanation:</strong> {item.practiceQuestion.explanation}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </main>

      <MainFooter />
    </div>
  );
}
