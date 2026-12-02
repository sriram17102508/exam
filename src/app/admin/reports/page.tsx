"use client";

import React, { useState } from "react";
import {
  BarChart3,
  TrendingUp,
  ShieldCheck,
  Clock,
  Award,
  CheckCircle2,
  Calendar,
  Download,
  BookOpen,
} from "lucide-react";

export default function ReportsAndAnalyticsPage() {
  const [timeRange, setTimeRange] = useState("month");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
            Safety Reports & Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Aggregated telemetry, safe-zone transit metrics, and educational engagement summaries.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-xs focus:outline-none"
          >
            <option value="week">Past 7 Days</option>
            <option value="month">Current Month (November 2026)</option>
            <option value="quarter">Q4 2026</option>
          </select>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Check-ins</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">48</span>
            <span className="text-xs font-bold text-emerald-600">+12% vs last mo</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Avg duration: 8.4 mins</p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Safe Zone Adherence</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-600">99.4%</span>
            <span className="text-xs font-bold text-emerald-600">&bull; Excellent</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">1 minor perimeter alert resolved</p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Incident Resolution</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-blue-600">100%</span>
            <span className="text-xs font-bold text-blue-600">Zero Unaddressed</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Avg response: 4.2 mins</p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Learning Quizzes Taken</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-500">34</span>
            <span className="text-xs font-bold text-amber-600">Active Learners</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Average score: 86%</p>
        </div>
      </div>

      {/* Visual Chart Bars (Simulated responsive charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Check-in Frequency */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
            <div>
              <h3 className="font-extrabold text-base text-slate-900">Check-in Sessions Per Day</h3>
              <p className="text-xs text-slate-500">Daily authorized visual check-in distribution</p>
            </div>
            <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded">
              Avg 6 / day
            </span>
          </div>

          {/* Bar Chart Representation */}
          <div className="h-56 flex items-end justify-between gap-3 pt-6">
            {[
              { day: "Mon", count: 8, height: "70%" },
              { day: "Tue", count: 6, height: "55%" },
              { day: "Wed", count: 9, height: "80%" },
              { day: "Thu", count: 7, height: "65%" },
              { day: "Fri", count: 11, height: "95%" },
              { day: "Sat", count: 4, height: "35%" },
              { day: "Sun", count: 3, height: "25%" },
            ].map((col) => (
              <div key={col.day} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-[11px] font-bold text-slate-600">{col.count}</span>
                <div
                  className="w-full rounded-t-xl bg-gradient-to-t from-blue-600 to-indigo-500 hover:brightness-110 transition-all"
                  style={{ height: col.height }}
                />
                <span className="text-xs font-bold text-slate-400 mt-1">{col.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Learning Topic Engagement */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
            <div>
              <h3 className="font-extrabold text-base text-slate-900">Child Educational Topic Interest</h3>
              <p className="text-xs text-slate-500">Most explored topics by family children</p>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded">
              High Curiosity
            </span>
          </div>

          <div className="space-y-4">
            {[
              { topic: "Space & Astronomy", pct: 88, color: "bg-indigo-600" },
              { topic: "Animals & Nature", pct: 76, color: "bg-emerald-600" },
              { topic: "Science & Physics", pct: 64, color: "bg-blue-600" },
              { topic: "Human Body & Health", pct: 52, color: "bg-rose-500" },
              { topic: "Technology & Coding", pct: 44, color: "bg-amber-500" },
            ].map((item) => (
              <div key={item.topic}>
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span className="text-slate-800">{item.topic}</span>
                  <span className="text-slate-500">{item.pct}% explored</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`${item.color} h-full rounded-full transition-all duration-500`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
