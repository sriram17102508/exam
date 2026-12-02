"use client";

import React from "react";
import Link from "next/link";
import { EducationalArticle } from "@/types";
import { Clock, Eye, Heart, ArrowRight } from "lucide-react";

interface ArticleCardProps {
  article: EducationalArticle;
}

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <article className="group bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden">
      {/* Article Header / Tag Banner */}
      <div className={`p-6 ${article.coverColor} transition-colors group-hover:brightness-95`}>
        <div className="flex items-center justify-between text-xs font-bold mb-2">
          <span className="uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/70 backdrop-blur-xs">
            {article.categoryName}
          </span>
          <span className="flex items-center gap-1 opacity-90">
            <Clock className="w-3.5 h-3.5" />
            {article.readTime}
          </span>
        </div>
        <h3 className="text-lg font-black tracking-tight leading-snug line-clamp-2 mt-2">
          {article.title}
        </h3>
      </div>

      {/* Body Content */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
            {article.summary}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-6">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Footer info & Read CTA */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {article.views}
            </span>
            <span className="flex items-center gap-1">
              <Heart className="w-3.5 h-3.5" />
              {article.likes}
            </span>
          </div>

          <Link
            href={`/study-resources#${article.slug}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 group-hover:text-blue-800 group-hover:translate-x-1 transition-all"
          >
            <span>Read Article</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
