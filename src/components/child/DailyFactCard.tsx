"use client";

import React, { useState } from "react";
import { DailyFact } from "@/types";
import { Bookmark, Heart, Sparkles, Check, Share2, Info } from "lucide-react";
import { useStore } from "@/lib/store";

interface DailyFactCardProps {
  fact: DailyFact;
  featured?: boolean;
}

export function DailyFactCard({ fact, featured = false }: DailyFactCardProps) {
  const { bookmarkedFacts, toggleBookmarkFact } = useStore();
  const isBookmarked = bookmarkedFacts.includes(fact.id);
  const [likes, setLikes] = useState(fact.likes);
  const [hasLiked, setHasLiked] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleLike = () => {
    if (hasLiked) {
      setLikes((prev) => prev - 1);
      setHasLiked(false);
    } else {
      setLikes((prev) => prev + 1);
      setHasLiked(true);
    }
  };

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(`Did you know? ${fact.title}: ${fact.fact} (Via Study Center Learning)`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className={`relative bg-white rounded-3xl p-6 sm:p-7 border border-blue-100 shadow-sm transition-all duration-300 hover:shadow-lg ${
        featured ? "bg-gradient-to-br from-white via-blue-50/30 to-amber-50/20 ring-2 ring-blue-200" : ""
      }`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100/70 text-blue-800">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            {fact.category}
          </span>
          {featured && (
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
              Fact of the Day
            </span>
          )}
        </div>

        {/* Action icons: Bookmark & Share */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleShare}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title="Share Fact"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => toggleBookmarkFact(fact.id)}
            className={`p-2 rounded-xl transition-all ${
              isBookmarked
                ? "text-amber-500 bg-amber-50 hover:bg-amber-100"
                : "text-slate-400 hover:text-amber-500 hover:bg-slate-100"
            }`}
            title={isBookmarked ? "Remove Bookmark" : "Save Fact"}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-amber-500" : ""}`} />
          </button>
        </div>
      </div>

      {/* Title & Fact Content */}
      <h3 className="text-xl font-black text-[#24354B] font-child mb-3 leading-snug">
        {fact.title}
      </h3>
      <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 font-medium">
        {fact.fact}
      </p>

      {/* Fun Tip Accordion / Toggle */}
      {showTip && (
        <div className="mb-5 p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-900 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold">Did you know?</strong> {fact.funTip}
            </div>
          </div>
        </div>
      )}

      {/* Footer Info & Interactions */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all ${
              hasLiked
                ? "text-rose-600 bg-rose-50"
                : "text-slate-600 hover:text-rose-500 hover:bg-slate-50"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${hasLiked ? "fill-rose-500" : ""}`} />
            <span>{likes}</span>
          </button>

          <button
            onClick={() => setShowTip(!showTip)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline px-2 py-1"
          >
            {showTip ? "Hide Tip" : "Curious Tip &bull;"}
          </button>
        </div>

        <div className="text-[11px] text-slate-400 font-medium">
          Source: {fact.verifiedBy}
        </div>
      </div>
    </div>
  );
}
