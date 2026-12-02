"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Shield } from "lucide-react";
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
  const { authHydrated, isAdminAuthorized } = useStore();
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
    </div>
  );
}
