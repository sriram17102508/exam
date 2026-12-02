"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Shield,
  Lock,
  ArrowRight,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  UserPlus,
  LogIn,
} from "lucide-react";
import { useStore } from "@/lib/store";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useStore();

  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSignIn = (bypass2FA: boolean = true) => {
    setError("");

    const trimmedId = loginId.trim();
    const trimmedPassword = password.trim();

    if (!trimmedId) {
      setError("Please enter your authorized Admin Login ID.");
      return;
    }
    if (!trimmedPassword) {
      setError("Please enter your password.");
      return;
    }

    // Strict verification: ONLY Login ID 82208 and Password 93903 are permitted
    if (trimmedId !== "82208" || trimmedPassword !== "93903") {
      setError("Invalid Admin Login ID or password. Access denied.");
      return;
    }

    // Authenticate strictly as super_admin with ID 82208
    const ok = login(trimmedId, "super_admin", trimmedPassword);
    if (!ok) {
      setError("Invalid Admin Login ID or password. Access denied.");
      return;
    }
    setIsSuccess(true);

    setTimeout(() => {
      if (bypass2FA) {
        router.push("/admin");
      } else {
        router.push("/auth/two-factor");
      }
    }, 350);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSignIn(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 font-sans">
      {/* 3-Page Switcher Bar */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-6">
        <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between gap-1 text-center">
          <Link
            href="/admin/login"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-black bg-[#17345C] text-white shadow-xs transition-all"
          >
            <Shield className="w-3.5 h-3.5 text-blue-300" />
            <span>Admin Login</span>
          </Link>
          <Link
            href="/auth/login"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all"
          >
            <LogIn className="w-3.5 h-3.5 text-slate-400" />
            <span>User Login</span>
          </Link>
          <Link
            href="/auth/register"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all"
          >
            <UserPlus className="w-3.5 h-3.5 text-slate-400" />
            <span>User Signup</span>
          </Link>
        </div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Brand Logo matching screenshot */}
        <Link href="/" className="inline-flex items-center gap-2.5 mb-3 group">
          <div className="w-12 h-12 rounded-2xl bg-[#17345C] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <Shield className="w-7 h-7 text-blue-300" />
          </div>
          <span className="text-2xl font-black text-[#17345C]">
            Study<span className="text-[#3478D4]">Center</span>
          </span>
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Admin Sign In
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Enter your authorized Login ID and password to access the portal.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl rounded-3xl border border-slate-200">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {isSuccess && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span className="font-bold">Credentials verified for Admin ID: {loginId}! Redirecting...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Login ID No / Email
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Enter your Admin Login ID or email"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs font-bold text-blue-600 hover:text-blue-800"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300"
                />
                <span className="text-xs text-slate-600 font-medium">Remember this device</span>
              </label>
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 256-bit Encrypted
              </span>
            </div>

            {/* Direct Sign-In CTA */}
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-bold text-sm bg-[#17345C] hover:bg-[#1f4375] shadow-md transition-all hover:scale-[1.01]"
            >
              <Lock className="w-4 h-4 text-blue-300" />
              <span>Sign In to Admin Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Secondary Option: 2FA */}
            <button
              type="button"
              onClick={() => handleSignIn(false)}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-slate-200 transition-colors"
            >
              <span>Sign In with 2-Factor Authentication</span>
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col gap-2 text-center text-xs text-slate-500">
            <div>
              Looking for student portal?{" "}
              <Link href="/auth/login" className="font-bold text-blue-600 hover:underline">
                Candidate Sign In &rarr;
              </Link>
            </div>
            <div>
              New student?{" "}
              <Link href="/auth/register" className="font-bold text-blue-600 hover:underline">
                Create Candidate Account &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
