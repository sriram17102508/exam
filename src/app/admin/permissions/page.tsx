"use client";

import ConsentAuditPanel from "@/components/admin/ConsentAuditPanel";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import {
  ShieldCheck,
  Video,
  Mic,
  MapPin,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Lock,
  ArrowRight,
  Info,
  Calendar,
  GraduationCap,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function PrivacyAndPermissionsPage() {
  const { consentRecords, revokeConsent } = useStore();
  const [revokingChildId, setRevokingChildId] = useState<string | null>(null);

  const handleRevoke = (childId: string) => {
    revokeConsent(childId);
    setRevokingChildId(null);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-8 h-8 text-blue-600" />
            <span>Examination Integrity &amp; Proctoring Permissions</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Candidate verification records, camera authorizations, and examination session controls.
          </p>
        </div>

        <Link
          href="/consent"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
        >
          <GraduationCap className="w-4 h-4" />
          <span>Candidate Onboarding</span>
        </Link>
      </div>

      {/* TNPSC Examination Policy Banner */}
      <div className="p-6 rounded-3xl bg-white border border-blue-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900">
              Active Standard: v2026.1 (TNPSC Digital Examination &amp; Proctoring Framework)
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Enforced standards: Live candidate video verification, encrypted session monitoring, and real-time proctor audit logs.
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-500 font-mono">
          Updated: 2026 Academic Year
        </div>
      </div>

      {/* Active Candidate Accords */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-extrabold text-slate-900 text-base">Enrolled Candidate Examination Accords</h3>
          <p className="text-xs text-slate-500">Each entry represents an active examination proctoring agreement verified by the examination board</p>
        </div>

        <div className="divide-y divide-slate-100">
          {consentRecords.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No examination accords currently active. Register a candidate profile or launch session onboarding to generate verified accords.
            </div>
          ) : (
            consentRecords.map((record) => (
              <div key={record.id} className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-base text-slate-900">{record.childName}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        record.isRevoked
                          ? "bg-rose-100 text-rose-800 border border-rose-200"
                          : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                      }`}
                    >
                      {record.isRevoked ? "Session Concluded" : "Proctoring Active"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg ${record.cameraConsent && !record.isRevoked ? "bg-blue-50 text-blue-700 font-bold" : "bg-slate-100 text-slate-400"}`}>
                      <Video className="w-3.5 h-3.5" /> Video Proctoring Active
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg ${record.micConsent && !record.isRevoked ? "bg-indigo-50 text-indigo-700 font-bold" : "bg-slate-100 text-slate-400"}`}>
                      <Mic className="w-3.5 h-3.5" /> Audio Channel Ready
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg ${record.locationConsent && !record.isRevoked ? "bg-emerald-50 text-emerald-700 font-bold" : "bg-slate-100 text-slate-400"}`}>
                      <MapPin className="w-3.5 h-3.5" /> Center Location Verified
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-500">
                    Verified by Examiner: <strong>{record.guardianName || "Chief Exam Controller"}</strong> &bull; Framework: {record.policyVersion} &bull; Timestamp: {formatDate(record.timestamp)}
                  </div>
                </div>

                <div>
                  {!record.isRevoked ? (
                    <button
                      onClick={() => handleRevoke(record.childId)}
                      className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-colors"
                    >
                      End Examination Session
                    </button>
                  ) : (
                    <Link
                      href="/consent"
                      className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl border border-blue-200 inline-block"
                    >
                      Re-Enroll Candidate &rarr;
                    </Link>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <ConsentAuditPanel />
    </div>
  );
}
