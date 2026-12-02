"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { TNPSC_EXAM_CATEGORIES, ExamCategory } from "@/data/tnpsc-exams";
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
  Search,
  FileText,
  ChevronRight,
  ShieldCheck,
  Download,
} from "lucide-react";

export default function CategoriesPage() {
  const [search, setSearch] = useState("");
  const categories: ExamCategory[] = TNPSC_EXAM_CATEGORIES;

  const filteredCategories = categories.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase()) ||
      c.tamilTitle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <MainNavbar />

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0F1E36] via-[#172E54] to-[#1E3A8A] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-6xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-bold tracking-wide uppercase backdrop-blur-sm">
            <GraduationCap className="w-4 h-4 text-blue-300" />
            Official TNPSC Civil Services Curriculum
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
            Tamil Nadu Public Service Commission (TNPSC) Exams
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-blue-100/90 max-w-3xl mx-auto font-normal leading-relaxed">
            Select your target examination to access official syllabus structures, subject-wise curriculum, high-yield study materials, 100-mark mock tests, and previous year question papers.
          </p>

          {/* Search Box */}
          <div className="max-w-xl mx-auto relative pt-4">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 mt-2" />
            <input
              type="text"
              placeholder="Search by exam name (e.g. Group 1, Group 4, VAO, Group 2)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium shadow-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </section>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredCategories.map((exam) => (
            <div
              key={exam.id}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 p-6 sm:p-8 flex flex-col justify-between group hover:border-blue-300"
            >
              <div>
                {/* Badge and Title */}
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    {exam.badge}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 font-mono">
                    {exam.examPattern[0]?.totalQuestions || 200} Questions &bull; {exam.examPattern[0]?.totalMarks || 300} Marks
                  </span>
                </div>

                <h2 className="text-2xl font-black text-[#17345C] group-hover:text-blue-600 transition-colors">
                  {exam.title}
                </h2>
                <div className="text-xs font-bold text-slate-500 mb-3">
                  {exam.tamilTitle}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                  {exam.description}
                </p>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-2 gap-3 mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-400 font-semibold block text-[11px]">Qualification:</span>
                    <span className="font-bold text-slate-800">{exam.qualification}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block text-[11px]">Exam Duration:</span>
                    <span className="font-bold text-slate-800">{exam.examPattern[0]?.duration}</span>
                  </div>
                </div>

                {/* Subjects Preview */}
                <div className="space-y-2 mb-6">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                    Core Subjects Covered:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {exam.subjectSlugs.slice(0, 5).map((slug) => (
                      <span
                        key={slug}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-50 text-blue-800 capitalize"
                      >
                        {slug.replace(/-/g, " ")}
                      </span>
                    ))}
                    {exam.subjectSlugs.length > 5 && (
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-600">
                        +{exam.subjectSlugs.length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={`/categories/${exam.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 group-hover:translate-x-1 transition-transform"
                >
                  <span>View Full Syllabus &amp; Pattern</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/mock-tests?exam=${exam.slug}`}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                  >
                    Mock Tests
                  </Link>
                  <Link
                    href={`/categories/${exam.slug}#study-materials`}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
                  >
                    Start Preparing &rarr;
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <MainFooter />
    </div>
  );
}
