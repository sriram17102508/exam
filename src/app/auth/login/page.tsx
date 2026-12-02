"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  GraduationCap,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  Shield,
  UserPlus,
  LogIn,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { Invitation } from "@/types";

function UserLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("invite") || "";
  const { login } = useStore();

  const [emailOrId, setEmailOrId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [invitation, setInvitation] = useState<Invitation | null>(null);

  useEffect(() => {
    if (!inviteToken) return;
    fetch(`/api/invitations?token=${encodeURIComponent(inviteToken)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.invitation) {
          setInvitation(d.invitation);
          if (d.invitation.invitedEmail && !emailOrId) {
            setEmailOrId(d.invitation.invitedEmail);
          }
        }
      })
      .catch(() => {});
  }, [inviteToken, emailOrId]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmed = emailOrId.trim();
    if (!trimmed) {
      setError("Please enter your email or Candidate ID.");
      return;
    }
    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    let serverUser: any = null;
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          email: trimmed,
          password,
          role: "user",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        serverUser = data.user;
      } else {
        const errData = await res.json().catch(() => null);
        if (errData?.error) {
          setError(errData.error);
          return;
        }
      }
    } catch {}

    const userId = serverUser?.id || `usr-${trimmed.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12) || Date.now()}`;
    const userName = serverUser?.name || (trimmed.includes("@") ? trimmed.split("@")[0].replace(/[._-]+/g, " ") : trimmed);
    const userEmail = serverUser?.email || (trimmed.includes("@") ? trimmed.toLowerCase() : `${trimmed.toLowerCase()}@studycenter.org`);

    // Associate invitation with signed-in user if arriving via invite link
    if (inviteToken) {
      try {
        const invRes = await fetch("/api/invitations", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "accept",
            token: inviteToken,
            userId,
            name: userName,
            email: userEmail,
          }),
        });
        if (!invRes.ok) {
          const invErr = await invRes.json().catch(() => null);
          if (invErr?.error) {
            setError(invErr.error);
            return;
          }
        }
      } catch {}
    }

    // Authenticate candidate & initialize independent per-device session (no sensors activated automatically)
    login(trimmed, "user", password, {
      name: userName,
      userId,
    });

    setIsSuccess(true);

    setTimeout(() => {
      router.push(inviteToken ? `/consent?invite=${encodeURIComponent(inviteToken)}` : "/consent");
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 font-sans">
      {/* 3-Page Switcher Bar */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-6">
        <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between gap-1 text-center">
          <Link
            href="/admin/login"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all"
          >
            <Shield className="w-3.5 h-3.5 text-slate-400" />
            <span>Admin Login</span>
          </Link>
          <Link
            href={inviteToken ? `/auth/login?invite=${encodeURIComponent(inviteToken)}` : "/auth/login"}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-black bg-[#17345C] text-white shadow-xs transition-all"
          >
            <LogIn className="w-3.5 h-3.5 text-blue-300" />
            <span>User Login</span>
          </Link>
          <Link
            href={inviteToken ? `/auth/register?invite=${encodeURIComponent(inviteToken)}` : "/auth/register"}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all"
          >
            <UserPlus className="w-3.5 h-3.5 text-slate-400" />
            <span>User Signup</span>
          </Link>
        </div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-3 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#0F1E36] via-[#17345C] to-[#2563EB] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <GraduationCap className="w-7 h-7 text-blue-200" />
          </div>
          <span className="text-2xl font-black text-[#17345C]">
            Study<span className="text-[#2563EB]">Center</span>
          </span>
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Candidate Sign In
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Sign in to access your study dashboard and manage device permission preferences.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        {invitation && (
          <div className="mb-4 p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-950 space-y-1">
            <div className="flex items-center justify-between font-bold">
              <span className="inline-flex items-center gap-1.5 text-blue-800">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Verified Admin Invitation ({invitation.token})
              </span>
              <span className="uppercase text-[10px] px-2 py-0.5 rounded-full bg-white border border-blue-200 text-blue-700">
                {invitation.status}
              </span>
            </div>
            <p className="text-[11px] text-slate-600">
              Invited by <strong>{invitation.createdByAdminName}</strong> &bull; {invitation.purpose}
            </p>
          </div>
        )}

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
              <span className="font-bold">Signed in! Opening Permission &amp; Consent setup...</span>
            </div>
          )}

          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Candidate Email / Registration ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Enter your email or Candidate ID"
                  value={emailOrId}
                  onChange={(e) => setEmailOrId(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  placeholder="Enter your account password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300"
                />
                <span className="text-xs text-slate-600 font-medium">Remember me</span>
              </label>
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Encrypted Session
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
              Camera, microphone, and location access remain <strong>off by default</strong> until you review and grant them individually on the next screen.
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-bold text-sm bg-blue-600 hover:bg-blue-700 shadow-md transition-all hover:scale-[1.01]"
            >
              <LogIn className="w-4 h-4 text-blue-200" />
              <span>Sign In &amp; Review Permissions</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col gap-2 text-center text-xs text-slate-500">
            <div>
              Don&apos;t have a candidate account yet?{" "}
              <Link
                href={inviteToken ? `/auth/register?invite=${encodeURIComponent(inviteToken)}` : "/auth/register"}
                className="font-bold text-blue-600 hover:underline"
              >
                Create Free Account &rarr;
              </Link>
            </div>
            <div>
              Exam Administrator or Staff?{" "}
              <Link href="/admin/login" className="font-bold text-slate-700 hover:text-blue-600 hover:underline">
                Go to Admin Login &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UserLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center text-xs text-slate-500">Loading Sign In...</div>}>
      <UserLoginContent />
    </Suspense>
  );
}
