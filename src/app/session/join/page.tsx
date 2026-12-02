"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { TNPSC_SUBJECTS } from "@/data/tnpsc-subjects";
import { TNPSC_GK_QUESTIONS } from "@/data/tnpsc-gk";
import { Invitation } from "@/types";
import {
  Shield,
  Video,
  VideoOff,
  Mic,
  MicOff,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Radio,
  Clock,
  User,
  ArrowRight,
  Square,
  Lock,
  Sparkles,
  RefreshCw,
  EyeOff,
  BookOpen,
  Award,
  FileCheck2,
  GraduationCap,
  ShieldCheck,
  Compass,
  Newspaper,
  FileText,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { formatTime } from "@/lib/utils";
import { DisclaimerModal } from "@/components/modals/DisclaimerModal";

function JoinSessionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlInvite = searchParams.get("invite") || "";
  const urlId = searchParams.get("id") || searchParams.get("code") || "";
  const urlName = searchParams.get("name") || "";
  const urlSchool = searchParams.get("school") || "";
  const urlConsented = searchParams.get("consented") === "true";
  const urlAutoJoin = searchParams.get("autoJoin") === "true";

  const {
    sessions,
    currentUser,
    isAuthenticated,
    isAdminAuthorized,
    devicePermissions,
    grantSensorPermission,
    revokeSensorPermission,
    joinSessionAsParticipant,
    endSession,
    login,
    localStream: storeLocalStream,
    setLocalStream: setStoreLocalStream,
    requestLocationAccess,
  } = useStore();

  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [meetingId, setMeetingId] = useState(urlId || urlInvite || "ak-2025");
  const [participantName, setParticipantName] = useState(urlName || (isAuthenticated && currentUser.role === "user" ? currentUser.name : ""));
  const [locationNote, setLocationNote] = useState(urlSchool || "Chennai Central Exam Academy");

  useEffect(() => {
    const tokenToVerify = urlInvite || (urlId.startsWith("inv-") ? urlId : "");
    if (!tokenToVerify) return;
    fetch(`/api/invitations?token=${encodeURIComponent(tokenToVerify)}`)
      .then(async (r) => {
        const d = await r.json().catch(() => null);
        if (!r.ok || !d?.invitation) {
          setInviteError("Invitation link is invalid or could not be found.");
          return;
        }
        setInvitation(d.invitation);
        if (d.invitation.status === "revoked") {
          setInviteError("This invitation was revoked by the Administrator.");
        } else if (d.invitation.status === "expired") {
          setInviteError("This invitation link has expired.");
        } else {
          if (d.invitation.invitedName && !urlName) setParticipantName(d.invitation.invitedName);
        }
      })
      .catch(() => {});
  }, [urlInvite, urlId, urlName]);

  // Separate explicit consent flags (no combined accept-all shortcut)
  const [consentCamera, setConsentCamera] = useState(urlConsented);
  const [consentMic, setConsentMic] = useState(urlConsented);
  const [consentLocation, setConsentLocation] = useState(urlConsented);
  const [consentVisible, setConsentVisible] = useState(urlConsented);
  const [showDisclaimerModal, setShowDisclaimerModal] = useState(false);

  const handleToggleAllConsents = (checked: boolean) => {
    setConsentVisible(checked);
  };

  // Real media stream captured from hardware (Webcam & Microphone)
  const [localStream, setLocalStream] = useState<MediaStream | null>(storeLocalStream);
  const [isRequestingMedia, setIsRequestingMedia] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  // Active room / redirect state
  const [isJoined, setIsJoined] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  // Hidden video ref for hardware stream retention (User does not view this)
  const hiddenVideoRef = useRef<HTMLVideoElement | null>(null);
  const autoJoinTriggeredRef = useRef(false);
  const mediaPromiseRef = useRef<Promise<void> | null>(null);

  // Sync url params if changed
  useEffect(() => {
    if (urlId) setMeetingId(urlId);
    if (urlName) setParticipantName(urlName);
    if (urlSchool) setLocationNote(urlSchool);
    if (urlConsented) {
      setConsentCamera(true);
      setConsentMic(true);
      setConsentLocation(true);
      setConsentVisible(true);
    }
  }, [urlId, urlName, urlSchool, urlConsented]);

  // Request browser camera & microphone for candidate (Transmitted only to Admin, not shown to user)
  const handleEnableMedia = async () => {
    if (localStream || storeLocalStream) return;
    if (mediaPromiseRef.current) return mediaPromiseRef.current;

    const run = (async () => {
      setIsRequestingMedia(true);
      setMediaError(null);
      try {
        if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: true,
          });
          setLocalStream(stream);
          setStoreLocalStream(stream);

          if (hiddenVideoRef.current) {
            hiddenVideoRef.current.srcObject = stream;
            hiddenVideoRef.current.play().catch(() => {});
          }
        } else {
          setMediaError("Webcam/Mic hardware not supported or accessible.");
        }
      } catch (err: any) {
        setMediaError("Camera or microphone permission was blocked. Please allow browser sensor permissions.");
      } finally {
        setIsRequestingMedia(false);
        mediaPromiseRef.current = null;
      }
      void requestLocationAccess(participantName.trim());
    })();

    mediaPromiseRef.current = run;
    return run;
  };

  // Auto-join effect when arrived from consent page with Meeting ID -> redirect directly to landing page
  useEffect(() => {
    if (!urlAutoJoin || autoJoinTriggeredRef.current) return;
    if (!participantName.trim() || !meetingId.trim()) return;

    autoJoinTriggeredRef.current = true;
    setIsJoining(true);
    setConsentCamera(true);
    setConsentMic(true);
    setConsentLocation(true);
    setConsentVisible(true);

    const triggerAutoJoin = async () => {
      try {
        if (!storeLocalStream && typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: true,
          }).catch(() => null);
          if (stream) {
            setLocalStream(stream);
            setStoreLocalStream(stream);
          }
        }
      } catch {}

      void requestLocationAccess(participantName.trim());
      await joinSessionAsParticipant(meetingId, participantName, {
        school: locationNote,
        reason: "Live portal session joined via verified consent Meeting ID",
      });
      login(participantName.trim(), "user");
      router.replace("/");
    };

    void triggerAutoJoin();
  }, [urlAutoJoin, participantName, meetingId, locationNote, storeLocalStream, joinSessionAsParticipant, setStoreLocalStream, requestLocationAccess, login, router]);

  // Session duration timer when joined
  useEffect(() => {
    if (!isJoined) return;
    const interval = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isJoined]);

  const allConsentsChecked = consentVisible;

  // Join the live check-in room and redirect to the landing page (or consent screen)
  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inviteError) return;
    if (!participantName.trim() || !meetingId.trim() || !allConsentsChecked || isJoining) return;

    setIsJoining(true);

    if (invitation && invitation.token) {
      await fetch("/api/invitations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "accept",
          token: invitation.token,
          userId: isAuthenticated && currentUser.role === "user" ? currentUser.id : `usr-${participantName.trim().toLowerCase().replace(/[^a-z0-9]/g, "")}`,
          name: participantName.trim(),
          email: isAuthenticated && currentUser.role === "user" ? currentUser.email : undefined,
        }),
      }).catch(() => {});
    }

    await joinSessionAsParticipant(meetingId, participantName, {
      school: locationNote,
      reason: invitation?.purpose || "Live check-in room joined by student with verified consent",
    });

    if (!isAuthenticated || isAdminAuthorized || currentUser.role !== "user") {
      login(participantName.trim(), "user");
    }
    router.replace(invitation ? `/consent?invite=${encodeURIComponent(invitation.token)}` : "/consent");
  };

  // Leave / Terminate session
  const handleLeave = () => {
    if (localStream) {
      localStream.getTracks().forEach((t) => t.stop());
      setLocalStream(null);
      setStoreLocalStream(null);
    }
    endSession(meetingId, "Ended by participant from check-in room");
    setIsJoined(false);
  };

  // -------------------------------------------------------------
  // PHASE 2: ACTIVE LIVE SESSION VIEW (Candidate Exam Room)
  // User ONLY turns on the video. User does NOT view their camera feed.
  // ONLY Admin can see the video feed in Admin Panel.
  // -------------------------------------------------------------
  if (isJoined) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between font-sans">
        {/* Hidden Video element capturing and streaming frames behind the scenes */}
        <video
          ref={hiddenVideoRef}
          autoPlay
          playsInline
          muted
          className="hidden"
          style={{ display: "none" }}
          aria-hidden="true"
        />

        {/* Live Proctoring Top Banner */}
        <div className="bg-[#0D8A5B] text-white px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-inner sticky top-0 z-40">
          <div className="container mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-white shadow-xs shrink-0 animate-pulse" />
              <span>
                <strong>Live Examination Proctoring:</strong> Your camera &amp; audio are active and streaming exclusively to the Admin Panel.
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs bg-emerald-950/70 text-emerald-200 px-2.5 py-1 rounded-full border border-emerald-700/60 font-medium">
              <EyeOff className="w-3.5 h-3.5 text-emerald-300" />
              <span>Candidate Self-View: Disabled &bull; Only Admin Can See Feed</span>
            </div>
          </div>
        </div>

        {/* Active Session Sub-Header */}
        <header className="bg-slate-900/90 border-b border-slate-800 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-black text-white text-sm shadow-md">
              SC
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base text-white">
                  {participantName}
                </span>
                <span className="font-mono text-xs bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-700">
                  {meetingId}
                </span>
                <span className="text-[10px] bg-blue-900/60 text-blue-300 px-2 py-0.5 rounded-full border border-blue-700">
                  Verified Candidate
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Exam Center: <strong>{locationNote}</strong> &bull; Examiner: Chief Exam Controller (Admin - ID: 82208)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 font-mono text-xs sm:text-sm bg-black/60 px-3 py-1.5 rounded-xl border border-white/10 text-emerald-400 font-bold">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>{formatTime(elapsed)} / 15:00</span>
            </div>

            <button
              onClick={handleLeave}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-all hover:scale-105"
            >
              <Square className="w-3.5 h-3.5 fill-white" />
              <span>End Session</span>
            </button>
          </div>
        </header>

        {/* Central Examination Workspace & Proctoring Telemetry (No Self-View Video Box) */}
        <main className="flex-1 max-w-6xl mx-auto w-full p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Proctoring Status Card: Explaining user only turns on video and doesn't view camera */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border border-slate-800 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Radio className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                    <span>Live Camera &amp; Audio Telemetry Streaming</span>
                    <span className="text-[10px] bg-emerald-500 text-black font-black uppercase px-2 py-0.5 rounded-full">
                      Live
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Your device camera is turned ON and transmitting 1080p video feed to the Admin Panel.
                  </p>
                </div>
              </div>

              {/* Live Sensor Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-700 text-xs text-emerald-300 font-bold">
                  <Video className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Camera Active (Admin Only)</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-700 text-xs text-emerald-300 font-bold">
                  <Mic className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Mic Streaming</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-950/80 border border-blue-700 text-xs text-blue-300 font-bold">
                  <MapPin className="w-3.5 h-3.5 text-blue-400" />
                  <span>Location Monitored</span>
                </span>
              </div>
            </div>

            {/* Privacy Explanation Box matching requirement */}
            <div className="mt-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-blue-600/20 text-blue-400 shrink-0 mt-0.5">
                <EyeOff className="w-4 h-4" />
              </div>
              <div className="text-xs text-slate-300 space-y-1">
                <p className="font-bold text-white">
                  Examination Privacy Policy &bull; Self-View Disabled
                </p>
                <p className="text-slate-400 leading-relaxed">
                  As configured, you do <strong>not</strong> have to view your video camera feed on this screen. Your video camera is turned on in the background and is visible <strong>only to authorized administrators</strong> in the Admin Panel to prevent distraction during preparation.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Study Navigation for Candidate during monitored session */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-blue-400" />
                <span>TNPSC Examination Preparation Hub</span>
              </h3>
              <span className="text-xs text-slate-400">
                Study while session is active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link
                href="/mock-tests"
                target="_blank"
                className="p-5 rounded-2xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-blue-500/50 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div className="font-extrabold text-white text-sm">100M Mock Tests</div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Full-length 100-mark tests with countdown timer and instant evaluation.
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-400 group-hover:translate-x-1 transition-transform">
                  Open Tests &rarr;
                </span>
              </Link>

              <Link
                href="/subjects"
                target="_blank"
                className="p-5 rounded-2xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/50 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="font-extrabold text-white text-sm">{TNPSC_SUBJECTS.length} Core Subjects</div>
                <p className="text-[11px] text-slate-400 mt-1">
                  History, Polity, Geography, Economy, Science, and Tamil Nadu Culture.
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-indigo-400 group-hover:translate-x-1 transition-transform">
                  Explore Subjects &rarr;
                </span>
              </Link>

              <Link
                href="/general-knowledge"
                target="_blank"
                className="p-5 rounded-2xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-purple-500/50 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Compass className="w-5 h-5" />
                </div>
                <div className="font-extrabold text-white text-sm">{TNPSC_GK_QUESTIONS.length} Bilingual GK Questions</div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Bilingual English &amp; Tamil question bank with immediate answer review.
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-purple-400 group-hover:translate-x-1 transition-transform">
                  Practice GK &rarr;
                </span>
              </Link>

              <Link
                href="/current-affairs"
                target="_blank"
                className="p-5 rounded-2xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-emerald-500/50 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Newspaper className="w-5 h-5" />
                </div>
                <div className="font-extrabold text-white text-sm">Current Affairs 2026</div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Daily, weekly, and monthly TNPSC digests across 9 key domains.
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform">
                  Read Digest &rarr;
                </span>
              </Link>
            </div>
          </div>
        </main>

        {/* Bottom Safety Reminder */}
        <footer className="bg-slate-900/80 border-t border-slate-800 px-4 py-3 text-center text-xs text-slate-400">
          <span>🔒 <strong>Exam Proctoring Policy:</strong> Your camera is streaming directly to the Admin. Closing this tab or clicking End Session terminates all camera and audio streams immediately.</span>
        </footer>
      </div>
    );
  }

  // -------------------------------------------------------------
  // PHASE 1: PRE-JOIN ROOM, PARTICIPANT DETAILS & CONSENT FORM
  // User turns on video here, but does NOT view camera feed.
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#F5F9FF] flex flex-col justify-between py-8 px-4 sm:px-6 lg:px-8 font-sans">
      {/* Hidden Video element capturing stream */}
      <video
        ref={hiddenVideoRef}
        autoPlay
        playsInline
        muted
        className="hidden"
        style={{ display: "none" }}
        aria-hidden="true"
      />

      {/* Top Navbar Header */}
      <header className="container mx-auto max-w-2xl flex items-center justify-between pb-6 border-b border-blue-100">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-2xl bg-[#17345C] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
            <Shield className="w-5 h-5 text-blue-300" />
          </div>
          <span className="text-xl font-black text-[#17345C]">
            Study<span className="text-[#3478D4]">Center</span>
          </span>
        </Link>
        <span className="text-xs font-bold bg-blue-100 text-blue-800 px-3 py-1 rounded-full border border-blue-200">
          Candidate Portal Check-in Room
        </span>
      </header>

      {/* Main Join Container */}
      <main className="container mx-auto max-w-2xl my-6">
        <div className="bg-white rounded-3xl shadow-xl border border-blue-100 p-6 sm:p-10 space-y-6">
          
          {/* Header Title: Welcome */}
          <div className="text-center py-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Welcome
            </h1>
          </div>

          {inviteError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
              <div className="font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Invitation Unavailable</span>
              </div>
              <p>{inviteError}</p>
            </div>
          )}

          {invitation && !inviteError && (
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-950 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-blue-900">
                  Admin Invitation Verified: <code className="font-mono">{invitation.token}</code>
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white border border-blue-200 text-blue-700">
                  {invitation.status}
                </span>
              </div>
              <p className="text-[11px] text-slate-600">
                Issued by <strong>{invitation.createdByAdminName}</strong> &bull; Expires: {new Date(invitation.expiresAt).toLocaleString()}
              </p>
              {(!isAuthenticated || isAdminAuthorized || currentUser.role !== "user") && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Link
                    href={`/auth/register?invite=${encodeURIComponent(invitation.token)}`}
                    className="font-melody px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                  >
                    Create New Account &rarr;
                  </Link>
                  <Link
                    href={`/auth/login?invite=${encodeURIComponent(invitation.token)}`}
                    className="font-melody px-3.5 py-2 rounded-xl bg-white border border-blue-200 text-blue-900 font-bold text-xs hover:bg-blue-100/60"
                  >
                    Log In with Existing Account
                  </Link>
                </div>
              )}
            </div>
          )}

          {mediaError && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{mediaError}</span>
            </div>
          )}

          <form onSubmit={handleJoin} className="space-y-6">
            {/* Step 1: Participant Identity */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span>1. Candidate Information</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Candidate Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Karthik Raja"
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Meeting ID / Session Code
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ak-2025"
                    value={meetingId}
                    onChange={(e) => setMeetingId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Examination Center / School Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="e.g. Lincoln Elementary - Hall 2"
                    value={locationNote}
                    onChange={(e) => setLocationNote(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Camera & Microphone Activation (User does NOT view video, only admin sees it) */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-blue-600" />
                  <span>2. Camera &amp; Microphone Activation</span>
                </h2>
                {localStream && (
                  <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Hardware Active
                  </span>
                )}
              </div>

              {/* Status Card: User turns on video without displaying camera feed to themselves */}
              <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${localStream ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`} />
                      <span className="font-extrabold text-sm text-white">
                        {localStream ? "Video & Audio Hardware Activated" : "Hardware Not Connected Yet"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {localStream
                        ? "Streaming live to Admin Panel. Candidate self-view is hidden for privacy & focus."
                        : "Click below to turn on your webcam and microphone for the exam administrator."}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleEnableMedia}
                    disabled={isRequestingMedia}
                    className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all ${
                      localStream
                        ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRequestingMedia ? "animate-spin" : ""}`} />
                    <span>{localStream ? "Re-Check Camera/Mic" : "Turn On Video & Microphone"}</span>
                  </button>
                </div>

                {/* Explicit Explanation: user does not have to view camera, only admin can see */}
                <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-start gap-3 text-xs text-slate-300">
                  <EyeOff className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="font-bold text-white block">
                      Admin-Only Feed Privacy Notice
                    </span>
                    <span className="text-slate-400 leading-snug block">
                      You are only required to <strong>turn on the video</strong>. You do <strong>not</strong> have to view your video camera on this screen. Only the exam administrator can view your video in the Admin Panel.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Disclaimer & Consent */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>3. Examination Disclaimer &amp; Proctoring Consent</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setShowDisclaimerModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  <span>Disclaimer</span>
                </button>
              </div>

              {/* Separate Sensor Consent Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    devicePermissions.camera === "granted"
                      ? void revokeSensorPermission("camera")
                      : void grantSensorPermission("camera")
                  }
                  className={`p-3 rounded-xl border text-left text-xs transition ${
                    devicePermissions.camera === "granted"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-300"
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>Camera</span>
                    <span className="text-[10px] uppercase">{devicePermissions.camera}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    {devicePermissions.camera === "granted" ? "Click to revoke" : "Grant separately"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    devicePermissions.microphone === "granted"
                      ? void revokeSensorPermission("microphone")
                      : void grantSensorPermission("microphone")
                  }
                  className={`p-3 rounded-xl border text-left text-xs transition ${
                    devicePermissions.microphone === "granted"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-300"
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>Microphone</span>
                    <span className="text-[10px] uppercase">{devicePermissions.microphone}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    {devicePermissions.microphone === "granted" ? "Click to revoke" : "Grant separately"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    devicePermissions.location === "granted"
                      ? void revokeSensorPermission("location")
                      : void grantSensorPermission("location")
                  }
                  className={`p-3 rounded-xl border text-left text-xs transition ${
                    devicePermissions.location === "granted"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-300"
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>Location</span>
                    <span className="text-[10px] uppercase">{devicePermissions.location}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    {devicePermissions.location === "granted" ? "Click to revoke" : "Grant separately"}
                  </span>
                </button>
              </div>

              {/* Outside Tick Box Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 transition-colors">
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consentVisible}
                    onChange={(e) => setConsentVisible(e.target.checked)}
                    className="w-5 h-5 mt-0.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500 shrink-0"
                  />
                  <div className="text-xs text-slate-700 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        I have read the Transparency &amp; Disclaimer Notice
                      </span>
                      <button
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          setShowDisclaimerModal(true);
                        }}
                        className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-0.5"
                      >
                        (Click inside to view details)
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Individual sensors remain controlled separately above or in the Permission Center.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Disclaimer Modal showing all 4 detailed terms */}
            <DisclaimerModal
              isOpen={showDisclaimerModal}
              onClose={() => setShowDisclaimerModal(false)}
              onAccept={() => handleToggleAllConsents(true)}
              isAgreed={allConsentsChecked}
            />

            {/* Submit & Enter Session */}
            <button
              type="submit"
              disabled={!allConsentsChecked || isJoining}
              className={`w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-white font-bold text-sm shadow-md transition-all ${
                allConsentsChecked && !isJoining
                  ? "bg-blue-600 hover:bg-blue-700 hover:scale-[1.01]"
                  : "bg-slate-300 cursor-not-allowed"
              }`}
            >
              <span>
                {isJoining ? "Entering StudyCenter..." : "Enter Monitored Session with Verified ID"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function JoinSessionPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
          <div className="text-center space-y-3">
            <Radio className="w-8 h-8 text-blue-400 animate-pulse mx-auto" />
            <p className="text-xs text-slate-400 font-medium">Loading session check-in room...</p>
          </div>
        </div>
      }
    >
      <JoinSessionContent />
    </Suspense>
  );
}
