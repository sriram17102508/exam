import React from "react";
import Link from "next/link";
import { EducationalCategory } from "@/types";
import {
  Atom,
  Sparkles,
  Trees,
  HeartPulse,
  Cpu,
  Compass,
  Hourglass,
  BookOpen,
  Calculator,
  Lightbulb,
  ArrowRight,
} from "lucide-react";

interface CategoryCardProps {
  category: EducationalCategory;
}

export function CategoryCard({ category }: CategoryCardProps) {
  // Map icon name to Lucide icon
  const getIcon = (name: string) => {
    switch (name) {
      case "Atom":
        return <Atom className="w-7 h-7" />;
      case "Sparkles":
        return <Sparkles className="w-7 h-7" />;
      case "Trees":
        return <Trees className="w-7 h-7" />;
      case "HeartPulse":
        return <HeartPulse className="w-7 h-7" />;
      case "Cpu":
        return <Cpu className="w-7 h-7" />;
      case "Compass":
        return <Compass className="w-7 h-7" />;
      case "Hourglass":
        return <Hourglass className="w-7 h-7" />;
      case "BookOpen":
        return <BookOpen className="w-7 h-7" />;
      case "Calculator":
        return <Calculator className="w-7 h-7" />;
      case "Lightbulb":
      default:
        return <Lightbulb className="w-7 h-7" />;
    }
  };

  return (
    <div className="group relative bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden">
      {/* Decorative top accent gradient */}
      <div className={`absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${category.imageBg}`} />

      <div>
        {/* Icon & Article Count Pill */}
        <div className="flex items-start justify-between mb-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-110"
            style={{ backgroundColor: category.color }}
          >
            {getIcon(category.iconName)}
          </div>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
            {category.articleCount} Articles
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="text-xl font-extrabold text-[#24354B] font-child mb-2 group-hover:text-[#3478D4] transition-colors">
          {category.name}
        </h3>
        <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed mb-6">
          {category.description}
        </p>
      </div>

      {/* Explore Button */}
      <Link
        href={`/categories#${category.slug}`}
        className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl text-xs font-bold text-[#3478D4] bg-blue-50/70 hover:bg-blue-100 transition-colors group-hover:bg-[#3478D4] group-hover:text-white"
      >
        <span>Explore Topic</span>
        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}
