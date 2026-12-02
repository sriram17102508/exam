"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Smartphone,
  Radio,
  Video,
  Mic,
  MapPin,
  ShieldCheck,
  FolderArchive,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Shield,
  Activity,
  Layers,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/lib/store";

interface AdminSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function AdminSidebar({ collapsed, onToggle }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, activeSession, childrenList, logout } = useStore();

  // Exactly 9 items specified in Part 3 - 14. Admin Navigation
  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    {
      label: "Accounts",
      href: "/admin/accounts",
      icon: Users,
      badge: childrenList.length > 0 ? `${childrenList.length} Active` : undefined,
    },
    { label: "Device Status", href: "/admin/devices", icon: Smartphone },
    {
      label: "Live Sessions",
      href: "/admin/sessions",
      icon: Radio,
      badge: activeSession?.status === "active" ? "1 LIVE" : undefined,
      badgeColor: "bg-emerald-500 text-white animate-pulse",
    },
    { label: "Camera", href: "/admin/camera", icon: Video },
    { label: "Audio", href: "/admin/audio", icon: Mic },
    { label: "Location", href: "/admin/location", icon: MapPin },
    { label: "Privacy & Permissions", href: "/admin/permissions", icon: ShieldCheck },
    { label: "Resources", href: "/admin/resources", icon: FolderArchive },
    { label: "Sralya AI Monitoring", href: "/admin/sralya", icon: Sparkles },
  ];

  const handleLogout = () => {
    logout();
    router.push("/admin/login");
  };

  return (
    <aside
      className={`bg-[#0F1F38] text-slate-200 flex flex-col transition-all duration-300 z-30 shrink-0 border-r border-slate-800 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="h-20 flex items-center justify-between px-4 border-b border-slate-800">
        {!collapsed ? (
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Shield className="w-5 h-5 text-blue-100" />
            </div>
            <div>
              <span className="font-extrabold text-base text-white tracking-tight">
                Study<span className="text-blue-400">Center</span>
              </span>
              <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Admin Console
              </span>
            </div>
          </Link>
        ) : (
          <div className="mx-auto w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md">
            <Shield className="w-5 h-5 text-blue-100" />
          </div>
        )}

        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Items (9 items) */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                isActive
                  ? "bg-blue-600 text-white shadow-sm font-bold"
                  : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {!collapsed && (
                <span className="truncate flex-1">{item.label}</span>
              )}
              {!collapsed && item.badge && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    item.badgeColor || "bg-slate-800 text-blue-300 border border-slate-700"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-slate-800 space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 px-3 py-2 text-xs font-semibold text-blue-300 hover:text-white hover:bg-slate-800/80 rounded-xl transition-colors"
        >
          <Activity className="w-4 h-4 shrink-0 text-blue-400" />
          {!collapsed && <span>Open Student Portal &rarr;</span>}
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 text-xs font-bold text-rose-300 hover:text-rose-100 hover:bg-rose-950/40 rounded-xl transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0 text-rose-400" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
