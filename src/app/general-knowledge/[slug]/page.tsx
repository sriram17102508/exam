"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { GKCategory } from "@/types";
import { SEED_GK_CATEGORIES } from "@/lib/db/gk-seed";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  BookOpen,
  Award,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Info,
} from "lucide-react";

export default function GKDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [category, setCategory] = useState<GKCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);

  // user selection: questionIndex -> selectedOptionIndex | null
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [revealedQuestions, setRevealedQuestions] = useState<Record<number, boolean>>({});

  useEffect(() => {
    async function loadCategory() {
      try {
        const res = await fetch(`/api/gk/${slug}`);
        if (res.ok) {
          const data = await res.json();
          if (data.category) {
            setCategory(data.category);
            return;
          }
        }
      } catch (err) {
        console.error("Failed to fetch GK detail:", err);
      } finally {
        setLoading(false);
      }

      // Fallback from local seed
      const match = SEED_GK_CATEGORIES.find((c) => c.slug === slug || c.id === slug) || SEED_GK_CATEGORIES[0];
      setCategory(match);
      setLoading(false);
    }
    if (slug) loadCategory();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <MainNavbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-slate-500 font-medium">Loading questions...</p>
          </div>
        </div>
        <MainFooter />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <MainNavbar />
        <div className="flex-1 max-w-xl mx-auto w-full px-4 py-20 text-center">
          <HelpCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Category Not Found</h2>
          <p className="text-xs text-slate-500 mb-6">
            The requested General Knowledge domain is not available.
          </p>
          <Link
            href="/general-knowledge"
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
          >
            Back to All Categories
          </Link>
        </div>
        <MainFooter />
      </div>
    );
  }

  const questions = category.questions || [];
  const currentQ = questions[currentIdx];
  const isRevealed = !!revealedQuestions[currentIdx];
  const selectedOpt = selectedAnswers[currentIdx];

  const handleSelect = (optIdx: number) => {
    if (isRevealed) return;
    setSelectedAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }));
    // Auto-reveal on select for practice mode
    setRevealedQuestions((prev) => ({ ...prev, [currentIdx]: true }));
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setRevealedQuestions({});
    setCurrentIdx(0);
  };

  const answeredTotal = Object.keys(selectedAnswers).length;
  let correctTotal = 0;
  questions.forEach((q, idx) => {
    if (selectedAnswers[idx] === q.correctIndex) {
      correctTotal++;
    }
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <MainNavbar />

      {/* Header Banner */}
      <section className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white py-8 px-4 sm:px-6 lg:px-8 border-b border-blue-950">
        <div className="max-w-4xl mx-auto">
          <div className="mb-3">
            <Link
              href="/general-knowledge"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-200 hover:text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to GK Catalog
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 bg-amber-950/60 border border-amber-700/60 px-2.5 py-0.5 rounded-full">
                Practice Mode • {category.difficulty || "Moderate"}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                {category.name}
              </h1>
              <p className="text-xs sm:text-sm text-blue-100/90 mt-1">{category.description}</p>
            </div>

            <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 text-center">
              <div className="text-[11px] text-blue-200 font-medium">Domain Score</div>
              <div className="text-xl font-black text-white">
                {correctTotal} <span className="text-xs font-normal text-blue-200">/ {questions.length}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8">
        {/* Progress Pills */}
        <div className="flex items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-2">
            {questions.map((_, idx) => {
              const isAnswered = selectedAnswers[idx] !== undefined;
              const isCorrect = selectedAnswers[idx] === questions[idx].correctIndex;
              const isCurrent = idx === currentIdx;

              let pillColor = "bg-slate-200 text-slate-600";
              if (isAnswered) {
                pillColor = isCorrect
                  ? "bg-emerald-600 text-white font-bold"
                  : "bg-rose-600 text-white font-bold";
              }

              return (
                <button
                  key={idx}
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-8 h-8 rounded-xl text-xs font-bold transition flex items-center justify-center ${pillColor} ${
                    isCurrent ? "ring-2 ring-blue-500 ring-offset-2 scale-105" : ""
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restart Category
          </button>
        </div>

        {/* Question Card */}
        {currentQ ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="text-xs text-slate-400 font-medium">Single Choice Practice</span>
            </div>

            <h2 className="text-base sm:text-lg md:text-xl font-bold text-slate-900 mb-6 leading-relaxed">
              {currentQ.questionText || currentQ.question}
            </h2>

            {/* Options List */}
            <div className="space-y-3 mb-6">
              {currentQ.options.map((option, optIdx) => {
                const isSelected = selectedOpt === optIdx;
                const isCorrect = optIdx === currentQ.correctIndex;

                let optStyle = "border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800";
                if (isRevealed) {
                  if (isCorrect) {
                    optStyle = "bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-2 ring-emerald-300";
                  } else if (isSelected && !isCorrect) {
                    optStyle = "bg-rose-50 border-rose-400 text-rose-950 ring-1 ring-rose-300";
                  } else {
                    optStyle = "opacity-50 border-slate-200 text-slate-500";
                  }
                }

                return (
                  <div
                    key={optIdx}
                    onClick={() => handleSelect(optIdx)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${optStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border border-current shrink-0">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="text-sm font-medium leading-relaxed">{option}</span>
                    </div>

                    {isRevealed && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    )}
                    {isRevealed && isSelected && !isCorrect && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Explanation box after answer is picked */}
            {isRevealed && (
              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs sm:text-sm text-blue-950 mb-6 animate-in fade-in duration-300">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-bold text-blue-900">Pedagogical Explanation: </strong>
                    {currentQ.explanation}
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Nav */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((p) => p - 1)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              <button
                disabled={currentIdx === questions.length - 1}
                onClick={() => setCurrentIdx((p) => p + 1)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : null}
      </main>

      <MainFooter />
    </div>
  );
}
