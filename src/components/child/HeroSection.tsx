"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Search, Compass, BookOpen, ArrowRight, Lightbulb, Trophy } from "lucide-react";

interface HeroSectionProps {
  onSearch?: (query: string) => void;
}

export function HeroSection({ onSearch }: HeroSectionProps) {
  const [searchInput, setSearchInput] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchInput);
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#EBF3FF] via-[#F5F9FF] to-white pt-12 pb-20 md:py-24">
      {/* Decorative background blobs */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-blue-200/50 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-20 right-10 w-96 h-96 bg-amber-100/60 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-80 h-80 bg-indigo-100/40 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
        {/* Friendly Top Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white shadow-sm border border-blue-200/60 text-xs sm:text-sm font-bold text-blue-700 mb-6 animate-in fade-in zoom-in duration-300">
          <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
          <span>Curiosity Hub for Young Explorers</span>
        </div>

        {/* Hero Heading required: "Discover Something New Every Day!" */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-[#24354B] tracking-tight font-melody leading-tight mb-6">
          Discover Something <span className="text-[#3478D4] underline decoration-amber-400 decoration-wavy decoration-2">New</span> Every Day!
        </h1>

        {/* Subheading required: "Explore interesting facts, learn new things, and make every day an opportunity to grow." */}
        <p className="text-lg sm:text-xl text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto mb-10">
          Explore interesting facts, learn new things, and make every day an opportunity to grow.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto mb-10 relative">
          <div className="relative flex items-center shadow-lg rounded-2xl bg-white border border-blue-100 p-1.5 focus-within:ring-4 focus-within:ring-blue-100 transition-all">
            <Search className="w-5 h-5 text-slate-400 ml-3.5 shrink-0" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (onSearch) onSearch(e.target.value);
              }}
              placeholder="Search facts, animals, space, science topics..."
              className="w-full px-3 py-2.5 text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#3478D4] hover:bg-blue-600 text-white font-bold text-sm shrink-0 shadow-sm transition-all"
            >
              Search
            </button>
          </div>
        </form>

        {/* Required CTAs: "Explore Knowledge" & "Start Learning" */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/categories"
            className="font-melody inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#3478D4] hover:bg-blue-600 text-white font-bold text-base shadow-md shadow-blue-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            <Compass className="w-5 h-5" />
            <span>Explore Knowledge</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/quiz"
            className="font-melody inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-900 font-black text-base shadow-md shadow-amber-400/25 hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            <Trophy className="w-5 h-5 text-amber-900" />
            <span>Start Learning & Quizzes</span>
          </Link>
        </div>

        {/* Quick Highlights / Mini Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto mt-14 pt-8 border-t border-blue-100/80 text-left">
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/70 border border-blue-50">
            <span className="p-2 rounded-lg bg-blue-100 text-blue-700">
              <BookOpen className="w-4 h-4" />
            </span>
            <div>
              <div className="font-extrabold text-sm text-slate-900">10 Topics</div>
              <div className="text-[11px] text-slate-500">Curated Library</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/70 border border-blue-50">
            <span className="p-2 rounded-lg bg-amber-100 text-amber-700">
              <Lightbulb className="w-4 h-4" />
            </span>
            <div>
              <div className="font-extrabold text-sm text-slate-900">Daily Facts</div>
              <div className="text-[11px] text-slate-500">Fresh Every Day</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/70 border border-blue-50">
            <span className="p-2 rounded-lg bg-emerald-100 text-emerald-700">
              <Trophy className="w-4 h-4" />
            </span>
            <div>
              <div className="font-extrabold text-sm text-slate-900">Fun Quizzes</div>
              <div className="text-[11px] text-slate-500">Earn Stars</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/70 border border-blue-50">
            <span className="p-2 rounded-lg bg-indigo-100 text-indigo-700">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <div className="font-extrabold text-sm text-slate-900">Zero Ads</div>
              <div className="text-[11px] text-slate-500">100% Kid Safe</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
