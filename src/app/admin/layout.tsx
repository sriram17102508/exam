"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Shield, UserCheck, X, Bell } from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { useStore } from "@/lib/store";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { authHydrated, isAdminAuthorized, loginToast, dismissLoginToast, markNotificationRead } = useStore();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLoginRoute = pathname === "/admin/login";

  useEffect(() => {
    if (!isLoginRoute && authHydrated && !isAdminAuthorized) {
      router.replace("/admin/login");
    }
  }, [isLoginRoute, authHydrated, isAdminAuthorized, router]);

  // If viewing the admin login page, don't show the dashboard sidebar and header
  if (isLoginRoute) {
    return <>{children}</>;
  }

  // Strictly block all /admin/* routes unless authenticated with Admin ID 82208
  if (!authHydrated || !isAdminAuthorized) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-6 font-sans">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-lg text-center max-w-sm w-full space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#17345C] text-white flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6 text-blue-300 animate-pulse" />
          </div>
          <h2 className="text-base font-extrabold text-slate-900">
            Admin Authorization Required
          </h2>
          <p className="text-xs text-slate-500">
            {!authHydrated
              ? "Verifying authorized admin session..."
              : "Redirecting to Admin Login..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] text-slate-800">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex">
        <AdminSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile Sidebar Drawer */}
      <div className="fixed inset-0 z-50 flex md:hidden" style={{ display: mobileMenuOpen ? "flex" : "none" }}>
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        />
        <div className="relative flex flex-col z-10 w-72 h-full bg-[#17345C]">
          <AdminSidebar
            collapsed={false}
            onToggle={() => setMobileMenuOpen(false)}
          />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AdminHeader
          onToggleSidebar={() => setMobileMenuOpen(!mobileMenuOpen)}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Real-Time User Login Alert Toast */}
      {loginToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 sm:right-6 z-50 max-w-sm w-full bg-[#0F1F38] text-white rounded-2xl border border-emerald-400/40 shadow-2xl p-4 animate-in fade-in slide-in-from-top-3 duration-200"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Live User Login Notification
                </span>
                <button
                  type="button"
                  onClick={dismissLoginToast}
                  className="text-slate-400 hover:text-white p-0.5 rounded"
                  aria-label="Dismiss login notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <h4 className="text-sm font-extrabold text-white mt-0.5 truncate">{loginToast.title}</h4>
              <p className="text-xs text-slate-300 mt-0.5 leading-snug">{loginToast.message}</p>
              <div className="flex items-center gap-2 mt-3">
                <Link
                  href={loginToast.link || "/admin/accounts"}
                  onClick={() => {
                    markNotificationRead(loginToast.id);
                    dismissLoginToast();
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] transition-colors"
                >
                  <span>View Account</span>
                </Link>
                <Link
                  href="/admin/notifications"
                  onClick={() => {
                    markNotificationRead(loginToast.id);
                    dismissLoginToast();
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] transition-colors"
                >
                  <Bell className="w-3 h-3" />
                  <span>All Alerts</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
