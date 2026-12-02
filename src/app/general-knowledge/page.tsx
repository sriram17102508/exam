"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { TNPSC_GK_QUESTIONS, GKQuestion } from "@/data/tnpsc-gk";
import {
  Compass,
  Search,
  CheckCircle2,
  HelpCircle,
  Award,
  Layers,
  ArrowRight,
  BookOpen,
  Sparkles,
  Check,
  X,
  Languages,
  Filter,
  CheckCircle,
  RotateCcw,
  AlertCircle,
} from "lucide-react";

export default function GeneralKnowledgePage() {
  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("All");
  const [isTamilMode, setIsTamilMode] = useState(false);

  // User practice state: questionId -> selectedOption (0, 1, 2, 3)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  // Load completed questions from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("studycenter_gk_completed");
      if (saved) {
        try {
          setCompletedIds(JSON.parse(saved));
        } catch { }
      }
    }
  }, []);

  const subjects = [
    "All",
    "Tamil Nadu History and Culture",
    "Indian Polity",
    "Indian History",
    "Geography",
    "Indian Economy",
    "General Science",
  ];

  const filteredQuestions = TNPSC_GK_QUESTIONS.filter((q) => {
    const matchesSubject = selectedSubject === "All" || q.subject === selectedSubject;
    const matchesDiff = selectedDifficulty === "All" || q.difficulty === selectedDifficulty;
    const matchesSearch =
      q.questionEn.toLowerCase().includes(search.toLowerCase()) ||
      q.questionTa.toLowerCase().includes(search.toLowerCase()) ||
      q.topic.toLowerCase().includes(search.toLowerCase());
    return matchesSubject && matchesDiff && matchesSearch;
  });

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIdx,
    }));

    if (!completedIds.includes(questionId)) {
      const next = [...completedIds, questionId];
      setCompletedIds(next);
      if (typeof window !== "undefined") {
        localStorage.setItem("studycenter_gk_completed", JSON.stringify(next));
      }
    }
  };

  const handleResetPractice = () => {
    if (confirm("Reset practice answers for these questions?")) {
      setSelectedAnswers({});
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <MainNavbar />

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0F1E36] via-[#172E54] to-[#1E3A8A] text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold tracking-wide uppercase backdrop-blur-sm">
            <Compass className="w-4 h-4 text-emerald-400" />
            Bilingual TNPSC General Knowledge Bank
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
            Bilingual General Knowledge Question Bank
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-blue-100/90 max-w-3xl mx-auto font-normal leading-relaxed">
            Practice high-frequency GK questions with English and Tamil language toggles, topic filters, instant answer validation, and verified textbook explanations.
          </p>

          {/* Search Box */}
          <div className="max-w-xl mx-auto relative pt-4">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 mt-2" />
            <input
              type="text"
              placeholder="Search by topic, keyword, or Tamil term (e.g., கீழடி, Polity, Chola)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium shadow-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">

        {/* Controls Bar: Filters & Language Switch */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-200 shadow-xs">
          {/* Subject Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto">
            {subjects.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${selectedSubject === sub
                  ? "bg-[#17345C] text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
              >
                {sub}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full lg:w-auto justify-between lg:justify-end">
            {/* Difficulty Filter */}
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            {/* Language Toggle Button */}
            <button
              type="button"
              onClick={() => setIsTamilMode(!isTamilMode)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 font-bold text-xs transition-colors"
            >
              <Languages className="w-3.5 h-3.5 text-blue-600" />
              <span>{isTamilMode ? "View in English" : "தமிழில் பார்க்க"}</span>
            </button>
          </div>
        </div>

        {/* Status Count Banner */}
        <div className="flex items-center justify-between text-xs text-slate-500 px-2">
          <span>
            Showing <strong>{filteredQuestions.length}</strong> questions &bull; Completed: <strong>{completedIds.length}</strong>
          </span>
          {Object.keys(selectedAnswers).length > 0 && (
            <button
              type="button"
              onClick={handleResetPractice}
              className="text-rose-600 font-semibold hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Choices</span>
            </button>
          )}
        </div>

        {/* Questions List */}
        <div className="space-y-6">
          {filteredQuestions.map((q, idx) => {
            const userChoice = selectedAnswers[q.id];
            const hasAnswered = userChoice !== undefined;
            const isCorrect = userChoice === q.correctAnswer;

            const qText = isTamilMode ? q.questionTa : q.questionEn;
            const qOptions = isTamilMode ? q.optionsTa : q.optionsEn;
            const qExpl = isTamilMode ? q.explanationTa : q.explanationEn;

            return (
              <div
                key={q.id}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4 hover:border-blue-200 transition-colors"
              >
                {/* Question Header Meta */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center font-mono">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-500 uppercase">
                      {q.subject} &bull; {q.topic}
                    </span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${q.difficulty === "Easy"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : q.difficulty === "Medium"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}
                  >
                    {q.difficulty}
                  </span>
                </div>

                {/* Question Statement */}
                <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                  {qText}
                </h3>
                {isTamilMode ? (
                  <p className="text-xs text-slate-400 font-medium">{q.questionEn}</p>
                ) : (
                  <p className="text-xs text-slate-400 font-medium">{q.questionTa}</p>
                )}

                {/* Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {qOptions.map((opt, oIdx) => {
                    const isSelected = userChoice === oIdx;
                    const isRightAnswer = oIdx === q.correctAnswer;

                    let btnStyle = "bg-slate-50/80 border-slate-200 text-slate-700 hover:border-slate-300";
                    if (hasAnswered) {
                      if (isRightAnswer) {
                        btnStyle = "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold ring-1 ring-emerald-400";
                      } else if (isSelected && !isRightAnswer) {
                        btnStyle = "bg-rose-50 border-rose-500 text-rose-900 font-bold ring-1 ring-rose-400";
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handleSelectOption(q.id, oIdx)}
                        className={`p-3.5 rounded-2xl border text-left text-xs font-medium transition-all flex items-center justify-between ${btnStyle}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold shrink-0">
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <span>{opt}</span>
                        </div>
                        {hasAnswered && isRightAnswer && (
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {hasAnswered && isSelected && !isRightAnswer && (
                          <X className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Answer and Explanation Box (Shown once attempted) */}
                {hasAnswered && (
                  <div
                    className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-1 animate-in fade-in-50 duration-150 ${isCorrect
                      ? "bg-emerald-50/80 border-emerald-200 text-emerald-950"
                      : "bg-blue-50/80 border-blue-200 text-blue-950"
                      }`}
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Correct Answer! (+1 Mark)</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-4 h-4 text-rose-600" />
                          <span>Incorrect. Correct Option: {String.fromCharCode(65 + q.correctAnswer)} - {qOptions[q.correctAnswer]}</span>
                        </>
                      )}
                    </div>
                    <p className="text-slate-600 pt-1">
                      <strong>Explanation:</strong> {qExpl}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      <MainFooter />
    </div>
  );
}
