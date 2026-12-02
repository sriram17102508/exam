import React from "react";
import Link from "next/link";
import { Shield, Heart, LifeBuoy, CheckCircle2, Lock, ArrowUpRight } from "lucide-react";

export function ChildFooter() {
  return (
    <footer className="bg-white border-t border-blue-100 pt-16 pb-12 mt-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
                <Shield className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold text-[#24354B] font-child">
                Study<span className="text-[#3478D4]">Center</span>
              </span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Safe, curiosity-driven educational discovery. Designed for school-age learners with transparent safety checks and zero hidden tracking.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-100">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>COPPA & Transparent Safety Certified</span>
            </div>
          </div>

          {/* Quick Learning Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 font-child">
              Learn & Discover
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link href="/categories" className="hover:text-blue-600 transition-colors">
                  10 Knowledge Topics
                </Link>
              </li>
              <li>
                <Link href="/daily-facts" className="hover:text-blue-600 transition-colors">
                  Daily Interesting Facts
                </Link>
              </li>
              <li>
                <Link href="/study-resources" className="hover:text-blue-600 transition-colors">
                  Study Resources & Guides
                </Link>
              </li>
              <li>
                <Link href="/quiz" className="hover:text-blue-600 transition-colors">
                  Daily Brain Quiz
                </Link>
              </li>
            </ul>
          </div>

          {/* Safety & Transparency Pledge */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 font-child">
              Safety & Transparency
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link href="/consent" className="hover:text-blue-600 transition-colors flex items-center gap-1">
                  <span>Permission Onboarding</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </Link>
              </li>
              <li>
                <Link href="/about#privacy-pledge" className="hover:text-blue-600 transition-colors">
                  No-Hidden-Recording Pledge
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-blue-600 transition-colors">
                  How Check-ins Work
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-blue-600 transition-colors flex items-center gap-1">
                  <Lock className="w-3 h-3 text-slate-400" />
                  <span>Guardian Admin Portal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Emergency & Support */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 font-child">
              Help & Family Support
            </h4>
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-3">
              <div className="flex items-center gap-2 text-blue-900 font-bold text-sm">
                <LifeBuoy className="w-4 h-4 text-blue-600" />
                <span>24/7 Safety Assistance</span>
              </div>
              <p className="text-xs text-slate-600">
                If you ever feel unsafe or need immediate assistance, tell an adult or call your national emergency helpline.
              </p>
              <div className="text-xs font-bold text-blue-700 bg-white px-2.5 py-1.5 rounded-lg border border-blue-200 inline-block">
                Helpline: 1-800-SAFE-KIDS
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} Study Center Platform. Built with care for family safety.</p>
          <div className="flex items-center gap-6">
            <Link href="/about" className="hover:text-slate-800">Privacy Policy</Link>
            <Link href="/about" className="hover:text-slate-800">Terms of Use</Link>
            <Link href="/contact" className="hover:text-slate-800">Contact Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
