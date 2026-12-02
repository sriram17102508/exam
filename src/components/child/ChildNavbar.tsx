"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, BookOpen, Sparkles, HelpCircle, Phone, Menu, X, Lock, CheckCircle2, Video } from "lucide-react";
import { useStore } from "@/lib/store";

export function ChildNavbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { activeSession } = useStore();

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Knowledge Categories", href: "/categories" },
    { label: "Daily Facts", href: "/daily-facts" },
    { label: "Study Resources", href: "/study-resources" },
    { label: "Quizzes", href: "/quiz" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-blue-100 shadow-sm transition-all">
      {/* Active Session Notification Banner if active */}
      {activeSession?.status === "active" && (
        <div className="bg-emerald-600 text-white px-4 py-2 text-xs md:text-sm font-medium flex items-center justify-between shadow-inner">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-200 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
              </span>
              <span>
                <strong>Safety Check-in Live:</strong> Authorized check-in active with {activeSession.parentName}. Camera & Audio are visible.
              </span>
            </div>
            <Link
              href="/admin/camera"
              className="underline hover:text-emerald-100 transition-colors text-xs font-semibold px-2 py-0.5 bg-emerald-700/60 rounded"
            >
              View Feed &bull;
            </Link>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Shield className="w-7 h-7 fill-white/20" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-extrabold tracking-tight text-[#24354B] font-child">
                  Study<span className="text-[#3478D4]">Center</span>
                </span>
                <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200">
                  Learn & Safe
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">Explore &bull; Learn &bull; Stay Protected</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${isActive
                    ? "text-[#3478D4] bg-blue-50/80 shadow-xs"
                    : "text-slate-600 hover:text-blue-600 hover:bg-slate-50"
                    }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Action CTAs: Consent link */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              href="/consent"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              title="View and update safety permissions"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Safety Permissions</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-6 space-y-2 shadow-xl animate-in slide-in-from-top duration-200">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${pathname === link.href
                ? "text-blue-600 bg-blue-50 font-bold"
                : "text-slate-700 hover:bg-slate-50"
                }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <Link
              href="/consent"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Safety Permissions & Consent
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
