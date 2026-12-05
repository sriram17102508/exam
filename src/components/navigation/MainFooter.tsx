"use client";

import React, { useState } from "react";
import Link from "next/link";
import { GraduationCap, Shield, Sparkles, BookOpen, CheckCircle, FileText } from "lucide-react";
import { DisclaimerModal } from "@/components/modals/DisclaimerModal";

export function MainFooter() {
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  return (
    <>
    <footer className="bg-[#0F1E36] text-slate-300 border-t border-slate-800 font-sans">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md">
                <GraduationCap className="w-5 h-5 text-blue-200" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                Study<span className="text-[#60A5FA]">Center</span>
              </span>
            </Link>
            <p className="text-sm text-slate-300 font-medium max-w-sm leading-relaxed">
              &ldquo;Prepare Smarter. Practice Better. Achieve More.&rdquo;
            </p>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              Tamil Nadu&apos;s premier TNPSC examination preparation platform with 100-mark full mock tests, 50-mark speed drills, 10 subject syllabi, and 2026 worldwide current affairs.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700 text-emerald-400 font-semibold">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>TNPSC Syllabus Aligned</span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700 text-blue-400 font-semibold">
                <Shield className="w-3.5 h-3.5" />
                <span>100% Free &amp; Open Access</span>
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-white transition-colors">
                  TNPSC Exam Categories
                </Link>
              </li>
              <li>
                <Link href="/subjects" className="hover:text-white transition-colors">
                  10 Subject Syllabi
                </Link>
              </li>
              <li>
                <Link href="/mock-tests" className="hover:text-white transition-colors">
                  Mock Tests (100M &amp; 50M)
                </Link>
              </li>
              <li>
                <Link href="/study-resources" className="hover:text-white transition-colors">
                  Study Materials &amp; PYQs
                </Link>
              </li>
              <li>
                <Link href="/current-affairs" className="hover:text-white transition-colors">
                  Current Affairs 2026
                </Link>
              </li>
              <li>
                <Link href="/general-knowledge" className="hover:text-white transition-colors">
                  Bilingual GK Bank
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Support
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/ai-assistant" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>AI Learning Assistant</span>
                </Link>
              </li>
              <li>
                <Link href="/support" className="hover:text-white transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Help Center &amp; FAQs
                </Link>
              </li>
              <li>
                <Link href="/subjects" className="hover:text-white transition-colors flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-blue-400" />
                  <span>Syllabus Directory</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Policies */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Legal &amp; Policies
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/consent" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/consent" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/consent" className="hover:text-white transition-colors">
                  Examination Honor Code
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-white transition-colors text-blue-300 font-semibold">
                  Admin Portal Login
                </Link>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowDisclaimer(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-600 bg-slate-800/80 hover:bg-slate-700 text-xs font-bold text-slate-100 transition-all shadow-xs cursor-pointer"
                  title="View Examination & Proctoring Disclaimer"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-400" />
                  <span>Disclaimer</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>&copy; {new Date().getFullYear()} StudyCenter. All Rights Reserved. Empowering TNPSC Civil Services Aspirants.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/consent" className="hover:underline">Privacy Policy</Link>
            <span>&bull;</span>
            <Link href="/consent" className="hover:underline">Terms of Service</Link>
            <span>&bull;</span>
            <Link href="/consent" className="hover:underline">Examination Guidelines</Link>
            <span>&bull;</span>
            <button
              type="button"
              onClick={() => setShowDisclaimer(true)}
              className="hover:underline text-slate-300 cursor-pointer"
            >
              Disclaimer
            </button>
            <span>&bull;</span>
            <Link href="/admin/login" className="hover:underline text-blue-400">Admin Login</Link>
          </div>
        </div>
      </div>
    </footer>

    <DisclaimerModal
      isOpen={showDisclaimer}
      onClose={() => setShowDisclaimer(false)}
    />
    </>
  );
}
