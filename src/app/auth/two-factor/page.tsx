"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Smartphone, KeyRound, CheckCircle2, ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store";

export default function TwoFactorPage() {
  const router = useRouter();
  const { currentUser, isAdminAuthorized } = useStore();
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [useBackup, setUseBackup] = useState(false);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminAuthorized) {
      router.replace("/admin/login");
      return;
    }
    setIsVerifying(true);
    setTimeout(() => {
      router.push("/admin");
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-[#17345C] flex items-center justify-center text-white shadow-md">
            <Shield className="w-7 h-7 text-blue-300" />
          </div>
          <span className="text-2xl font-black text-[#17345C]">
            Study<span className="text-[#3478D4]">Center</span>
          </span>
        </Link>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Two-Factor Authentication (2FA)
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Required for all guardian and administrator access sessions.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl rounded-3xl border border-slate-200">
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-blue-50 border border-blue-100 mb-6">
            <Smartphone className="w-8 h-8 text-blue-600 shrink-0" />
            <div className="text-xs text-slate-700">
              <strong className="block text-slate-900 font-bold">
                Authenticator Check: {currentUser.name}
              </strong>
              <span>Enter the 6-digit code from Google Authenticator or SMS.</span>
            </div>
          </div>

          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {useBackup ? "8-Digit Backup Code" : "6-Digit Security Code"}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-base font-mono font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-bold text-sm bg-[#17345C] hover:bg-[#1f4375] shadow-md transition-all hover:scale-[1.01]"
            >
              {isVerifying ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying Encrypted Session...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Authorize & Access Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={() => {
                setUseBackup(!useBackup);
                setCode(useBackup ? "529401" : "BACKUP-9021-X");
              }}
              className="text-blue-600 hover:underline font-bold"
            >
              {useBackup ? "Use Authenticator App" : "Use Backup Recovery Code"}
            </button>
            <Link href="/auth/login" className="hover:underline">
              Switch Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
