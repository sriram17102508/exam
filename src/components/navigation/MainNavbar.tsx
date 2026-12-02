"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, LogOut, FileText } from "lucide-react";
import { useStore } from "@/lib/store";
import { DisclaimerModal } from "@/components/modals/DisclaimerModal";

export function MainNavbar() {
  const router = useRouter();
  const { isAuthenticated, logout } = useStore();
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-all font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px]">
            {/* Brand Logo & Title */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0F1E36] via-[#17345C] to-[#2563EB] flex items-center justify-center text-white shadow-sm shadow-blue-900/20 group-hover:scale-105 transition-all">
                <GraduationCap className="w-5 h-5 text-blue-200" />
              </div>
              <span className="text-xl font-black tracking-tight text-[#0F1E36]">
                Study<span className="text-[#2563EB]">Center</span>
              </span>
            </Link>

            {/* Right: Disclaimer Button & Auth Actions */}
            <div className="flex items-center gap-3">
              {/* Disclaimer Button */}
              <button
                type="button"
                onClick={() => setShowDisclaimer(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-all shadow-xs"
                title="View Examination & Proctoring Disclaimer"
              >
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                <span>Disclaimer</span>
              </button>

              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 rounded-xl transition-all shadow-xs"
                  title="Log out of StudyCenter"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/auth/login"
                    className="font-melody px-4 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/auth/register"
                    className="font-melody px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-all hover:scale-105"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Disclaimer Modal */}
      <DisclaimerModal
        isOpen={showDisclaimer}
        onClose={() => setShowDisclaimer(false)}
      />
    </>
  );
}
