"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { TNPSC_SUBJECTS, TNPSCSubject, Chapter, Topic } from "@/data/tnpsc-subjects";
import { TNPSC_STUDY_MATERIALS } from "@/data/tnpsc-materials";
import {
  BookOpen,
  ArrowLeft,
  CheckCircle2,
  Circle,
  FileText,
  Download,
  BookMarked,
  Sparkles,
  ChevronRight,
  Clock,
  Layers,
  Award,
  ArrowRight,
  Printer,
  Share2,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function SubjectDetailPage() {
  const params = useParams();
  const rawSlug = (params?.slug as string) || "";

  // Normalize slug to match our data
  const subject: TNPSCSubject | undefined =
    TNPSC_SUBJECTS.find((s) => s.slug === rawSlug || s.id === rawSlug) ||
    TNPSC_SUBJECTS[0];

  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [activeTopic, setActiveTopic] = useState<Topic>(
    subject?.chapters[0]?.topics[0] || {
      id: "top-default",
      title: "Introduction",
      readTime: "10 mins",
      summary: "Overview of key concepts.",
      keyPoints: ["Read carefully", "Review previous questions"],
      detailedContent: "Detailed syllabus study notes.",
    }
  );

  const [completedTopicIds, setCompletedTopicIds] = useState<string[]>([]);
  const [copiedLink, setCopiedLink] = useState(false);
  const [topicSearch, setTopicSearch] = useState("");

  // Flatten all topics across chapters for sequential indexing
  const allTopics = subject.chapters.flatMap((ch, chIdx) =>
    ch.topics.map((t) => ({ ...t, chapterIndex: chIdx, chapterTitle: ch.title }))
  );
  const currentGlobalIndex = allTopics.findIndex((t) => t.id === activeTopic.id);

  // Default to expanding all chapters so all 42 topics are immediately visible
  const [expandedChapters, setExpandedChapters] = useState<number[]>(
    subject.chapters.map((_, i) => i)
  );

  const toggleChapter = (index: number) => {
    setExpandedChapters((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const toggleAllChapters = () => {
    if (expandedChapters.length === subject.chapters.length) {
      setExpandedChapters([]);
    } else {
      setExpandedChapters(subject.chapters.map((_, i) => i));
    }
  };

  // Sync state when subject changes
  useEffect(() => {
    if (subject?.chapters[0]?.topics[0]) {
      setActiveTopic(subject.chapters[0].topics[0]);
      setActiveChapterIndex(0);
      setExpandedChapters(subject.chapters.map((_, i) => i));
    }
  }, [subject]);

  // Load progress from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(`studycenter_completed_${subject.slug}`);
      if (saved) {
        try {
          setCompletedTopicIds(JSON.parse(saved));
        } catch {}
      }
    }
  }, [subject.slug]);

  const toggleTopicCompletion = (topicId: string) => {
    let next: string[];
    if (completedTopicIds.includes(topicId)) {
      next = completedTopicIds.filter((id) => id !== topicId);
    } else {
      next = [...completedTopicIds, topicId];
    }
    setCompletedTopicIds(next);
    if (typeof window !== "undefined") {
      localStorage.setItem(`studycenter_completed_${subject.slug}`, JSON.stringify(next));
    }
  };

  // Matching materials
  const relatedMaterials = TNPSC_STUDY_MATERIALS.filter(
    (m) => m.subjectSlug === subject.slug || m.category === "All Exams"
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <MainNavbar />

      {/* Top Header */}
      <section className="bg-gradient-to-b from-[#0F1E36] via-[#172E54] to-[#1E3A8A] text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-200">
            <Link href="/" className="hover:underline">Home</Link>
            <span>&bull;</span>
            <Link href="/subjects" className="hover:underline">Subjects</Link>
            <span>&bull;</span>
            <span className="text-white font-bold">{subject.name}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-2">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 text-xs font-bold uppercase tracking-wider mb-2 border border-blue-400/30">
                <Award className="w-3.5 h-3.5 text-amber-300" />
                <span>{subject.badge}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight">
                {subject.name}
              </h1>
              <p className="text-sm font-semibold text-blue-200 mt-1">
                {subject.tamilName}
              </p>
              <p className="text-xs sm:text-sm text-blue-100/90 max-w-2xl mt-3 leading-relaxed">
                {subject.description}
              </p>
            </div>

            <div className="flex flex-wrap md:flex-col gap-3 shrink-0">
              <Link
                href={`/mock-tests?subject=${subject.slug}`}
                className="font-melody px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xs sm:text-sm shadow-md text-center"
              >
                Practice Subject Mock Tests &rarr;
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save Notes</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Learning Workspace */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Chapters & Topic Index (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-black text-base text-slate-900">
                    Syllabus Topics
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {allTopics.length} Total Topics Across {subject.chapters.length} Units
                  </span>
                </div>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                  {completedTopicIds.length} / {allTopics.length} Done
                </span>
              </div>

              {/* Topic Search Box */}
              <div className="relative mb-3">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder={`Search all ${allTopics.length} topics...`}
                  value={topicSearch}
                  onChange={(e) => setTopicSearch(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {topicSearch && (
                  <button
                    onClick={() => setTopicSearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                  >
                    &times;
                  </button>
                )}
              </div>

              {/* Expand All / Collapse All Toggle */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-[11px] text-slate-500 font-semibold">
                <span>All {allTopics.length} Topics Available:</span>
                <button
                  type="button"
                  onClick={toggleAllChapters}
                  className="text-blue-600 hover:text-blue-800 font-bold hover:underline"
                >
                  {expandedChapters.length === subject.chapters.length ? "Collapse All" : `Expand All (${allTopics.length} Topics)`}
                </button>
              </div>

              {/* Chapter & Topics Accordion List */}
              <div className="space-y-4 pt-3 max-h-[650px] overflow-y-auto pr-1">
                {subject.chapters.map((ch, cIdx) => {
                  const isExpanded = expandedChapters.includes(cIdx) || topicSearch.trim().length > 0;
                  const matchingTopics = ch.topics.filter(
                    (top) =>
                      !topicSearch.trim() ||
                      top.title.toLowerCase().includes(topicSearch.toLowerCase()) ||
                      (top.tamilTitle && top.tamilTitle.toLowerCase().includes(topicSearch.toLowerCase())) ||
                      top.summary.toLowerCase().includes(topicSearch.toLowerCase())
                  );

                  if (topicSearch.trim().length > 0 && matchingTopics.length === 0) {
                    return null;
                  }

                  return (
                    <div key={ch.id} className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => toggleChapter(cIdx)}
                        className={`w-full p-3 rounded-2xl text-left text-xs font-bold transition-all flex items-center justify-between ${
                          activeChapterIndex === cIdx
                            ? "bg-[#17345C] text-white shadow-xs"
                            : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <span className="truncate block">{ch.title}</span>
                          <span className="text-[10px] block font-normal opacity-75 truncate">
                            {ch.description}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/20 text-white">
                            {ch.topics.length} topics
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 opacity-80" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                          )}
                        </div>
                      </button>

                      {/* Topics inside chapter */}
                      {isExpanded && (
                        <div className="pl-1 space-y-1 pt-1 animate-in fade-in-50 duration-150">
                          {matchingTopics.map((top) => {
                            const isDone = completedTopicIds.includes(top.id);
                            const isActive = activeTopic.id === top.id;
                            return (
                              <button
                                key={top.id}
                                type="button"
                                onClick={() => {
                                  setActiveTopic(top);
                                  setActiveChapterIndex(cIdx);
                                }}
                                className={`w-full p-2.5 rounded-xl text-left text-xs transition-all flex items-center justify-between gap-2 ${
                                  isActive
                                    ? "bg-blue-50 text-blue-900 font-bold border border-blue-200 shadow-2xs"
                                    : "text-slate-600 hover:bg-slate-50 font-medium"
                                }`}
                              >
                                <div className="flex items-center gap-2 truncate">
                                  {isDone ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                  ) : (
                                    <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                                  )}
                                  <span className="truncate">{top.title}</span>
                                </div>
                                <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                                  {top.readTime}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Subject Materials List */}
            {relatedMaterials.length > 0 && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
                <h4 className="font-black text-sm text-slate-900 flex items-center gap-1.5">
                  <BookMarked className="w-4 h-4 text-blue-600" />
                  <span>Related Study Materials ({relatedMaterials.length})</span>
                </h4>
                <div className="space-y-2">
                  {relatedMaterials.slice(0, 3).map((m) => (
                    <div
                      key={m.id}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-bold text-slate-800 truncate">{m.title}</div>
                        <div className="text-[10px] text-slate-400">{m.fileSize} &bull; {m.pageCount} Pages</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shrink-0"
                      >
                        Read
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Active Topic Reader (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
              {/* Topic Reader Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white">
                      Topic {currentGlobalIndex + 1} of {allTopics.length}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                      Chapter {activeChapterIndex + 1}
                    </span>
                    <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {activeTopic.readTime} read
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                    {activeTopic.title}
                  </h2>
                  {activeTopic.tamilTitle && (
                    <div className="text-xs font-bold text-slate-500 mt-0.5">
                      {activeTopic.tamilTitle}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleTopicCompletion(activeTopic.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs transition-all ${
                    completedTopicIds.includes(activeTopic.id)
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {completedTopicIds.includes(activeTopic.id)
                      ? "Completed!"
                      : "Mark as Completed"}
                  </span>
                </button>
              </div>

              {/* Summary Highlight Box */}
              <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="font-bold text-blue-900 block mb-1">
                  Core Conceptual Summary:
                </span>
                {activeTopic.summary}
              </div>

              {/* Key Takeaways & High-Yield Points */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider">
                  High-Yield Examination Takeaways:
                </h4>
                <div className="space-y-2">
                  {activeTopic.keyPoints.map((pt, pIdx) => (
                    <div
                      key={pIdx}
                      className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-slate-700"
                    >
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {pIdx + 1}
                      </span>
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detailed Study Text */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h4 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider">
                  Detailed Notes &amp; Textbook References:
                </h4>
                <div className="p-5 bg-slate-50/60 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-800 font-mono whitespace-pre-wrap leading-relaxed">
                  {activeTopic.detailedContent}
                </div>
              </div>

              {/* Sequential Topic Navigation Controls (Prev / Next across all 42 topics) */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-100">
                <button
                  type="button"
                  disabled={currentGlobalIndex <= 0}
                  onClick={() => {
                    if (currentGlobalIndex > 0) {
                      const prev = allTopics[currentGlobalIndex - 1];
                      setActiveTopic(prev);
                      setActiveChapterIndex(prev.chapterIndex);
                      if (!expandedChapters.includes(prev.chapterIndex)) {
                        setExpandedChapters((prevExp) => [...prevExp, prev.chapterIndex]);
                      }
                    }
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous Topic</span>
                </button>

                <div className="text-center">
                  <span className="text-xs font-mono font-bold text-slate-500 block">
                    Topic {currentGlobalIndex + 1} of {allTopics.length}
                  </span>
                  <span className="text-[11px] text-slate-400 font-semibold block truncate max-w-xs">
                    {activeTopic.title}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={currentGlobalIndex >= allTopics.length - 1}
                  onClick={() => {
                    if (currentGlobalIndex < allTopics.length - 1) {
                      const next = allTopics[currentGlobalIndex + 1];
                      setActiveTopic(next);
                      setActiveChapterIndex(next.chapterIndex);
                      if (!expandedChapters.includes(next.chapterIndex)) {
                        setExpandedChapters((prevExp) => [...prevExp, next.chapterIndex]);
                      }
                    }
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  <span>Next Topic</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Bottom Quick Test Banner */}
              <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900 to-indigo-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h4 className="font-black text-sm text-white">
                    Ready to test your concept mastery?
                  </h4>
                  <p className="text-xs text-blue-200 mt-0.5">
                    Attempt instant MCQ questions based on this subject.
                  </p>
                </div>
                <Link
                  href={`/mock-tests?subject=${subject.slug}`}
                  className="font-melody px-5 py-2.5 rounded-xl bg-white text-blue-900 font-extrabold text-xs shadow-sm hover:bg-blue-50 transition-colors shrink-0"
                >
                  Start Practice Test &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <MainFooter />
    </div>
  );
}
