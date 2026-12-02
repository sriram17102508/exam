"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { TNPSC_STUDY_MATERIALS, StudyMaterial } from "@/data/tnpsc-materials";
import {
  BookOpen,
  FileText,
  Search,
  Download,
  Eye,
  CheckCircle,
  FileCheck2,
  Calendar,
  Layers,
  ArrowRight,
  Sparkles,
  Printer,
  X,
  AlertCircle,
  ShieldCheck,
  FileCode,
} from "lucide-react";

export default function StudyResourcesPage() {
  const [activeTab, setActiveTab] = useState<"all" | "notes" | "pyq" | "answer-key" | "handbook">("all");
  const [selectedExam, setSelectedExam] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState<StudyMaterial | null>(null);
  const [viewMode, setViewMode] = useState<"notes" | "pdf">("notes");

  const exams = ["All", "Group 1", "Group 2", "Group 4"];

  const filteredMaterials = TNPSC_STUDY_MATERIALS.filter((mat) => {
    const matchesTab = activeTab === "all" || mat.type === activeTab;
    const matchesExam =
      selectedExam === "All" ||
      mat.category === selectedExam ||
      mat.category === "All Exams";
    const matchesSearch =
      mat.title.toLowerCase().includes(search.toLowerCase()) ||
      mat.subject.toLowerCase().includes(search.toLowerCase()) ||
      (mat.tamilTitle && mat.tamilTitle.toLowerCase().includes(search.toLowerCase()));
    return matchesTab && matchesExam && matchesSearch;
  });

  const handleOpenMaterial = (mat: StudyMaterial, mode: "notes" | "pdf") => {
    setSelectedMaterial(mat);
    setViewMode(mode);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <MainNavbar />

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0F1E36] via-[#172E54] to-[#1E3A8A] text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold tracking-wide uppercase backdrop-blur-sm">
            <BookOpen className="w-4 h-4 text-blue-300" />
            Official TNPSC Study Repository &amp; PDF Library
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
            Study Materials, Notes &amp; Previous Year Papers
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-blue-100/90 max-w-3xl mx-auto font-normal leading-relaxed">
            Download revision notes, browse chapter summaries, examine authentic TNPSC previous year question papers, and verify official answer keys.
          </p>

          {/* Search Box */}
          <div className="max-w-xl mx-auto relative pt-4">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 mt-2" />
            <input
              type="text"
              placeholder="Search by topic, paper, or subject (e.g. Polity, Keezhadi, Group 4 2022)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium shadow-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">

        {/* Navigation Filters */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-200 shadow-xs">
          {/* Material Type Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
            {[
              { key: "all", label: "All Materials" },
              { key: "notes", label: "Revision Notes" },
              { key: "pyq", label: "Previous Papers (PYQ)" },
              { key: "answer-key", label: "Official Answer Keys" },
              { key: "handbook", label: "Formula Handbooks" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${activeTab === tab.key
                  ? "bg-[#17345C] text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Exam Target Selector */}
          <div className="flex items-center gap-1.5 w-full md:w-auto justify-end">
            <span className="text-xs font-bold text-slate-500">Target Exam:</span>
            {exams.map((ex) => (
              <button
                key={ex}
                onClick={() => setSelectedExam(ex)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${selectedExam === ex
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="text-xs text-slate-500 px-1">
          Showing <strong>{filteredMaterials.length}</strong> study materials and official documents
        </div>

        {/* Materials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMaterials.map((mat) => (
            <div
              key={mat.id}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:border-blue-300"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    {mat.badge}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-slate-400">
                    {mat.fileSize} &bull; {mat.pageCount} Pages
                  </span>
                </div>

                <h3 className="text-lg font-black text-[#17345C] group-hover:text-blue-600 transition-colors mb-1 leading-snug">
                  {mat.title}
                </h3>
                {mat.tamilTitle && (
                  <div className="text-xs font-bold text-slate-400 mb-2">
                    {mat.tamilTitle}
                  </div>
                )}

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 mb-6 space-y-1">
                  <div><strong>Subject:</strong> {mat.subject}</div>
                  <div><strong>Exam:</strong> {mat.category}</div>
                  <div><strong>Source:</strong> {mat.authorOrSource}</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenMaterial(mat, "notes")}
                  className="flex-1 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Read Notes</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenMaterial(mat, "pdf")}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  title="View PDF Document"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  <span>View PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    alert(`Preparing download package for "${mat.title}". The document will open for saving/printing.`);
                    window.print();
                  }}
                  className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  title="Print / Save PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* INTERACTIVE MATERIAL / PDF VIEWER MODAL */}
      {selectedMaterial && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[88vh] flex flex-col shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                    {selectedMaterial.subject}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {selectedMaterial.pageCount} Pages &bull; {selectedMaterial.fileSize}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  {selectedMaterial.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setViewMode("notes")}
                    className={`px-3 py-1 rounded-lg transition-colors ${viewMode === "notes" ? "bg-white text-blue-700 shadow-xs" : "text-slate-600"
                      }`}
                  >
                    Read Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("pdf")}
                    className={`px-3 py-1 rounded-lg transition-colors ${viewMode === "pdf" ? "bg-white text-blue-700 shadow-xs" : "text-slate-600"
                      }`}
                  >
                    PDF Viewer
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedMaterial(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {viewMode === "notes" ? (
                /* READ NOTES VIEW */
                <div className="space-y-6">
                  <div className="p-5 bg-blue-50/70 rounded-2xl border border-blue-200">
                    <h4 className="font-black text-blue-900 text-base mb-1">
                      {selectedMaterial.notesContent.heading}
                    </h4>
                    {selectedMaterial.notesContent.subheading && (
                      <p className="text-xs text-blue-700">
                        {selectedMaterial.notesContent.subheading}
                      </p>
                    )}
                  </div>

                  {selectedMaterial.notesContent.sections.map((sec, sIdx) => (
                    <div key={sIdx} className="space-y-2 p-4 bg-slate-50/80 rounded-2xl border border-slate-100">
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
              ) : (
                /* PDF VIEWER MODE */
                <div className="space-y-4">
                  {/* Clean PDF Document Reader Canvas */}
                  <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-10 border border-slate-800 text-center space-y-4">
                    <div className="w-16 h-16 rounded-3xl bg-blue-600/20 text-blue-400 flex items-center justify-center mx-auto border border-blue-500/30">
                      <FileText className="w-8 h-8" />
                    </div>
                    <div className="max-w-md mx-auto space-y-1">
                      <h4 className="font-black text-base text-white">
                        {selectedMaterial.title}
                      </h4>
                      <p className="text-xs text-slate-400">
                        Official TNPSC Format &bull; {selectedMaterial.pageCount} Pages &bull; High Resolution Document
                      </p>
                    </div>

                    <div className="p-4 bg-slate-800/80 rounded-xl text-left text-xs font-mono text-slate-300 max-w-lg mx-auto space-y-1 border border-slate-700">
                      <div>// Document: {selectedMaterial.id}.pdf</div>
                      <div>// Source: {selectedMaterial.authorOrSource}</div>
                      <div>// Status: Verified for offline review and print</div>
                    </div>

                    <div className="pt-2 flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Print Document / Save as PDF</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      Notice: Offline study materials are rendered with full vector typography. Clicking print enables direct saving as a PDF file to your local computer.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-3xl flex items-center justify-between">
              <span className="text-xs text-slate-500 font-mono">
                Verified TNPSC Curriculum Source
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-blue-700"
              >
                Download / Print
              </button>
            </div>
          </div>
        </div>
      )}

      <MainFooter />
    </div>
  );
}
