"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Search,
  Plus,
  Shield,
  Video,
  CheckCircle2,
  AlertTriangle,
  Menu,
  ChevronDown,
  Check,
  UserCheck,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { UserRole } from "@/types";

interface AdminHeaderProps {
  onToggleSidebar?: () => void;
  onOpenCreateSession?: () => void;
}

export function AdminHeader({ onToggleSidebar, onOpenCreateSession }: AdminHeaderProps) {
  const { currentUser, switchRole, notifications, markNotificationRead, markAllNotificationsRead, activeSession } = useStore();
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [currentRole, setCurrentRole] = useState<"operator" | "super_admin">("super_admin");

  const unreadNotifs = notifications.filter((n) => !n.read);

  const handleRoleSelect = (role: "operator" | "super_admin") => {
    setCurrentRole(role);
    setShowRoleMenu(false);
    switchRole(role === "super_admin" ? "super_admin" : "operator");
  };

  return (
    <header className="h-[72px] bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 font-sans shadow-xs">
      {/* Left: Mobile hamburger & Global search */}
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl"
            aria-label="Toggle Navigation Drawer"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="relative hidden sm:block w-64 md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search accounts, devices, mock tests..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Right: Live Proctoring, Role Selector, Notifications, Avatar */}
      <div className="flex items-center gap-3">
        {/* Live Proctoring Stream CTA Button */}
        <Link
          href="/admin/camera"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition-all"
        >
          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
          <Video className="w-4 h-4" />
          <span className="hidden sm:inline">Live Proctoring</span>
          <span className="sm:hidden">Live</span>
        </Link>

        {/* Role Switcher Popover */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200 transition"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>{currentRole === "super_admin" ? "Chief Controller" : "Exam Proctor"}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="space-y-1">
                {/* Role 1: Exam Proctor */}
                <button
                  type="button"
                  onClick={() => handleRoleSelect("operator")}
                  className={`w-full text-left p-3 rounded-xl transition-all flex items-start justify-between ${currentRole === "operator"
                      ? "bg-blue-50/70 border border-blue-200 text-blue-950"
                      : "hover:bg-slate-50 text-slate-700"
                    }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900">Exam Proctor</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      Live video monitoring, candidate verification
                    </div>
                  </div>
                  {currentRole === "operator" && (
                    <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </button>

                {/* Role 2: Chief Controller */}
                <button
                  type="button"
                  onClick={() => handleRoleSelect("super_admin")}
                  className={`w-full text-left p-3 rounded-xl transition-all flex items-start justify-between ${currentRole === "super_admin"
                      ? "bg-blue-50/70 border border-blue-200 text-blue-950"
                      : "hover:bg-slate-50 text-slate-700"
                    }`}
                >
                  <div>
                    <div className="text-xs font-bold text-blue-950">Chief Controller</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      Examination management, audit trails, tenant policy
                    </div>
                  </div>
                  {currentRole === "super_admin" && (
                    <div className="w-5 h-5 rounded-full border-2 border-blue-600 bg-white text-blue-600 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifs.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white">
                {unreadNotifs.length > 9 ? "9+" : unreadNotifs.length}
              </span>
            )}
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-900">
                  System Alerts ({unreadNotifs.length} new)
                </span>
                <div className="flex items-center gap-2">
                  {unreadNotifs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllNotificationsRead()}
                      className="text-[11px] font-bold text-blue-600 hover:text-blue-800"
                    >
                      Mark all read
                    </button>
                  )}
                  <Link
                    href="/admin/notifications"
                    onClick={() => setShowNotifMenu(false)}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-800"
                  >
                    View all
                  </Link>
                </div>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    No notifications yet. User login alerts will appear here.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-2.5 rounded-xl cursor-pointer text-xs transition-colors border ${
                        n.read
                          ? "bg-slate-50 border-slate-100 text-slate-600"
                          : "bg-emerald-50/80 border-emerald-200 text-slate-900 font-medium"
                      }`}
                    >
                      <div className="font-bold flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5">
                          {!n.read && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />}
                          {n.title}
                        </span>
                        <span className="text-[10px] text-slate-400 font-normal shrink-0">{n.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{n.message}</p>
                      {n.link && (
                        <Link
                          href={n.link}
                          onClick={(e) => {
                            e.stopPropagation();
                            markNotificationRead(n.id);
                            setShowNotifMenu(false);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-800 mt-1"
                        >
                          <UserCheck className="w-3 h-3" />
                          <span>Open User Account</span>
                        </Link>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <img
            src={currentUser.avatarUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"}
            alt={currentUser.name}
            className="w-9 h-9 rounded-full object-cover border border-slate-200"
          />
          <div className="hidden lg:block text-left">
            <div className="text-xs font-bold text-slate-900 truncate max-w-[120px]">{currentUser.name}</div>
            <div className="text-[10px] text-slate-500 truncate max-w-[120px]">{currentUser.email}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
