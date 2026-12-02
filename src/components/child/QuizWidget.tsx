"use client";

import React, { useState } from "react";
import confetti from "canvas-confetti";
import { MOCK_QUIZ_QUESTIONS } from "@/lib/mock-data";
import { CheckCircle2, XCircle, RotateCcw, Award, Sparkles, ArrowRight, HelpCircle } from "lucide-react";
import { useStore } from "@/lib/store";

interface QuizWidgetProps {
  compact?: boolean;
}

export function QuizWidget({ compact = false }: QuizWidgetProps) {
  const { recordQuizResult } = useStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [answersList, setAnswersList] = useState<{ questionId: string; selectedIndex: number; isCorrect: boolean }[]>([]);

  const questions = compact ? MOCK_QUIZ_QUESTIONS.slice(0, 3) : MOCK_QUIZ_QUESTIONS;
  const currentQ = questions[currentIndex];

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    const isCorrect = index === currentQ.correctIndex;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    setAnswersList((prev) => [
      ...prev,
      {
        questionId: currentQ.id,
        selectedIndex: index,
        isCorrect,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsCompleted(true);
      const finalScore = score + (selectedOption === currentQ.correctIndex ? 0 : 0);
      const percentage = Math.round((score / questions.length) * 100);

      // Record to store
      recordQuizResult({
        score,
        total: questions.length,
        percentage,
        answers: answersList,
        completedAt: new Date().toISOString(),
      });

      // Trigger celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    }
  };

  const handleRetry = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsCompleted(false);
    setAnswersList([]);
  };

  if (isCompleted) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="bg-white rounded-3xl p-8 border border-blue-100 shadow-md text-center max-w-xl mx-auto">
        <div className="w-20 h-20 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4 animate-bounce">
          <Award className="w-10 h-10" />
        </div>
        <h3 className="text-2xl font-black text-[#24354B] font-child mb-2">
          Quiz Completed!
        </h3>
        <p className="text-sm text-slate-600 mb-6">
          Great effort exploring and testing your knowledge today!
        </p>

        {/* Score Display */}
        <div className="p-6 rounded-2xl bg-blue-50/70 border border-blue-100 mb-6 flex items-center justify-around">
          <div>
            <div className="text-4xl font-black text-[#3478D4]">{score} / {questions.length}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Correct Answers</div>
          </div>
          <div className="h-10 w-px bg-blue-200" />
          <div>
            <div className="text-4xl font-black text-emerald-600">{percentage}%</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Accuracy</div>
          </div>
        </div>

        <button
          onClick={handleRetry}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#3478D4] hover:bg-blue-600 text-white font-bold text-sm shadow transition-all hover:scale-105"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Try Again</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-blue-100 shadow-md max-w-2xl mx-auto">
      {/* Progress Header */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
            <Sparkles className="w-4 h-4" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Question {currentIndex + 1} of {questions.length}
          </span>
        </div>
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
          Category: {currentQ.category}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 h-2 rounded-full mb-6 overflow-hidden">
        <div
          className="bg-[#3478D4] h-full transition-all duration-300 rounded-full"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Text */}
      <h3 className="text-xl sm:text-2xl font-black text-[#24354B] font-child mb-6 leading-snug">
        {currentQ.question}
      </h3>

      {/* Options List */}
      <div className="space-y-3 mb-6">
        {currentQ.options.map((option, idx) => {
          let optionStyle = "border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 text-slate-700";
          if (isAnswered) {
            if (idx === currentQ.correctIndex) {
              optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold ring-2 ring-emerald-200";
            } else if (idx === selectedOption) {
              optionStyle = "border-rose-400 bg-rose-50 text-rose-800 font-medium";
            } else {
              optionStyle = "border-slate-100 opacity-50 text-slate-400";
            }
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelectOption(idx)}
              disabled={isAnswered}
              className={`w-full p-4 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${optionStyle}`}
            >
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-sm sm:text-base font-medium">{option}</span>
              </div>

              {isAnswered && idx === currentQ.correctIndex && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              )}
              {isAnswered && idx === selectedOption && idx !== currentQ.correctIndex && (
                <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Answer Feedback Explanation */}
      {isAnswered && (
        <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-100 mb-6 animate-in fade-in duration-200">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-blue-900">
            <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold">
                {selectedOption === currentQ.correctIndex ? "🎉 Awesome! That's correct!" : "💡 Good try! Here's the fact:"}
              </strong>{" "}
              {currentQ.explanation}
            </div>
          </div>
        </div>
      )}

      {/* Next Question CTA */}
      {isAnswered && (
        <div className="flex justify-end">
          <button
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#3478D4] hover:bg-blue-600 text-white font-bold text-sm shadow transition-all hover:scale-105"
          >
            <span>{currentIndex + 1 === questions.length ? "Finish Quiz" : "Next Question"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
