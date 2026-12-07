"use client";

import React, { useState, useEffect } from "react";
import { AccountProfile, UserRole } from "@/types";
import { useStore } from "@/lib/store";
import {
  Users,
  Search,
  Filter,
  UserCheck,
  ShieldAlert,
  Smartphone,
  Award,
  Video,
  Mic,
  MapPin,
  Clock,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Edit2,
  Trash2,
  KeyRound,
  Ban,
  Radio,
  ExternalLink,
  Share2,
  Copy,
  Check,
  MessageCircle,
  Send,
  X,
} from "lucide-react";

export default function AdminAccountsPage() {
  const { serverAccounts, serverTelemetry, serverDeviceSessions } = useStore();
  const [accounts, setAccounts] = useState<AccountProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("All");
  const [selectedAccount, setSelectedAccount] = useState<AccountProfile | null>(null);

  // Share Candidate Login Link state
  const [shareModalData, setShareModalData] = useState<{
    isOpen: boolean;
    meetingId: string;
    candidateName: string;
    school: string;
    joinUrl: string;
  }>({
    isOpen: false,
    meetingId: "",
    candidateName: "",
    school: "",
    joinUrl: "",
  });
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShareLoginLink = (acc: AccountProfile) => {
    const meetingId = "ak-2025";
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const joinUrl = `${origin}/session/join?id=${meetingId}&name=${encodeURIComponent(acc.name)}&school=${encodeURIComponent(acc.schoolOrCenter || "Study Center")}`;

    setShareModalData({
      isOpen: true,
      meetingId,
      candidateName: acc.name,
      school: acc.schoolOrCenter || "Study Center",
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

  useEffect(() => {
    async function loadAccounts() {
      try {
        const res = await fetch("/api/telemetry", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          const list = data.accounts || [];
          setAccounts(list);
          if (list.length > 0 && !selectedAccount) {
            setSelectedAccount(list[0]);
          }
        }
      } catch (err) {
        console.error("Failed to load accounts:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAccounts();
  }, [selectedAccount]);

  useEffect(() => {
    const merged = serverAccounts.map((acc) => {
      const live = serverTelemetry[acc.id];
      if (!live) return acc;
      return {
        ...acc,
        cameraStatus: live.cameraActive ? "granted" : live.cameraStatus || acc.cameraStatus,
        micStatus: live.micActive ? "granted" : live.micStatus || acc.micStatus,
        locationStatus: live.location?.source === "gps" ? "granted" : live.locationStatus || acc.locationStatus,
        currentLocation: live.location
          ? {
              latitude: live.location.latitude,
              longitude: live.location.longitude,
              address: live.location.address,
              isGps: live.location.source === "gps",
              lastUpdated: live.location.lastUpdated || "Just now",
            }
          : acc.currentLocation,
      };
    });
    if (merged.length > 0) {
      setAccounts(merged);
      setSelectedAccount((prev) => {
        if (!prev) return merged[0] || null;
        return merged.find((m) => m.id === prev.id) || merged[0] || null;
      });
    }
  }, [serverAccounts, serverTelemetry]);

  const filteredAccounts = accounts.filter((acc) => {
    const matchesSearch =
      acc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      acc.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      acc.schoolOrCenter.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole =
      roleFilter === "All" || acc.role.toLowerCase() === roleFilter.toLowerCase();
    return matchesSearch && matchesRole;
  });

  const handleRevokeAllPermissions = (accountId: string) => {
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === accountId) {
          return {
            ...acc,
            cameraStatus: "revoked",
            micStatus: "revoked",
            locationStatus: "revoked",
            liveSessionConsent: "revoked",
          };
        }
        return acc;
      })
    );
    if (selectedAccount?.id === accountId) {
      setSelectedAccount((prev) =>
        prev
          ? {
              ...prev,
              cameraStatus: "revoked",
              micStatus: "revoked",
              locationStatus: "revoked",
              liveSessionConsent: "revoked",
            }
          : null
      );
    }
    alert("Sensor permissions successfully revoked for this account.");
  };

  return (
    <div className="space-y-6">
          {/* Page Title & Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-600" />
                Account & Student Management
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Manage enrolled learners, administrator credentials, authorized safety profiles, and device permissions.
              </p>
            </div>

            {/* Quick Metrics */}
            <div className="flex items-center gap-3">
              <div className="bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 shadow-xs">
                Total: <span className="text-blue-600">{accounts.length}</span>
              </div>
              <div className="bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 shadow-xs flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Online:{" "}
                <span className="text-emerald-600">
                  {accounts.filter((a) => a.connectionStatus === "online").length}
                </span>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, email, or center..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-semibold text-slate-500">Role:</span>
              {(["All", "user", "admin"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                    roleFilter.toLowerCase() === r.toLowerCase()
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {r === "user" ? "Students" : r === "admin" ? "Admins" : "All Roles"}
                </button>
              ))}
            </div>
          </div>

          {/* Accounts Grid & Detail View */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Accounts Table */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 border-b border-slate-100 font-bold text-xs uppercase tracking-wider text-slate-500 flex justify-between items-center">
                <span>Account Directory ({filteredAccounts.length})</span>
                <span className="text-[11px] text-blue-600 font-normal">Click account for full telemetry</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-100">
                      <th className="py-3 px-4">Profile</th>
                      <th className="py-3 px-3">Role & Target</th>
                      <th className="py-3 px-3 text-center">Status</th>
                      <th className="py-3 px-3 text-center">Sensors</th>
                      <th className="py-3 px-3 text-center">Mock Tests</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAccounts.map((acc) => {
                      const isSelected = selectedAccount?.id === acc.id;
                      return (
                        <tr
                          key={acc.id}
                          onClick={() => setSelectedAccount(acc)}
                          className={`cursor-pointer transition ${
                            isSelected ? "bg-blue-50/70" : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={acc.avatarUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"}
                                alt={acc.name}
                                className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                              />
                              <div>
                                <div className="font-bold text-slate-900">{acc.name}</div>
                                <div className="text-[11px] text-slate-400">{acc.email}</div>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-3">
                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-slate-100 text-slate-700 mb-1">
                              {acc.role}
                            </span>
                            <div className="text-[11px] text-slate-600 font-medium truncate max-w-[140px]">
                              {acc.gradeOrTargetExam || "Civil Services"}
                            </div>
                          </td>

                          <td className="py-3.5 px-3 text-center">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                acc.connectionStatus === "online"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  acc.connectionStatus === "online" ? "bg-emerald-500" : "bg-slate-400"
                                }`}
                              />
                              {acc.connectionStatus}
                            </span>
                          </td>

                          <td className="py-3.5 px-3 text-center">
                            <div className="flex items-center justify-center gap-1.5 text-slate-400">
                              <span title={`Camera: ${acc.cameraStatus}`}>
                                <Video
                                  className={`w-3.5 h-3.5 ${
                                    acc.cameraStatus === "granted" ? "text-emerald-500" : "text-slate-300"
                                  }`}
                                />
                              </span>
                              <span title={`Mic: ${acc.micStatus}`}>
                                <Mic
                                  className={`w-3.5 h-3.5 ${
                                    acc.micStatus === "granted" ? "text-emerald-500" : "text-slate-300"
                                  }`}
                                />
                              </span>
                              <span title={`Location: ${acc.locationStatus}`}>
                                <MapPin
                                  className={`w-3.5 h-3.5 ${
                                    acc.locationStatus === "granted" ? "text-emerald-500" : "text-slate-300"
                                  }`}
                                />
                              </span>
                            </div>
                          </td>

                          <td className="py-3.5 px-3 text-center font-bold text-slate-700">
                            {acc.testsAttemptedCount} tests
                            <span className="block text-[10px] text-blue-600 font-semibold">
                              {acc.averageScorePercentage}% avg
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleShareLoginLink(acc);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 mr-2 transition"
                              title="Generate Direct Candidate Login Link"
                            >
                              <Share2 className="w-3 h-3" />
                              <span className="hidden sm:inline">Share Link</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRevokeAllPermissions(acc.id);
                              }}
                              className="text-[11px] font-bold text-rose-600 hover:text-rose-800 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200"
                            >
                              Revoke
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Selected Account Telemetry Card */}
            <div className="lg:col-span-4 space-y-4">
              {selectedAccount ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
                  {/* Account Header */}
                  <div className="text-center pb-4 border-b border-slate-100">
                    <img
                      src={selectedAccount.avatarUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"}
                      alt={selectedAccount.name}
                      className="w-16 h-16 rounded-full object-cover mx-auto mb-2 border-2 border-blue-500 shadow-sm"
                    />
                    <h3 className="text-base font-bold text-slate-900">{selectedAccount.name}</h3>
                    <p className="text-xs text-slate-500">{selectedAccount.email}</p>
                    <span className="inline-block mt-2 px-3 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100 uppercase">
                      {selectedAccount.role} Profile
                    </span>
                  </div>

                  {/* Academic & Device Specs */}
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Center / Institution:</span>
                      <span className="font-semibold text-slate-800">
                        {selectedAccount.schoolOrCenter || "State Study Center"}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Target Exam:</span>
                      <span className="font-semibold text-blue-600">
                        {selectedAccount.gradeOrTargetExam}
                      </span>
                    </div>
                    {(() => {
                      const ds = serverDeviceSessions
                        .filter((d) => d.accountId === selectedAccount.id || d.userId === selectedAccount.userId)
                        .sort((a, b) => (b.lastActive || "").localeCompare(a.lastActive || ""))[0];
                      const tele = serverTelemetry[selectedAccount.id];
                      const activeDevLabel = tele?.deviceName || ds?.deviceName || ds?.deviceModel || `${selectedAccount.registeredDevices || 1} Device(s)`;
                      return (
                        <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                          <span className="text-slate-500 shrink-0">Active Device:</span>
                          <span className="font-semibold text-slate-800 text-right truncate">{activeDevLabel}</span>
                        </div>
                      );
                    })()}
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Completed Topics:</span>
                      <span className="font-semibold text-emerald-600">
                        {selectedAccount.completedTopicsCount} Topics
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Mock Exam Attempts:</span>
                      <span className="font-semibold text-slate-800">
                        {selectedAccount.testsAttemptedCount} papers ({selectedAccount.averageScorePercentage}% avg)
                      </span>
                    </div>
                  </div>

                  {/* Permission Status Matrix */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                      Transparent Sensor Permissions
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="flex items-center gap-2 text-slate-700 font-medium">
                          <Video className="w-4 h-4 text-blue-600" /> Camera Access
                        </span>
                        <span
                          className={`font-bold capitalize text-[11px] ${
                            selectedAccount.cameraStatus === "granted"
                              ? "text-emerald-600"
                              : "text-slate-400"
                          }`}
                        >
                          {selectedAccount.cameraStatus}
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="flex items-center gap-2 text-slate-700 font-medium">
                          <Mic className="w-4 h-4 text-indigo-600" /> Microphone Access
                        </span>
                        <span
                          className={`font-bold capitalize text-[11px] ${
                            selectedAccount.micStatus === "granted"
                              ? "text-emerald-600"
                              : "text-slate-400"
                          }`}
                        >
                          {selectedAccount.micStatus}
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="flex items-center gap-2 text-slate-700 font-medium">
                          <MapPin className="w-4 h-4 text-emerald-600" /> Location Sharing
                        </span>
                        <span
                          className={`font-bold capitalize text-[11px] ${
                            selectedAccount.locationStatus === "granted"
                              ? "text-emerald-600"
                              : "text-slate-400"
                          }`}
                        >
                          {selectedAccount.locationStatus}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="pt-2 space-y-2">
                    <a
                      href={`/admin/accounts/${encodeURIComponent(selectedAccount.id)}`}
                      className="w-full py-2.5 px-3 bg-[#17345C] hover:bg-[#1f4478] text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
                    >
                      <span>Open Full Monitoring Details &rarr;</span>
                    </a>
                    <button
                      onClick={() => handleShareLoginLink(selectedAccount)}
                      className="w-full py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Share Candidate Direct Login Link</span>
                    </button>
                    <button
                      onClick={() => handleRevokeAllPermissions(selectedAccount.id)}
                      className="w-full py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-200 transition"
                    >
                      Revoke All Sensor Permissions
                    </button>
                    <button
                      onClick={() => alert(`Password reset link dispatched to ${selectedAccount.email}`)}
                      className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition"
                    >
                      Trigger Password Reset
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Share Candidate Login Link Modal */}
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
                        Candidate Login Link Ready to Share
                      </h3>
                      <p className="text-xs text-slate-500">
                        Send to candidate or open in their browser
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
                      Generated Meeting ID
                    </span>
                    <span className="font-mono text-base font-black text-amber-300 bg-white/10 px-2.5 py-0.5 rounded-lg border border-white/20">
                      {shareModalData.meetingId}
                    </span>
                  </div>
                  <div className="text-xs text-slate-200 flex items-center justify-between pt-1 border-t border-white/10">
                    <span>Candidate: <strong>{shareModalData.candidateName}</strong></span>
                    <span>Institution: <strong>{shareModalData.school}</strong></span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Direct Candidate Portal Join Link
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
                    Opening this link pre-fills the candidate credentials. Upon ticking the 4 required consents, camera, audio, and location connect live to the Admin Panel.
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `Join StudyCenter Live Examination & Safety Check-in: ${shareModalData.joinUrl}`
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
                        `StudyCenter Portal Login Link - ${shareModalData.candidateName}`
                      )}&body=${encodeURIComponent(
                        `Hello,\n\nPlease click the following link to join your StudyCenter check-in room:\n${shareModalData.joinUrl}\n\nMeeting Code: ${shareModalData.meetingId}\n\nThank you.`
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
        </div>
      );
    }
