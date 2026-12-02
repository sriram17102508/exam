"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { TNPSC_MOCK_TESTS, MockTestItem, Question, generateTestQuestions } from "@/data/tnpsc-tests";
import { useStore } from "@/lib/store";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Flag,
  RotateCcw,
  Send,
  ArrowLeft,
  Award,
  BarChart2,
  Check,
  X,
  BookOpen,
  Languages,
  Percent,
  Sparkles,
} from "lucide-react";

export default function MockTestRunnerPage() {
  const params = useParams();
  const testId = (params?.id as string) || "";
  const router = useRouter();
  const { currentUser, isAuthenticated } = useStore();

  // Load test from local data or generate fallback test (detecting 50 vs 100 marks)
  const is50M = testId.includes("50") || testId.includes("short");
  const matchedTest: MockTestItem =
    TNPSC_MOCK_TESTS.find((t) => t.id === testId || t.slug === testId) || {
      id: testId || (is50M ? "test-short-50" : "test-full-100"),
      slug: testId || (is50M ? "short-50m" : "full-100m"),
      title: is50M
        ? "TNPSC 50 Marks Rapid Practice Test"
        : "TNPSC General Studies & Aptitude Full Model Examination",
      tamilTitle: is50M
        ? "டி.என்.பி.எஸ்.சி 50 மதிப்பெண்கள் மாதிரித் தேர்வு"
        : "டி.என்.பி.எஸ்.சி 100 மதிப்பெண்கள் முழு மாதிரித் தேர்வு",
      category: is50M ? "short" : "groups",
      badge: is50M ? "Short Test (50 Marks)" : "Full Length 100M",
      examTarget: "TNPSC Group 1, 2, 4",
      durationMinutes: is50M ? 45 : 90,
      totalMarks: is50M ? 50 : 100,
      totalQuestions: is50M ? 50 : 100,
      instructions: [
        `${is50M ? "50" : "100"} Questions covering General Studies, Tamil Nadu History, and Aptitude.`,
        `${is50M ? "45" : "90"} Minutes countdown timer with autosave.`,
        "Immediate score calculation and question review upon submission."
      ],
      questions: generateTestQuestions(is50M ? 50 : 100),
    };

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [markedForReview, setMarkedForReview] = useState<number[]>([]);
  const [isTamilMode, setIsTamilMode] = useState(false);

  // Timer in seconds
  const [timeLeft, setTimeLeft] = useState<number>(matchedTest.durationMinutes * 60);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [filterReview, setFilterReview] = useState<"all" | "incorrect" | "correct" | "unanswered">("all");
  const [sralyaReport, setSralyaReport] = useState<any>(null);

  const questions = matchedTest.questions;
  const currentQuestion: Question = questions[currentIndex] || questions[0];

  // Timer countdown
  useEffect(() => {
    if (isSubmitted) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinalSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isSubmitted]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSelectOption = (optionIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIndex,
    }));
  };

  const handleClearAnswer = () => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => {
      const copy = { ...prev };
      delete copy[currentIndex];
      return copy;
    });
  };

  const handleToggleReview = () => {
    if (isSubmitted) return;
    setMarkedForReview((prev) =>
      prev.includes(currentIndex)
        ? prev.filter((i) => i !== currentIndex)
        : [...prev, currentIndex]
    );
  };

  // Submit test calculations
  const answeredCount = Object.keys(selectedAnswers).length;
  const unansweredCount = questions.length - answeredCount;
  const reviewCount = markedForReview.length;

  const calculateScore = () => {
    let correct = 0;
    let incorrect = 0;

    questions.forEach((q, idx) => {
      const userChoice = selectedAnswers[idx];
      if (userChoice !== undefined) {
        if (userChoice === q.correctAnswer) {
          correct += 1;
        } else {
          incorrect += 1;
        }
      }
    });

    const score = correct;
    const percentage = Math.round((correct / questions.length) * 100);
    return { correct, incorrect, unanswered: unansweredCount, score, percentage };
  };

  const results = calculateScore();

  const handleFinalSubmit = async () => {
    if (isSubmitted) return;
    setShowConfirmModal(false);
    setIsSubmitted(true);

    const timeSpentSeconds = Math.max(1, matchedTest.durationMinutes * 60 - timeLeft);

    // Build subject-wise breakdown for Sralya rule-based evaluation
    const subStats: Record<string, { total: number; correct: number; incorrect: number; unanswered: number }> = {};
    questions.forEach((q, idx) => {
      const subName = q.subject || "General Studies";
      if (!subStats[subName]) {
        subStats[subName] = { total: 0, correct: 0, incorrect: 0, unanswered: 0 };
      }
      subStats[subName].total += 1;
      const choice = selectedAnswers[idx];
      if (choice === undefined) {
        subStats[subName].unanswered += 1;
      } else if (choice === q.correctAnswer) {
        subStats[subName].correct += 1;
      } else {
        subStats[subName].incorrect += 1;
      }
    });

    const subjectBreakdown = Object.entries(subStats).map(([subject, st]) => ({
      subject,
      total: st.total,
      correct: st.correct,
      incorrect: st.incorrect,
      unanswered: st.unanswered,
      accuracyPercent: st.total > 0 ? Math.round((st.correct / st.total) * 1000) / 10 : 0,
    }));

    // Save attempt to localStorage
    if (typeof window !== "undefined") {
      const record = {
        testId: matchedTest.id,
        testTitle: matchedTest.title,
        date: new Date().toLocaleDateString(),
        score: results.correct,
        totalQuestions: questions.length,
        percentage: results.percentage,
        timeSpentSeconds,
      };
      try {
        const existing = JSON.parse(localStorage.getItem("studycenter_mock_results") || "[]");
        localStorage.setItem("studycenter_mock_results", JSON.stringify([record, ...existing]));
      } catch {}
    }

    // Persist backend test attempt & generate Sralya AI evaluation report for authenticated user
    if (isAuthenticated && currentUser?.role === "user" && currentUser?.id) {
      try {
        const res = await fetch("/api/sralya", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "evaluate_test",
            testId: matchedTest.id,
            testTitle: matchedTest.title,
            userId: currentUser.id,
            userName: currentUser.name,
            totalQuestions: questions.length,
            totalMarks: matchedTest.totalMarks || questions.length,
            marksObtained: results.score,
            percentage: results.percentage,
            correctCount: results.correct,
            incorrectCount: results.incorrect,
            unansweredCount: results.unanswered,
            markedForReviewCount: markedForReview.length,
            timeSpentSeconds,
            subjectBreakdown,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.report) setSralyaReport(data.report);
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent("studycenter:sralya-updated", { detail: { report: data.report } }));
          }
        }
      } catch {}
    }
  };

  const handleReattempt = () => {
    setSelectedAnswers({});
    setMarkedForReview([]);
    setCurrentIndex(0);
    setTimeLeft(matchedTest.durationMinutes * 60);
    setIsSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800">
      {/* Test Room Top Header */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white px-4 sm:px-6 py-3 border-b border-slate-800 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <Link
            href="/mock-tests"
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Exit Test"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-bold text-xs sm:text-sm text-white truncate max-w-[200px] sm:max-w-md">
              {matchedTest.title}
            </h1>
            <span className="text-[10px] text-blue-300 font-mono">
              Question {currentIndex + 1} of {questions.length} &bull; {currentQuestion?.subject}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Language Toggle */}
          <button
            type="button"
            onClick={() => setIsTamilMode(!isTamilMode)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-blue-300 border border-slate-700 transition-colors"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{isTamilMode ? "English" : "தமிழ்"}</span>
          </button>

          {/* Countdown Clock */}
          {!isSubmitted && (
            <div
              className={`flex items-center gap-1.5 font-mono text-xs sm:text-sm font-bold px-3 py-1.5 rounded-xl border ${
                timeLeft < 300
                  ? "bg-rose-950 text-rose-300 border-rose-700 animate-pulse"
                  : "bg-slate-800 text-emerald-400 border-slate-700"
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatTimer(timeLeft)}</span>
            </div>
          )}

          {!isSubmitted ? (
            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all"
            >
              Submit Test
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReattempt}
              className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Re-attempt</span>
            </button>
          )}
        </div>
      </header>

      {/* ========================================================================= */}
      {/* POST-SUBMISSION RESULTS VIEW                                              */}
      {/* ========================================================================= */}
      {isSubmitted ? (
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in-50 duration-200">
          {/* Performance Overview Banner */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4 text-center sm:text-left">
                <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center font-black text-2xl border border-blue-200 shrink-0">
                  <Award className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    Test Completed &bull; Performance Report
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                    Your Score: {results.correct} / {questions.length}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Accuracy: <strong>{results.percentage}%</strong> &bull; Examination standard: TNPSC Official Pattern
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleReattempt}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Re-attempt</span>
                </button>
                <Link
                  href="/mock-tests"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
                >
                  All Mock Tests &rarr;
                </Link>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-center">
                <span className="text-[11px] font-bold text-emerald-700 uppercase block">Correct</span>
                <span className="text-2xl font-black text-emerald-800">{results.correct}</span>
              </div>
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 text-center">
                <span className="text-[11px] font-bold text-rose-700 uppercase block">Incorrect</span>
                <span className="text-2xl font-black text-rose-800">{results.incorrect}</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[11px] font-bold text-slate-600 uppercase block">Unanswered</span>
                <span className="text-2xl font-black text-slate-700">{results.unanswered}</span>
              </div>
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100 text-center">
                <span className="text-[11px] font-bold text-indigo-700 uppercase block">Percentage</span>
                <span className="text-2xl font-black text-indigo-800">{results.percentage}%</span>
              </div>
            </div>

            {sralyaReport && (
              <div className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-violet-50 via-purple-50 to-indigo-50 border border-purple-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-purple-900 font-bold text-sm">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span>Sralya AI End-of-Test Evaluation Report Generated</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("studycenter:sralya-open", { detail: { tab: "reports" } })
                      )
                    }
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold shadow-xs hover:opacity-95"
                  >
                    Open in Sralya AI Dashboard &rarr;
                  </button>
                </div>
                <p className="text-xs text-slate-700">{sralyaReport.performanceSummary}</p>
                {Array.isArray(sralyaReport.improvementSuggestions) && sralyaReport.improvementSuggestions.length > 0 && (
                  <ul className="list-disc pl-5 text-xs text-purple-900 space-y-0.5">
                    {sralyaReport.improvementSuggestions.map((s: string, idx: number) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Solution & Answer Key Review Header */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-black text-slate-900">
                Detailed Solutions &amp; Explanations Key
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Review your selections against the official correct answers with textbook explanations.
              </p>
            </div>

            {/* Review Filter Tabs */}
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 text-xs font-bold">
              {[
                { key: "all", label: "All Questions" },
                { key: "incorrect", label: `Incorrect (${results.incorrect})` },
                { key: "correct", label: `Correct (${results.correct})` },
                { key: "unanswered", label: `Unanswered (${results.unanswered})` },
              ].map((rf) => (
                <button
                  key={rf.key}
                  onClick={() => setFilterReview(rf.key as any)}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    filterReview === rf.key
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {rf.label}
                </button>
              ))}
            </div>
          </div>

          {/* Solutions List */}
          <div className="space-y-4">
            {questions
              .map((q, idx) => ({ q, idx, userAns: selectedAnswers[idx] }))
              .filter(({ q, idx, userAns }) => {
                if (filterReview === "incorrect") return userAns !== undefined && userAns !== q.correctAnswer;
                if (filterReview === "correct") return userAns === q.correctAnswer;
                if (filterReview === "unanswered") return userAns === undefined;
                return true;
              })
              .map(({ q, idx, userAns }) => {
                const isCorrect = userAns === q.correctAnswer;
                const isSkipped = userAns === undefined;

                return (
                  <div
                    key={q.id}
                    className={`bg-white rounded-3xl p-6 border shadow-xs space-y-4 ${
                      isCorrect
                        ? "border-emerald-200"
                        : isSkipped
                        ? "border-slate-200"
                        : "border-rose-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 font-mono text-xs font-bold">
                        Q{idx + 1} &bull; {q.subject}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
                          isCorrect
                            ? "bg-emerald-100 text-emerald-800"
                            : isSkipped
                            ? "bg-slate-100 text-slate-700"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Correct (+1 Mark)
                          </>
                        ) : isSkipped ? (
                          "Unanswered (0 Marks)"
                        ) : (
                          <>
                            <X className="w-3.5 h-3.5" /> Incorrect
                          </>
                        )}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                      {isTamilMode && q.questionTextTamil ? q.questionTextTamil : q.questionText}
                    </h4>

                    {/* Options Review */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {(isTamilMode && q.optionsTamil ? q.optionsTamil : q.options).map((opt, oIdx) => {
                        const isThisCorrect = oIdx === q.correctAnswer;
                        const isThisUserSelection = userAns === oIdx;

                        let optClass = "bg-slate-50 border-slate-200 text-slate-700";
                        if (isThisCorrect) {
                          optClass = "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold ring-1 ring-emerald-400";
                        } else if (isThisUserSelection && !isThisCorrect) {
                          optClass = "bg-rose-50 border-rose-500 text-rose-900 font-bold ring-1 ring-rose-400";
                        }

                        return (
                          <div
                            key={oIdx}
                            className={`p-3 rounded-2xl border flex items-center justify-between ${optClass}`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full border flex items-center justify-center font-bold text-[11px] shrink-0">
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <span>{opt}</span>
                            </div>
                            {isThisCorrect && (
                              <span className="text-[10px] font-bold text-emerald-700 uppercase">Correct Answer</span>
                            )}
                            {isThisUserSelection && !isThisCorrect && (
                              <span className="text-[10px] font-bold text-rose-700 uppercase">Your Choice</span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Detailed Explanation */}
                    <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-200 text-xs text-slate-700 leading-relaxed">
                      <strong className="text-blue-900 block mb-1">
                        Official TNPSC Solution &amp; Explanation:
                      </strong>
                      {isTamilMode && q.explanationTamil ? q.explanationTamil : q.explanation}
                    </div>
                  </div>
                );
              })}
          </div>
        </main>
      ) : (
        /* ========================================================================= */
        /* ACTIVE TEST ENGINE WORKSPACE                                              */
        /* ========================================================================= */
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-6">
          
          {/* Left: Active Question Area (8 cols) */}
          <div className="flex-1 flex flex-col justify-between bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm min-h-[550px]">
            <div className="space-y-6">
              {/* Question Sub-header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-mono font-bold text-sm flex items-center justify-center">
                    {currentIndex + 1}
                  </span>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {currentQuestion?.subject} {currentQuestion?.topic && `&bull; ${currentQuestion.topic}`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsTamilMode(!isTamilMode)}
                    className="sm:hidden text-xs font-bold text-blue-600 underline"
                  >
                    {isTamilMode ? "English" : "தமிழ்"}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleReview}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      markedForReview.includes(currentIndex)
                        ? "bg-amber-100 text-amber-900 border border-amber-300"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>{markedForReview.includes(currentIndex) ? "Marked" : "Review"}</span>
                  </button>
                </div>
              </div>

              {/* Question Text */}
              <div className="space-y-1">
                <h2 className="text-base sm:text-lg lg:text-xl font-black text-slate-900 leading-relaxed">
                  {isTamilMode && currentQuestion.questionTextTamil
                    ? currentQuestion.questionTextTamil
                    : currentQuestion.questionText}
                </h2>
                {currentQuestion.questionTextTamil && !isTamilMode && (
                  <p className="text-xs text-slate-500 font-medium pt-1">
                    {currentQuestion.questionTextTamil}
                  </p>
                )}
              </div>

              {/* Four Radio Options */}
              <div className="space-y-3 pt-2">
                {(isTamilMode && currentQuestion.optionsTamil
                  ? currentQuestion.optionsTamil
                  : currentQuestion.options
                ).map((opt, oIdx) => {
                  const isSelected = selectedAnswers[currentIndex] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => handleSelectOption(oIdx)}
                      className={`w-full p-4 rounded-2xl border-2 text-left text-xs sm:text-sm font-semibold transition-all flex items-center gap-3.5 ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/80 text-blue-950 ring-2 ring-blue-100"
                          : "border-slate-200 hover:border-slate-300 bg-white text-slate-700"
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center font-bold text-xs shrink-0 ${
                          isSelected
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-300 text-slate-500"
                        }`}
                      >
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Question Navigation Controls */}
            <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs transition-colors ${
                    currentIndex === 0
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  disabled={selectedAnswers[currentIndex] === undefined}
                  onClick={handleClearAnswer}
                  className="px-3 py-2 text-xs font-semibold text-slate-500 hover:text-rose-600 disabled:opacity-40"
                >
                  Clear Choice
                </button>
              </div>

              <div className="flex items-center gap-2">
                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
                  >
                    <span>Save &amp; Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowConfirmModal(true)}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all"
                  >
                    <span>Finish &amp; Submit</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Question Navigation Palette (4 cols) */}
          <div className="w-full lg:w-80 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between shrink-0">
            <div>
              <h3 className="font-black text-sm text-slate-900 mb-3 flex items-center justify-between">
                <span>Question Palette</span>
                <span className="text-xs text-blue-600 font-mono font-bold">
                  {answeredCount}/{questions.length} Done
                </span>
              </h3>

              {/* Status Indicator Legend */}
              <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-600 mb-4 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span>Answered ({answeredCount})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-slate-200" />
                  <span>Unanswered ({unansweredCount})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-amber-400" />
                  <span>Review ({reviewCount})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-blue-600" />
                  <span>Current</span>
                </div>
              </div>

              {/* Numbered Palette Grid */}
              <div className="max-h-64 sm:max-h-80 overflow-y-auto p-1 grid grid-cols-5 gap-2">
                {questions.map((_, qIdx) => {
                  const isAnswered = selectedAnswers[qIdx] !== undefined;
                  const isReview = markedForReview.includes(qIdx);
                  const isCurrent = currentIndex === qIdx;

                  let badgeColor = "bg-slate-100 text-slate-700 hover:bg-slate-200";
                  if (isAnswered && isReview) {
                    badgeColor = "bg-purple-600 text-white font-bold";
                  } else if (isAnswered) {
                    badgeColor = "bg-emerald-600 text-white font-bold";
                  } else if (isReview) {
                    badgeColor = "bg-amber-400 text-slate-900 font-bold";
                  }

                  return (
                    <button
                      key={qIdx}
                      type="button"
                      onClick={() => setCurrentIndex(qIdx)}
                      className={`h-9 rounded-xl text-xs font-mono transition-all flex items-center justify-center ${badgeColor} ${
                        isCurrent ? "ring-2 ring-blue-600 ring-offset-2 scale-105" : ""
                      }`}
                    >
                      {qIdx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit Action CTA */}
            <div className="pt-4 border-t border-slate-100 mt-4">
              <button
                type="button"
                onClick={() => setShowConfirmModal(true)}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs sm:text-sm shadow-md transition-all text-center"
              >
                Submit Examination Now
              </button>
            </div>
          </div>
        </main>
      )}

      {/* SUBMISSION CONFIRMATION MODAL */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-xl font-black text-slate-900">
                Submit Your Examination?
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to conclude this test? Once submitted, your scores and detailed answer key will be evaluated.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Total Questions:</span>
                <span className="font-bold text-slate-900">{questions.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Answered Questions:</span>
                <span className="font-bold text-emerald-700">{answeredCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Unanswered Questions:</span>
                <span className="font-bold text-rose-700">{unansweredCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Marked for Review:</span>
                <span className="font-bold text-amber-700">{reviewCount}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-200">
                <span className="text-slate-500">Time Remaining:</span>
                <span className="font-mono font-bold text-blue-700">{formatTimer(timeLeft)}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
              >
                Return to Test
              </button>
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-sm transition-all"
              >
                Yes, Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
