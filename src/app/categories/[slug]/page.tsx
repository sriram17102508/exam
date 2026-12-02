"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { notFound, useParams, useSearchParams } from "next/navigation";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { TNPSC_EXAM_CATEGORIES, ExamCategory } from "@/data/tnpsc-exams";
import { TNPSC_SUBJECTS } from "@/data/tnpsc-subjects";
import { TNPSC_MOCK_TESTS } from "@/data/tnpsc-tests";
import { TNPSC_STUDY_MATERIALS, StudyMaterial } from "@/data/tnpsc-materials";
import {
  GraduationCap,
  BookOpen,
  FileCheck2,
  Award,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  FileText,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Calendar,
  AlertCircle,
  HelpCircle,
  BookMarked,
  X,
} from "lucide-react";

function CategoryDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug as string;

  const exam: ExamCategory | undefined = TNPSC_EXAM_CATEGORIES.find(
    (c) => c.slug === slug || c.id === slug
  );

  const validTabs: ("syllabus" | "subjects" | "materials" | "tests" | "pyq")[] = [
    "syllabus",
    "subjects",
    "materials",
    "tests",
    "pyq",
  ];
  const requestedTab = searchParams?.get("tab") as any;
  const initialTab = validTabs.includes(requestedTab) ? requestedTab : "syllabus";

  const [activeTab, setActiveTab] = useState<"syllabus" | "subjects" | "materials" | "tests" | "pyq">(initialTab);
  const [expandedUnit, setExpandedUnit] = useState<number | null>(0);
  const [selectedMaterialModal, setSelectedMaterialModal] = useState<StudyMaterial | null>(null);

  // Sync tab with query param
  useEffect(() => {
    const tab = searchParams?.get("tab") as any;
    if (tab && validTabs.includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  if (!exam) {
    return notFound();
  }

  // Get matching subjects
  const matchingSubjects = TNPSC_SUBJECTS.filter((s) =>
    exam.subjectSlugs.includes(s.slug)
  );

  // Get matching mock tests for this exam
  const examSlugClean = exam.slug.replace(/-/g, " ").toLowerCase();
  const matchingMockTests = TNPSC_MOCK_TESTS.filter(
    (t) =>
      exam.featuredMockTests.includes(t.id) ||
      t.examTarget.toLowerCase().includes(examSlugClean) ||
      (t.slug && t.slug.includes(exam.slug)) ||
      (exam.slug === "group-2a" && t.examTarget.toLowerCase().includes("group 2"))
  );

  // Get matching study materials
  const categoryLabel = exam.slug === "group-1" ? "Group 1" : exam.slug === "group-2" ? "Group 2" : exam.slug === "group-2a" ? "Group 2A" : "Group 4";
  const matchingMaterials = TNPSC_STUDY_MATERIALS.filter(
    (m) => m.category === categoryLabel || m.category === "All Exams"
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <MainNavbar />

      {/* Top Breadcrumb & Hero Header */}
      <section className="bg-gradient-to-b from-[#0F1E36] via-[#172E54] to-[#1E3A8A] text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-200">
            <Link href="/" className="hover:underline">Home</Link>
            <span>&bull;</span>
            <Link href="/categories" className="hover:underline">Exams</Link>
            <span>&bull;</span>
            <span className="text-white font-bold">{exam.title}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-2">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 text-xs font-bold uppercase tracking-wider mb-2 border border-blue-400/30">
                <Award className="w-3.5 h-3.5 text-amber-300" />
                <span>{exam.badge}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight">
                {exam.title}
              </h1>
              <p className="text-sm font-semibold text-blue-200 mt-1">
                {exam.tamilTitle}
              </p>
              <p className="text-xs sm:text-sm text-blue-100/90 max-w-2xl mt-3 leading-relaxed">
                {exam.description}
              </p>
            </div>

            {/* Quick Stats Pill Bar */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 flex flex-wrap md:flex-col gap-3 text-xs shrink-0 min-w-[220px]">
              <div>
                <span className="text-blue-300 block text-[11px] font-semibold">Total Questions:</span>
                <span className="text-white font-black text-sm">{exam.examPattern[0]?.totalQuestions} Questions</span>
              </div>
              <div>
                <span className="text-blue-300 block text-[11px] font-semibold">Maximum Marks:</span>
                <span className="text-white font-black text-sm">{exam.examPattern[0]?.totalMarks} Marks</span>
              </div>
              <div>
                <span className="text-blue-300 block text-[11px] font-semibold">Time Duration:</span>
                <span className="text-white font-black text-sm">{exam.examPattern[0]?.duration}</span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pt-6 border-t border-white/10">
            {[
              { key: "syllabus", label: "Syllabus & Pattern", count: exam.syllabus.length },
              { key: "subjects", label: "Subjects Covered", count: matchingSubjects.length },
              { key: "materials", label: "Study Materials", count: matchingMaterials.length },
              { key: "tests", label: "Practice & Mock Tests", count: matchingMockTests.length },
              { key: "pyq", label: "Previous Year Papers", count: exam.previousYearPapers.length },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                  activeTab === tab.key
                    ? "bg-white text-blue-900 shadow-md"
                    : "bg-white/10 text-blue-100 hover:bg-white/20"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    activeTab === tab.key ? "bg-blue-100 text-blue-800" : "bg-black/30 text-white"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Tab Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        
        {/* TAB 1: SYLLABUS & PATTERN */}
        {activeTab === "syllabus" && (
          <div className="space-y-8 animate-in fade-in-50 duration-200">
            {/* Pattern Overview */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
              <h2 className="text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-blue-600" />
                <span>Examination Scheme &amp; Marking Pattern</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {exam.examPattern.map((p, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-black text-sm text-blue-900">{p.stage}</span>
                      <span className="text-xs font-bold text-slate-500">{p.duration}</span>
                    </div>
                    <div className="text-xs text-slate-600 mb-4">
                      {p.totalMarks} Marks &bull; {p.negativeMarking}
                    </div>

                    <div className="space-y-2">
                      {p.sections.map((sec, sIdx) => (
                        <div key={sIdx} className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200 text-xs">
                          <span className="font-semibold text-slate-700">{sec.name}</span>
                          <span className="font-mono font-bold text-blue-700">
                            {sec.questions > 0 ? `${sec.questions} Q / ` : ""}{sec.marks} M
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Units Syllabus Accordion */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
              <h2 className="text-xl font-black text-slate-900 mb-2 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <span>Complete Official Syllabus Units ({exam.syllabus.length} Units)</span>
              </h2>
              <p className="text-xs text-slate-500 mb-6">
                Click on any unit to review individual sub-topics and conceptual boundaries.
              </p>

              <div className="space-y-3">
                {exam.syllabus.map((unit, idx) => {
                  const isExpanded = expandedUnit === idx;
                  return (
                    <div
                      key={idx}
                      className="border border-slate-200 rounded-2xl overflow-hidden transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedUnit(isExpanded ? null : idx)}
                        className="w-full p-4 text-left flex items-center justify-between bg-slate-50/70 hover:bg-slate-100/80 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-mono text-xs font-bold">
                            {unit.unit}
                          </span>
                          <span className="font-bold text-xs sm:text-sm text-slate-800">
                            {unit.title}
                          </span>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-slate-500" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="p-5 bg-white border-t border-slate-200 text-xs text-slate-600">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {unit.topics.map((t, tIdx) => (
                              <div key={tIdx} className="flex items-start gap-2 p-2 rounded-xl bg-slate-50/80">
                                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                                <span>{t}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SUBJECTS COVERED */}
        {activeTab === "subjects" && (
          <div className="space-y-6 animate-in fade-in-50 duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Subject Curriculum for {exam.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Master every domain with structured chapter notes and topic-wise mock drills.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {matchingSubjects.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        {sub.category}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {sub.chapters.reduce((acc, ch) => acc + ch.topics.length, 0)} Topics
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-slate-900 mb-1">
                      {sub.name}
                    </h3>
                    <div className="text-xs font-bold text-slate-500 mb-2">
                      {sub.tamilName}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-3">
                      {sub.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-500">
                      ~{sub.estimatedHours} Hours Prep
                    </span>
                    <Link
                      href={`/subjects/${sub.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                    >
                      <span>Study Notes</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: STUDY MATERIALS */}
        {activeTab === "materials" && (
          <div className="space-y-6 animate-in fade-in-50 duration-200" id="study-materials">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Recommended Study Materials &amp; Notes
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Read chapter notes directly in the portal or view and download PDF summaries.
                </p>
              </div>
              <Link
                href="/study-resources"
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                Browse All Materials &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {matchingMaterials.map((mat) => (
                <div
                  key={mat.id}
                  className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {mat.badge}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {mat.fileSize} &bull; {mat.pageCount} Pages
                      </span>
                    </div>

                    <h3 className="text-base font-black text-slate-900 mb-1 leading-snug">
                      {mat.title}
                    </h3>
                    <p className="text-xs text-slate-500 mb-4 line-clamp-2">
                      {mat.notesContent.heading}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedMaterialModal(mat)}
                      className="flex-1 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs text-center transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Read Notes</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        alert(`Opening official printable notes for "${mat.title}". You can save or print directly.`);
                        window.print();
                      }}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                      title="Print / Save Notes"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PRACTICE & MOCK TESTS */}
        {activeTab === "tests" && (
          <div className="space-y-6 animate-in fade-in-50 duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Targeted Mock Tests for {exam.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  100 Questions, authentic negative marking, live timers, and detailed answer explanations.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {matchingMockTests.map((test) => (
                <div
                  key={test.id}
                  className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                        {test.badge}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-500">
                        {test.totalQuestions} Q &bull; {test.durationMinutes} Mins
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-slate-900 mb-1">
                      {test.title}
                    </h3>
                    <div className="text-xs font-bold text-slate-500 mb-3">
                      {test.tamilTitle}
                    </div>

                    <ul className="text-xs text-slate-600 space-y-1 mb-6">
                      {test.instructions.slice(0, 2).map((ins, iIdx) => (
                        <li key={iIdx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{ins}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-700">
                      Total: {test.totalMarks} Marks
                    </span>
                    <Link
                      href={`/mock-tests/${test.id}`}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
                    >
                      Start Mock Test &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: PREVIOUS YEAR PAPERS */}
        {activeTab === "pyq" && (
          <div className="space-y-6 animate-in fade-in-50 duration-200">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                Official Previous Year Question Papers &amp; Keys
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Authentic question papers released by TNPSC with commission-verified master answer keys.
              </p>
            </div>

            <div className="space-y-4">
              {exam.previousYearPapers.map((pyq, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 font-mono font-black text-sm flex items-center justify-center shrink-0 border border-blue-200">
                      {pyq.year}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">
                        {pyq.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {pyq.paperType} &bull; Total Marks: {pyq.totalMarks}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href="/mock-tests/test-pyq-g4-2022"
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors"
                    >
                      Attempt as Online Test
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        alert(`Opening verified official paper & key for ${pyq.title}`);
                        window.print();
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* READ NOTES MODAL */}
      {selectedMaterialModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  {selectedMaterialModal.subject}
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-1">
                  {selectedMaterialModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMaterialModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100">
                <h4 className="font-black text-blue-900 mb-1">
                  {selectedMaterialModal.notesContent.heading}
                </h4>
                {selectedMaterialModal.notesContent.subheading && (
                  <p className="text-xs text-blue-700">
                    {selectedMaterialModal.notesContent.subheading}
                  </p>
                )}
              </div>

              {selectedMaterialModal.notesContent.sections.map((sec, sIdx) => (
                <div key={sIdx} className="space-y-2">
                  <h5 className="font-extrabold text-slate-900 text-sm">
                    {sec.title}
                  </h5>
                  <p className="text-slate-600">
                    {sec.content}
                  </p>
                  {sec.bulletPoints && (
                    <ul className="space-y-1.5 pl-4 list-disc text-slate-600">
                      {sec.bulletPoints.map((bp, bIdx) => (
                        <li key={bIdx}>{bp}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-3xl flex items-center justify-between">
              <span className="text-xs text-slate-500 font-mono">
                Source: {selectedMaterialModal.authorOrSource}
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-blue-700"
              >
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}

      <MainFooter />
    </div>
  );
}

export default function ExamCategoryDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-xs">
          Loading Examination Details...
        </div>
      }
    >
      <CategoryDetailContent />
    </Suspense>
  );
}
