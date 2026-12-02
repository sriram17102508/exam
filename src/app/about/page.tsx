import React from "react";
import Link from "next/link";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { GraduationCap, Shield, BookOpen, Award, CheckCircle2, Lock, FileCheck2 } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-800">
      <MainNavbar />

      <main className="flex-1 py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 mb-3">
              <GraduationCap className="w-4 h-4 text-blue-600" />
              <span>TNPSC Competitive Examination Suite</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-[#17345C] mb-4">
              About StudyCenter Platform
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              StudyCenter is a modern, high-performance examination preparation ecosystem dedicated to aspirants preparing for Tamil Nadu Public Service Commission (TNPSC Group 1, 2, 2A, and 4) examinations.
            </p>
          </div>

          {/* Core Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-black text-lg text-slate-900">10 Curriculum Subjects</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Samacheer Kalvi aligned syllabus breakdown covering General Tamil, General Studies, Indian Polity, and high-weightage Unit 8 &amp; Unit 9 modules.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <h3 className="font-black text-lg text-slate-900">100M Mock Examination</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Realistic test taking conditions with countdown timers, question palettes, instant scoring, and comprehensive question-by-question explanations.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="font-black text-lg text-slate-900">Transparent Safety</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built-in bilateral permission management ensuring full transparency, verified family consent, and real-time proctoring telemetry.
              </p>
            </div>
          </div>

          {/* Quick Action Links */}
          <div className="p-8 bg-gradient-to-r from-blue-900 to-indigo-900 rounded-3xl text-white flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-black">Begin Your TNPSC Preparation Today</h3>
              <p className="text-xs text-blue-200 mt-1">Access free mock tests, syllabus guides, and chapter notes immediately.</p>
            </div>
            <Link
              href="/categories"
              className="px-6 py-3 bg-white text-blue-900 font-bold text-xs rounded-xl shadow-md hover:bg-blue-50 transition-colors shrink-0"
            >
              Explore Exam Categories &rarr;
            </Link>
          </div>
        </div>
      </main>

      <MainFooter />
    </div>
  );
}
