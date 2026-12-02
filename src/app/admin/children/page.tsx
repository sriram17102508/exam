"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Child } from "@/types";
import {
  Users,
  Plus,
  Search,
  Smartphone,
  ShieldCheck,
  Battery,
  Clock,
  Edit2,
  Trash2,
  Video,
  X,
  CheckCircle2,
  AlertCircle,
  MapPin,
  ExternalLink,
  RotateCcw,
  Share2,
  Copy,
  Check,
  Radio,
  Send,
  MessageCircle,
  GraduationCap,
} from "lucide-react";

export default function ChildrenManagementPage() {
  const {
    childrenList,
    addChild,
    updateChild,
    deleteChild,
    clearAllChildren,
    resetSampleChildren,
    createSessionRequest,
  } = useStore();

  const [search, setSearch] = useState("");
  const [selectedChildModal, setSelectedChildModal] = useState<Child | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // New Candidate form state
  const [name, setName] = useState("");
  const [age, setAge] = useState(24);
  const [grade, setGrade] = useState("TNPSC Group 1");
  const [schoolName, setSchoolName] = useState("");

  // Share Login Link Modal state
  const [shareModalData, setShareModalData] = useState<{
    isOpen: boolean;
    meetingId: string;
    childName: string;
    schoolName: string;
    joinUrl: string;
  }>({
    isOpen: false,
    meetingId: "",
    childName: "",
    schoolName: "",
    joinUrl: "",
  });
  const [copiedLink, setCopiedLink] = useState(false);

  // Deduplicate candidates by name and id
  const uniqueChildren = Array.from(
    new Map(childrenList.map((c) => [c.name.trim().toLowerCase(), c])).values()
  );

  const filteredChildren = uniqueChildren.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.schoolName.toLowerCase().includes(search.toLowerCase()) ||
    c.grade.toLowerCase().includes(search.toLowerCase()) ||
    c.deviceName.toLowerCase().includes(search.toLowerCase())
  );

  // Handle Save Candidate Profile
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const candidateCenter = schoolName || "Chennai Central Exam Academy";
    const candidateAge = Number(age) || 24;
    const candidateExam = grade || "TNPSC Group 1";

    addChild({
      name,
      age: candidateAge,
      grade: candidateExam,
      schoolName: candidateCenter,
      deviceName: `${name.split(" ")[0]}'s Exam Terminal`,
      connectionStatus: "online",
      batteryLevel: 98,
      consentStatus: "granted",
      lastActive: "Just now",
      currentLocation: {
        latitude: 13.0827,
        longitude: 80.2707,
        address: `${candidateCenter}, Room 101`,
        lastUpdated: "Just now",
      },
    });

    // Generate Meeting Code & direct link
    const newMeetingId = "ak-2025";
    createSessionRequest("acc-01", 90, `Candidate Proctoring for ${name}`);

    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const joinUrl = `${origin}/session/join?id=${newMeetingId}&name=${encodeURIComponent(name)}&school=${encodeURIComponent(candidateCenter)}`;

    setShareModalData({
      isOpen: true,
      meetingId: newMeetingId,
      childName: name,
      schoolName: candidateCenter,
      joinUrl,
    });

    setName("");
    setAge(24);
    setGrade("TNPSC Group 1");
    setSchoolName("");
    setIsAddModalOpen(false);
  };

  // Open Share Login Link for existing profile
  const handleOpenShareForChild = (child: Child) => {
    const meetingId = "ak-2025";
    createSessionRequest(child.id, 90, `Examination Session for ${child.name}`);
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const center = child.schoolName || child.currentLocation?.address || "Chennai Central Exam Academy";
    const joinUrl = `${origin}/session/join?id=${meetingId}&name=${encodeURIComponent(child.name)}&school=${encodeURIComponent(center)}`;

    setShareModalData({
      isOpen: true,
      meetingId,
      childName: child.name,
      schoolName: center,
      joinUrl,
    });
  };

  const handleCopyLink = () => {
    if (!shareModalData.joinUrl) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareModalData.joinUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChildModal) return;

    updateChild(selectedChildModal.id, {
      name: selectedChildModal.name,
      grade: selectedChildModal.grade,
      schoolName: selectedChildModal.schoolName,
      age: selectedChildModal.age,
    });

    setIsEditModalOpen(false);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight flex items-center gap-2.5">
            <GraduationCap className="w-8 h-8 text-blue-600" />
            <span>Candidate Examination Profiles</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage registered TNPSC candidates, generate secure exam session links, and oversee proctoring status.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {uniqueChildren.length > 0 ? (
            <button
              onClick={clearAllChildren}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors shadow-xs"
              title="Remove all candidate records"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Candidates</span>
            </button>
          ) : (
            <button
              onClick={resetSampleChildren}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore 4 TNPSC Aspirants</span>
            </button>
          )}

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Candidate</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex items-center justify-between gap-4 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative w-full max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate name, exam, center..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>
        <div className="text-xs font-semibold text-slate-500">
          Showing {filteredChildren.length} of {uniqueChildren.length} candidates
        </div>
      </div>

      {/* Candidates Grid */}
      {filteredChildren.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredChildren.map((child) => (
            <div
              key={child.id}
              className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header with Avatar, Name, Target Exam & Status Pill */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={child.avatarUrl}
                      alt={child.name}
                      className="w-14 h-14 rounded-full object-cover border border-slate-200 shadow-xs"
                    />

                    <div>
                      <h3 className="font-extrabold text-slate-900 text-lg leading-tight">
                        {child.name}
                      </h3>
                      <div className="text-xs text-blue-700 font-bold mt-0.5">
                        {child.grade} &bull; {child.age} yrs
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full capitalize ${
                      child.connectionStatus === "online"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : child.connectionStatus === "idle"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : "bg-slate-100 text-slate-600 border border-slate-200"
                    }`}
                  >
                    {child.connectionStatus === "online"
                      ? "Online"
                      : child.connectionStatus === "idle"
                      ? "Standby"
                      : "Offline"}
                  </span>
                </div>

                {/* Device, Battery & Location */}
                <div className="space-y-2 py-3 text-xs sm:text-[13px]">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-slate-400">Terminal:</span>
                    <span className="font-medium text-slate-800 truncate max-w-[220px]">
                      {child.deviceName}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-slate-400">System Health:</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Battery className="w-3.5 h-3.5 text-slate-400" />
                      {child.batteryLevel}%
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-slate-400">Exam Center:</span>
                    <span className="font-medium text-slate-800 truncate max-w-[220px]">
                      {child.currentLocation?.address || child.schoolName}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Row */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">
                  Updated: {child.lastActive || "Just now"}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenShareForChild(child)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 transition-colors"
                    title="Share Login Link with Candidate"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Share Link</span>
                  </button>

                  <button
                    onClick={() => handleOpenShareForChild(child)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline transition-colors px-2 py-1"
                  >
                    <span>Check In &rarr;</span>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedChildModal(child);
                      setIsEditModalOpen(true);
                    }}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    title="Edit Candidate Profile"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => deleteChild(child.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Remove Profile"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center max-w-md mx-auto shadow-xs">
          <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-500 flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">No Candidates Enrolled</h3>
          <p className="text-xs text-slate-500 mb-6">
            All candidate profiles have been removed. Click below to add a new TNPSC aspirant or restore sample candidate records.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={resetSampleChildren}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
            >
              Restore 4 Aspirants
            </button>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
            >
              + Add Candidate
            </button>
          </div>
        </div>
      )}

      {/* Add Candidate Profile Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 animate-in zoom-in-95 duration-200 shadow-2xl border border-blue-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-lg">
                Register Candidate Profile
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 mt-6">
              {/* CANDIDATE FULL NAME */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  CANDIDATE FULL NAME
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Karthik Raja"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white bg-slate-50"
                />
              </div>

              {/* AGE & TARGET EXAM */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    AGE
                  </label>
                  <input
                    type="number"
                    min={18}
                    max={50}
                    required
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    TARGET EXAM
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TNPSC Group 1"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white bg-slate-50"
                  />
                </div>
              </div>

              {/* EXAMINATION CENTER / DISTRICT */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  EXAMINATION CENTER / DISTRICT
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chennai Central Examination Academy"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white bg-slate-50"
                />
              </div>

              {/* CANCEL & SAVE CANDIDATE PROFILE */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-600/20 transition-all hover:scale-[1.02]"
                >
                  Save Candidate Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Share Candidate Direct Login Link Modal */}
      {shareModalData.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 animate-in zoom-in-95 duration-200 shadow-2xl border border-blue-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                    Candidate Exam Link Ready to Share
                  </h3>
                  <p className="text-xs text-slate-500">
                    Send to candidate or open in their examination terminal
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShareModalData({ ...shareModalData, isOpen: false })}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-5 p-4 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-blue-200 font-bold">
                  Generated Session ID
                </span>
                <span className="font-mono text-base font-black text-amber-300 bg-white/10 px-2.5 py-0.5 rounded-lg border border-white/20">
                  {shareModalData.meetingId}
                </span>
              </div>
              <div className="text-xs text-slate-200 flex items-center justify-between pt-1 border-t border-white/10">
                <span>Candidate: <strong>{shareModalData.childName}</strong></span>
                <span>Center: <strong>{shareModalData.schoolName}</strong></span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Direct Candidate Portal Session Link
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareModalData.joinUrl}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono text-slate-700 select-all focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleCopyLink}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs ${
                    copiedLink
                      ? "bg-emerald-600 text-white"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Opening this link pre-fills candidate credentials. Live camera and telemetry connect to the Admin Proctoring Panel.
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Join TNPSC Examination Session: ${shareModalData.joinUrl}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>

                <a
                  href={`mailto:?subject=${encodeURIComponent(
                    `TNPSC Exam Session Link - ${shareModalData.childName}`
                  )}&body=${encodeURIComponent(
                    `Hello,\n\nPlease click the following link to join your examination session:\n${shareModalData.joinUrl}\n\nSession ID: ${shareModalData.meetingId}\n\nThank you.`
                  )}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Email</span>
                </a>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={shareModalData.joinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-black transition-colors"
                >
                  <span>Open As Candidate</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  onClick={() => setShareModalData({ ...shareModalData, isOpen: false })}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Candidate Modal */}
      {isEditModalOpen && selectedChildModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-base">Edit {selectedChildModal.name}&apos;s Profile</h3>
              <button onClick={() => setIsEditModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 mt-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Candidate Name
                </label>
                <input
                  type="text"
                  required
                  value={selectedChildModal.name}
                  onChange={(e) =>
                    setSelectedChildModal({ ...selectedChildModal, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    required
                    value={selectedChildModal.age}
                    onChange={(e) =>
                      setSelectedChildModal({ ...selectedChildModal, age: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Target Exam
                  </label>
                  <input
                    type="text"
                    required
                    value={selectedChildModal.grade}
                    onChange={(e) =>
                      setSelectedChildModal({ ...selectedChildModal, grade: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Exam Center
                </label>
                <input
                  type="text"
                  required
                  value={selectedChildModal.schoolName}
                  onChange={(e) =>
                    setSelectedChildModal({ ...selectedChildModal, schoolName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
