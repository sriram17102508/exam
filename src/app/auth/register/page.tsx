"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  GraduationCap,
  Mail,
  User,
  Phone,
  Lock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Award,
  Shield,
  UserPlus,
  LogIn,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { Invitation } from "@/types";

function UserRegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("invite") || "";
  const { login } = useStore();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [targetExam, setTargetExam] = useState("TNPSC Group 4 & VAO");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [invitation, setInvitation] = useState<Invitation | null>(null);

  useEffect(() => {
    if (!inviteToken) return;
    fetch(`/api/invitations?token=${encodeURIComponent(inviteToken)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.invitation) {
          setInvitation(d.invitation);
          if (d.invitation.invitedName) setFullName((prev) => prev || d.invitation.invitedName);
          if (d.invitation.invitedEmail) setEmail((prev) => prev || d.invitation.invitedEmail);
        }
      })
      .catch(() => {});
  }, [inviteToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError("");

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      setError("Please enter your full name.");
      return;
    }
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!agreeTerms) {
      setError("Please agree to the terms to continue.");
      return;
    }

    setIsSubmitting(true);
    let serverUser: any = null;
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          name: cleanName,
          email: cleanEmail,
          phone: phone.trim(),
          targetExam,
          password,
          role: "user",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        serverUser = data.user;
      } else {
        const errData = await res.json().catch(() => null);
        setError(errData?.error || "Unable to create account right now. Please try again.");
        setIsSubmitting(false);
        return;
      }
    } catch {
      setError("Network error while creating account. Please try again.");
      setIsSubmitting(false);
      return;
    }

    const userId = serverUser?.id || `usr-${Date.now()}`;
    if (inviteToken) {
      try {
        const invRes = await fetch("/api/invitations", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "accept",
            token: inviteToken,
            userId,
            name: cleanName,
            email: cleanEmail,
          }),
        });
        if (!invRes.ok) {
          const invErr = await invRes.json().catch(() => null);
          if (invErr?.error && invErr?.invitation?.status === "revoked") {
            setError(invErr.error);
            setIsSubmitting(false);
            return;
          }
        }
      } catch {}
    }

    // Register & enroll user on server + initialize fresh per-device session
    login(cleanEmail, "user", password, {
      name: cleanName,
      targetExam,
      userId,
    });

    setIsSuccess(true);

    setTimeout(() => {
      router.push(inviteToken ? `/consent?invite=${encodeURIComponent(inviteToken)}` : "/consent");
    }, 450);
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
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all"
          >
            <LogIn className="w-3.5 h-3.5 text-slate-400" />
            <span>User Login</span>
          </Link>
          <Link
            href={inviteToken ? `/auth/register?invite=${encodeURIComponent(inviteToken)}` : "/auth/register"}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-black bg-[#17345C] text-white shadow-xs transition-all"
          >
            <UserPlus className="w-3.5 h-3.5 text-blue-300" />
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
          Candidate Registration
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Create your candidate account to take mock tests and review explicit device permissions.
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
              <span className="font-bold">Account created! Opening Permission &amp; Consent screen...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Candidate Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Karthik Raja"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="karthik@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Mobile Number (Optional)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Target Exam Category
              </label>
              <div className="relative">
                <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="TNPSC Group 1">TNPSC Group 1 (Combined Civil Services I)</option>
                  <option value="TNPSC Group 2">TNPSC Group 2 (Interview Posts)</option>
                  <option value="TNPSC Group 2A">TNPSC Group 2A (Non-Interview Posts)</option>
                  <option value="TNPSC Group 4 & VAO">TNPSC Group 4 &amp; VAO</option>
                  <option value="General Studies & GK">General Studies &amp; GK Foundation</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                required
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded text-blue-600 border-slate-300"
              />
              <span className="text-xs text-slate-600 leading-relaxed">
                I agree to the StudyCenter Examination Honor Code and Terms of Service.
              </span>
            </label>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
              Camera, microphone, and location sensors stay <strong>disabled until you individually approve them</strong> on the Permission &amp; Consent screen.
            </div>

            <button
              type="submit"
              disabled={!agreeTerms || isSubmitting}
              className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-bold text-sm shadow-md transition-all ${
                agreeTerms && !isSubmitting
                  ? "bg-blue-600 hover:bg-blue-700 hover:scale-[1.01]"
                  : "bg-slate-300 cursor-not-allowed"
              }`}
            >
              <span>{isSubmitting ? "Creating Account..." : "Create Account & Continue"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col gap-2 text-center text-xs text-slate-500">
            <div>
              Already have a candidate account?{" "}
              <Link
                href={inviteToken ? `/auth/login?invite=${encodeURIComponent(inviteToken)}` : "/auth/login"}
                className="font-bold text-blue-600 hover:underline"
              >
                Sign In Here &rarr;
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

export default function UserRegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center text-xs text-slate-500">Loading Registration...</div>}>
      <UserRegisterContent />
    </Suspense>
  );
}
