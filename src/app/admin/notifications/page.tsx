"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Info,
  Clock,
  Trash2,
  UserCheck,
} from "lucide-react";

export default function NotificationsCenterPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStore();
  const [filter, setFilter] = useState<string>("all");

  const filteredNotifs = notifications.filter((n) => {
    if (filter === "unread") return !n.read;
    if (filter === "alert") return n.type === "alert";
    if (filter === "session") return n.type === "session";
    return true;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case "session":
        return <Radio className="w-4 h-4 text-emerald-600" />;
      case "alert":
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case "info":
      default:
        return <Info className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
            Notifications Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            System alerts, check-in prompts, and hardware telemetry notices.
          </p>
        </div>

        <button
          onClick={() => markAllNotificationsRead()}
          className="text-xs font-bold text-blue-600 hover:text-blue-800"
        >
          Mark all as read
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {["all", "unread", "alert", "session"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
              filter === f
                ? "bg-[#17345C] text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifs.length > 0 ? (
          filteredNotifs.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                n.read
                  ? "bg-white border-slate-200 text-slate-600"
                  : "bg-blue-50/70 border-blue-200 text-slate-900 shadow-xs"
              }`}
            >
              <div className="p-2.5 rounded-xl bg-white border border-slate-100 shadow-xs shrink-0">
                {getIcon(n.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-sm text-slate-900">{n.title}</h4>
                  <span className="text-[11px] text-slate-400 font-mono">{n.timestamp}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
                {n.link && (
                  <Link
                    href={n.link}
                    onClick={(e) => {
                      e.stopPropagation();
                      markNotificationRead(n.id);
                    }}
                    className="inline-flex items-center gap-1 mt-2 text-xs font-bold text-blue-600 hover:text-blue-800"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Open User Account</span>
                  </Link>
                )}
              </div>

              {!n.read && (
                <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-2" />
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 text-slate-400 text-xs">
            No notifications in this view.
          </div>
        )}
      </div>
    </div>
  );
}
