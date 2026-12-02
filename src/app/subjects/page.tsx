"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { TNPSC_SUBJECTS, TNPSCSubject } from "@/data/tnpsc-subjects";
import { TNPSC_STUDY_MATERIALS } from "@/data/tnpsc-materials";
import {
  BookOpen,
  Search,
  Award,
  ArrowRight,
  Clock,
  Landmark,
  Compass,
  Atom,
  Calculator,
  Languages,
  BookMarked,
  TrendingUp,
  Layers,
  Sparkles,
} from "lucide-react";

const ICON_MAP: Record<string, React.ReactNode> = {
  Languages: <Languages className="w-6 h-6 text-rose-600" />,
  BookOpen: <BookOpen className="w-6 h-6 text-blue-600" />,
  Landmark: <Landmark className="w-6 h-6 text-indigo-600" />,
  Clock: <Clock className="w-6 h-6 text-amber-600" />,
  Award: <Award className="w-6 h-6 text-purple-600" />,
  Calculator: <Calculator className="w-6 h-6 text-emerald-600" />,
  Compass: <Compass className="w-6 h-6 text-teal-600" />,
  TrendingUp: <TrendingUp className="w-6 h-6 text-cyan-600" />,
  Atom: <Atom className="w-6 h-6 text-rose-500" />,
  BookMarked: <BookMarked className="w-6 h-6 text-blue-700" />,
};

export default function SubjectsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", "Language", "General Studies", "Aptitude", "Core State Curriculum"];

  const filteredSubjects = TNPSC_SUBJECTS.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tamilName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === "All" || s.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <MainNavbar />

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0F1E36] via-[#172E54] to-[#1E3A8A] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-bold tracking-wide uppercase backdrop-blur-sm">
            <BookOpen className="w-4 h-4 text-blue-300" />
            10 Official TNPSC Subject Domains
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
            Subject-Wise Learning &amp; Study Materials
          </h1>
          <p className="text-sm sm:text-base text-blue-100/90 max-w-3xl mx-auto font-normal leading-relaxed">
            Access chapter-by-chapter revision notes, high-yield concept breakdowns, Tamil and English references, and topic-wise practice tests for every subject.
          </p>

          {/* Search Box */}
          <div className="max-w-2xl mx-auto relative pt-4">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 mt-2" />
            <input
              type="text"
              placeholder="Search subjects (e.g., Tamil, Polity, History, Aptitude, Unit 8)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium shadow-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Category Filters */}
        <div className="flex items-center justify-center gap-2 flex-wrap mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat
                  ? "bg-[#17345C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Subjects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSubjects.map((subject) => (
            <div
              key={subject.id}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 p-6 flex flex-col justify-between group hover:border-blue-300"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center group-hover:scale-105 transition-transform">
                    {ICON_MAP[subject.iconName] || <BookOpen className="w-6 h-6 text-blue-600" />}
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    {subject.badge}
                  </span>
                </div>

                <h3 className="text-xl font-black text-[#17345C] group-hover:text-blue-600 transition-colors mb-0.5">
                  {subject.name}
                </h3>
                <div className="text-xs font-bold text-slate-400 mb-3">
                  {subject.tamilName}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-6 line-clamp-3">
                  {subject.description}
                </p>

                {/* Subject Metrics */}
                <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs mb-6">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">Chapters</span>
                    <span className="font-bold text-slate-800">{subject.chapters.length}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">Topics</span>
                    <span className="font-bold text-slate-800">
                      {subject.chapters.reduce((acc, ch) => acc + ch.topics.length, 0)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">Materials</span>
                    <span className="font-bold text-slate-800">
                      {
                        TNPSC_STUDY_MATERIALS.filter(
                          (m) => m.subjectSlug === subject.slug || m.category === "All Exams"
                        ).length
                      }
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500">
                  {subject.estimatedHours} hrs study time
                </span>
                <Link
                  href={`/subjects/${subject.slug}`}
                  className="font-melody inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
                >
                  <span>Open Subject</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      <MainFooter />
    </div>
  );
}
