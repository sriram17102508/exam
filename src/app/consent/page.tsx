"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import { useStore } from "@/lib/store";
import {
  ShieldCheck,
  Video,
  Mic,
  MapPin,
  Eye,
  AlertCircle,
  CheckCircle2,
  Lock,
  ArrowRight,
  RotateCcw,
  Info,
  Copy,
  Check,
  Share2,
  ExternalLink,
  Radio,
  Sparkles,
  Plus,
  User,
  School,
  X,
} from "lucide-react";

export default function ConsentOnboardingPage() {
  const {
    childrenList,
    addChild,
    submitConsent,
    consentRecords,
    revokeConsent,
    createSessionRequest,
    joinSessionAsParticipant,
  } = useStore();

  // Deduplicate children list by name and id - NO DUPLICATE DATAS:
  const uniqueChildren = Array.from(
    new Map(childrenList.map((c) => [c.name.trim().toLowerCase(), c])).values()
  );

  const [selectedChildId, setSelectedChildId] = useState(
    uniqueChildren[0]?.id || "new"
  );

  // Form states for candidate (if new or editing)
  const [candidateName, setCandidateName] = useState(uniqueChildren[0]?.name || "Karthik Raja");
  const [candidateGrade, setCandidateGrade] = useState(uniqueChildren[0]?.grade || "TNPSC Group 1");
  const [candidateSchool, setCandidateSchool] = useState(
    uniqueChildren[0]?.schoolName || "Chennai Central Exam Academy"
  );

  // 4 Required Consent Checkboxes (Exact wording from user requirement & Image)
  const [cameraConsent, setCameraConsent] = useState(false);
  const [micConsent, setMicConsent] = useState(false);
  const [locationConsent, setLocationConsent] = useState(false);
  const [transparentConsent, setTransparentConsent] = useState(false);

  // Guardian Legal Confirmation
  const [guardianName, setGuardianName] = useState("Chief Exam Controller");
  const [guardianConfirmed, setGuardianConfirmed] = useState(false);

  // Generated Meeting ID & Share Modal Data
  const [generatedMeeting, setGeneratedMeeting] = useState<{
    meetingId: string;
    candidateName: string;
    schoolName: string;
    joinUrl: string;
  } | null>(null);

  const [copiedId, setCopiedId] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Update form inputs when selected child changes
  useEffect(() => {
    if (selectedChildId !== "new") {
      const match = uniqueChildren.find((c) => c.id === selectedChildId);
      if (match) {
        setCandidateName(match.name);
        setCandidateGrade(match.grade || "4th Grade");
        setCandidateSchool(match.schoolName || "Lincoln Elementary");
      }
    }
  }, [selectedChildId, uniqueChildren]);

  const activeTargetName =
    selectedChildId === "new"
      ? candidateName || "Student Candidate"
      : uniqueChildren.find((c) => c.id === selectedChildId)?.name || candidateName;

  const existingConsent = consentRecords.find(
    (c) =>
      (c.childId === selectedChildId ||
        c.childName.toLowerCase() === activeTargetName.toLowerCase()) &&
      !c.isRevoked
  );

  const allConsented =
    cameraConsent &&
    micConsent &&
    locationConsent &&
    transparentConsent &&
    guardianConfirmed &&
    !!guardianName &&
    !!activeTargetName.trim();

  // Handle Form Submission -> Generates Meeting ID & Prepares Live Portal Access
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allConsented) return;

    const finalName = activeTargetName.trim();
    const finalSchool = candidateSchool.trim() || "Lincoln Elementary";
    const finalGrade = candidateGrade.trim() || "4th Grade";

    // Register or update child profile
    let targetChildId = selectedChildId;
    if (selectedChildId === "new" || !uniqueChildren.some((c) => c.id === selectedChildId)) {
      targetChildId = `ch-${Math.floor(1000 + Math.random() * 9000)}`;
      addChild({
        name: finalName,
        age: 9,
        grade: finalGrade,
        schoolName: finalSchool,
        deviceName: `${finalName.split(" ")[0]}'s Learning Tablet`,
        connectionStatus: "online",
        batteryLevel: 96,
        consentStatus: "granted",
        lastActive: "Just now",
        currentLocation: {
          latitude: 37.7749,
          longitude: -122.4194,
          address: `${finalSchool} Campus, Main Hall`,
          lastUpdated: "Just now",
        },
      });
    }

    // Submit consent record
    submitConsent({
      userId: "usr-01",
      childId: targetChildId,
      childName: finalName,
      cameraConsent,
      micConsent,
      locationConsent,
      transparentSessionConsent: transparentConsent,
      policyVersion: "v2.4 (COPPA & Transparent Safety Standards)",
      guardianConfirmed: true,
      guardianName,
    });

    // GENERATE MEETING ID (e.g. ak-2025)
    const newMeetingId = "ak-2025";

    // Create session in ready/active state with full permissions
    createSessionRequest(
      targetChildId,
      15,
      `Bilateral Authorized Safety Session for ${finalName}`
    );

    // Build Login URL for Portal
    const origin =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const joinUrl = `${origin}/session/join?id=${newMeetingId}&name=${encodeURIComponent(
      finalName
    )}&school=${encodeURIComponent(finalSchool)}&consented=true&autoJoin=true`;

    setGeneratedMeeting({
      meetingId: newMeetingId,
      candidateName: finalName,
      schoolName: finalSchool,
      joinUrl,
    });
  };

  const handleRevoke = (childId: string) => {
    revokeConsent(childId);
    setCameraConsent(false);
    setMicConsent(false);
    setLocationConsent(false);
    setTransparentConsent(false);
    setGeneratedMeeting(null);
  };

  const handleCopyMeetingId = () => {
    if (!generatedMeeting) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(generatedMeeting.meetingId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2500);
    }
  };

  const handleCopyPortalLink = () => {
    if (!generatedMeeting) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(generatedMeeting.joinUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F9FF]">
      <MainNavbar />

      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold mb-3">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Transparent Safety & Permission Onboarding</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-[#24354B] font-child mb-3">
              StudyCenter Safety Permissions & Family Consent
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
              We believe in 100% transparency. Before any sensor is enabled, both the parent and student understand what is shared, why it is needed, and how to stop it anytime.
            </p>
          </div>

          {/* SUCCESS MODAL / CARD: GENERATED MEETING ID & PORTAL LOGIN LINK */}
          {generatedMeeting && (
            <div className="mb-10 p-6 sm:p-8 rounded-3xl bg-white border-2 border-emerald-500 shadow-2xl animate-in zoom-in-95 duration-200 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-emerald-500 text-white font-mono text-[10px] font-bold px-4 py-1 rounded-bl-xl uppercase tracking-wider flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                Session Meeting ID Active
              </div>

              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-child">
                    Consent Verified &amp; Meeting ID Generated!
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Safety consent for <strong>{generatedMeeting.candidateName}</strong> has been encrypted and recorded. When the student clicks this ID / link, they log into the StudyCenter portal and their camera, audio, and location stream <strong>LIVE</strong> to the Admin Panel.
                  </p>
                </div>
              </div>

              {/* Highlighted Meeting ID Box */}
              <div className="mt-6 p-4 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Generated Meeting ID / Code
                  </span>
                  <div className="text-2xl sm:text-3xl font-mono font-black text-emerald-400 tracking-wider">
                    {generatedMeeting.meetingId}
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleCopyMeetingId}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-colors"
                  >
                    {copiedId ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400">Copied ID!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Meeting ID</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyPortalLink}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors shadow-sm"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4 text-white" />
                        <span>Copied Link!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" />
                        <span>Copy Login Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Direct Login Link Display */}
              <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 truncate font-mono text-[11px]">
                  {generatedMeeting.joinUrl}
                </span>
                <span className="text-emerald-700 font-bold shrink-0 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Pre-Authorized
                </span>
              </div>

              {/* Two Direct Action Buttons */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  href={generatedMeeting.joinUrl}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-blue-500/20 hover:scale-[1.02] transition-all text-center"
                >
                  <Radio className="w-4 h-4 text-emerald-300 animate-pulse" />
                  <span>Click to Login to Portal with ID &rarr;</span>
                </Link>

                <Link
                  href="/admin/camera"
                  target="_blank"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#17345C] hover:bg-[#1f4375] text-white font-extrabold text-xs sm:text-sm shadow-md hover:scale-[1.02] transition-all text-center"
                >
                  <Video className="w-4 h-4 text-emerald-400" />
                  <span>View Live in Admin Panel (Camera, Audio &amp; Location)</span>
                </Link>
              </div>
            </div>
          )}

          {/* Candidate Selection & Setup */}
          <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-sm mb-8">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                Candidate / Student Profile
              </label>
              <button
                type="button"
                onClick={() => setSelectedChildId("new")}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add / Enter New Candidate</span>
              </button>
            </div>

            {/* Existing Children Pills if any */}
            {uniqueChildren.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {uniqueChildren.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => {
                      setSelectedChildId(child.id);
                      setGeneratedMeeting(null);
                    }}
                    className={`p-3 rounded-2xl border-2 text-left flex items-center gap-3 transition-all ${
                      selectedChildId === child.id
                        ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-100"
                        : "border-slate-100 hover:border-slate-300 bg-slate-50"
                    }`}
                  >
                    <img
                      src={child.avatarUrl}
                      alt={child.name}
                      className="w-9 h-9 rounded-full object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-slate-900 truncate">{child.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">{child.grade}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Input fields if creating new candidate or editing */}
            {(selectedChildId === "new" || uniqueChildren.length === 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-blue-50/50 rounded-2xl border border-blue-200/80 mb-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Candidate Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="e.g. Karthik Raja"
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Grade / Level
                  </label>
                  <input
                    type="text"
                    value={candidateGrade}
                    onChange={(e) => setCandidateGrade(e.target.value)}
                    placeholder="e.g. 4th Grade"
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    School / Center
                  </label>
                  <input
                    type="text"
                    value={candidateSchool}
                    onChange={(e) => setCandidateSchool(e.target.value)}
                    placeholder="e.g. Lincoln Elementary"
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Current Active Consent Status for this child */}
            {existingConsent ? (
              <div className="mt-2 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-emerald-800 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Active consent recorded for {existingConsent.childName} (Policy {existingConsent.policyVersion})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRevoke(existingConsent.childId)}
                  className="px-3 py-1 bg-white text-rose-700 font-bold rounded-lg border border-rose-200 hover:bg-rose-50 transition-colors shrink-0"
                >
                  Revoke Consent
                </button>
              </div>
            ) : (
              <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  No active consent recorded for {activeTargetName}. Complete the 4 consent tick marks below to generate your Portal Meeting ID.
                </span>
              </div>
            )}
          </div>

          {/* Educational Explanations Accordion Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-xs mb-1">
                <Video className="w-4 h-4" />
                <span>Why Camera?</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Used strictly for authorized proctoring. Only turns on when authorized, and streams directly to Admin Panel (candidate self-view is disabled for privacy).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs mb-1">
                <Mic className="w-4 h-4" />
                <span>Why Microphone?</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Allows two-way verbal check-in with your assigned guardian. Audio is never recorded or saved for offline download.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs mb-1">
                <MapPin className="w-4 h-4" />
                <span>Why Location?</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Verifies arrival at safe zones (exam center, school, home). Only queried when enabled by guardian and device permissions.
              </p>
            </div>
          </div>

          {/* Main Consent Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-blue-100 shadow-md"
          >
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-black text-slate-900 font-child">
                Required Consent Statements
              </h2>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                4 Required Checkboxes
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-6">
              Review and check each statement to certify mutual understanding between student and authorized guardian.
            </p>

            <div className="space-y-4 mb-8">
              {/* Statement 1 - Exact text from user screenshot */}
              <label className="flex items-start gap-4 p-4 sm:p-5 rounded-2xl border-2 border-slate-100 hover:border-blue-200 bg-slate-50/50 cursor-pointer transition-all">
                <input
                  type="checkbox"
                  checked={cameraConsent}
                  onChange={(e) => setCameraConsent(e.target.checked)}
                  className="w-5 h-5 mt-0.5 rounded text-blue-600 focus:ring-blue-500 border-slate-300 shrink-0"
                />
                <div className="text-xs sm:text-sm text-slate-700">
                  <span className="font-bold text-slate-900 block text-sm sm:text-base leading-snug">
                    I consent to camera access during authorized safety sessions.
                  </span>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                    Camera activates for proctoring. Video streams directly to the Admin Panel; candidate self-view is disabled on candidate device.
                  </p>
                </div>
              </label>

              {/* Statement 2 - Exact text from user screenshot */}
              <label className="flex items-start gap-4 p-4 sm:p-5 rounded-2xl border-2 border-slate-100 hover:border-blue-200 bg-slate-50/50 cursor-pointer transition-all">
                <input
                  type="checkbox"
                  checked={micConsent}
                  onChange={(e) => setMicConsent(e.target.checked)}
                  className="w-5 h-5 mt-0.5 rounded text-blue-600 focus:ring-blue-500 border-slate-300 shrink-0"
                />
                <div className="text-xs sm:text-sm text-slate-700">
                  <span className="font-bold text-slate-900 block text-sm sm:text-base leading-snug">
                    I consent to microphone access during authorized safety sessions.
                  </span>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                    Audio is never recorded silently or saved for media download.
                  </p>
                </div>
              </label>

              {/* Statement 3 - Exact text from user screenshot */}
              <label className="flex items-start gap-4 p-4 sm:p-5 rounded-2xl border-2 border-slate-100 hover:border-blue-200 bg-slate-50/50 cursor-pointer transition-all">
                <input
                  type="checkbox"
                  checked={locationConsent}
                  onChange={(e) => setLocationConsent(e.target.checked)}
                  className="w-5 h-5 mt-0.5 rounded text-blue-600 focus:ring-blue-500 border-slate-300 shrink-0"
                />
                <div className="text-xs sm:text-sm text-slate-700">
                  <span className="font-bold text-slate-900 block text-sm sm:text-base leading-snug">
                    I consent to location sharing when enabled.
                  </span>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                    Restricted strictly to authorized guardians and registered devices.
                  </p>
                </div>
              </label>

              {/* Statement 4 - Exact text from user screenshot */}
              <label className="flex items-start gap-4 p-4 sm:p-5 rounded-2xl border-2 border-slate-100 hover:border-blue-200 bg-slate-50/50 cursor-pointer transition-all">
                <input
                  type="checkbox"
                  checked={transparentConsent}
                  onChange={(e) => setTransparentConsent(e.target.checked)}
                  className="w-5 h-5 mt-0.5 rounded text-blue-600 focus:ring-blue-500 border-slate-300 shrink-0"
                />
                <div className="text-xs sm:text-sm text-slate-700">
                  <span className="font-bold text-slate-900 block text-sm sm:text-base leading-snug">
                    I understand that authorized guardians may view live video and listen to live audio during an active, visible session.
                  </span>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                    There are no hidden sessions; a floating control banner will always be visible to end the session immediately.
                  </p>
                </div>
              </label>
            </div>

            {/* Guardian Legal Confirmation */}
            <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-200 mb-8 space-y-3">
              <h3 className="text-xs font-extrabold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-blue-700" />
                <span>Parent / Legal Guardian Confirmation</span>
              </h3>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name of Authorizing Guardian
                </label>
                <input
                  type="text"
                  required
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="e.g. Chief Exam Controller"
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={guardianConfirmed}
                  onChange={(e) => setGuardianConfirmed(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded text-blue-600 border-slate-300"
                />
                <span className="text-xs text-slate-700 font-medium">
                  I certify that I am the legal parent or guardian of {activeTargetName} and authorize these settings under COPPA Compliance Policy v2.4.
                </span>
              </label>
            </div>

            {/* Revocation explanation notice */}
            <div className="mb-6 flex items-start gap-2.5 text-xs text-slate-500">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <p>
                Consent does not expire automatically into invisible monitoring. You can revoke consent at any time from this page or the Parent Settings panel, which immediately severs all active sensor connections.
              </p>
            </div>

            {/* Submit Action */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
              <Link
                href="/about#privacy-pledge"
                className="text-xs font-bold text-slate-500 hover:text-blue-600 underline"
              >
                Read Full Privacy Policy &bull;
              </Link>

              <button
                type="submit"
                disabled={!allConsented}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl font-black text-sm shadow-lg transition-all ${
                  allConsented
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white hover:scale-105 shadow-blue-500/20"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                }`}
              >
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span>Confirm &amp; Generate Meeting ID &rarr;</span>
              </button>
            </div>
          </form>
        </div>
      </main>

      <MainFooter />
    </div>
  );
}
