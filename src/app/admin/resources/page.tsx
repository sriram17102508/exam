"use client";

import RecordingManagementPanel from "@/components/admin/RecordingManagementPanel";

import React, { useState, useEffect } from "react";
import { RecordingClip, Subject, MockTest } from "@/types";
import {
  FolderArchive,
  Video,
  Mic,
  FileText,
  Play,
  Download,
  Trash2,
  Calendar,
  Clock,
  HardDrive,
  ShieldAlert,
  Search,
  Plus,
  BookOpen,
  Award,
  Layers,
  Sparkles,
  ExternalLink,
} from "lucide-react";

export default function AdminResourcesPage() {
  const [activeTab, setActiveTab] = useState<"recordings" | "curriculum" | "mocktests">("recordings");
  const [recordings, setRecordings] = useState<RecordingClip[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [mockTests, setMockTests] = useState<MockTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingClip, setPlayingClip] = useState<RecordingClip | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [recRes, subRes, mockRes] = await Promise.all([
          fetch("/api/recordings"),
          fetch("/api/subjects"),
          fetch("/api/mock-tests"),
        ]);

        if (recRes.ok) {
          const recData = await recRes.json();
          setRecordings(recData.recordings || []);
        }
        if (subRes.ok) {
          const subData = await subRes.json();
          setSubjects(subData.subjects || []);
        }
        if (mockRes.ok) {
          const mockData = await mockRes.json();
          setMockTests(mockData.mockTests || []);
        }
      } catch (err) {
        console.error("Failed to load resources:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleDeleteRecording = async (clipId: string) => {
    if (!confirm("Are you sure you want to permanently delete this authorized recording clip?")) return;

    try {
      const res = await fetch(`/api/recordings?id=${clipId}`, { method: "DELETE" });
      if (res.ok) {
        setRecordings((prev) => prev.filter((r) => r.id !== clipId));
        if (playingClip?.id === clipId) setPlayingClip(null);
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                <FolderArchive className="w-6 h-6 text-blue-600" />
                Centralized Resources & Recording Repository
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Audited media clips (max 30-sec authorized check-in clips), exam syllabi, and practice tests.
              </p>
            </div>

            {/* Storage Policy Badge */}
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3.5 py-1.5 rounded-xl text-xs font-semibold">
              <ShieldAlert className="w-4 h-4 text-emerald-600" />
              <span>Retention Policy: Transparent 30-Day Auto-Purge</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs w-fit mb-6">
            <button
              onClick={() => setActiveTab("recordings")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === "recordings"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Video className="w-4 h-4" />
              <span>Authorized Recordings ({recordings.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("curriculum")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === "curriculum"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Curriculum Materials ({subjects.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("mocktests")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === "mocktests"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Mock Examinations ({mockTests.length})</span>
            </button>
          </div>

          {/* Tab 1: Authorized Video & Audio Recordings */}
          {activeTab === "recordings" && (
            <div className="space-y-6">
              {/* Media Preview Player Modal/Box */}
              {playingClip && (
                <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-rose-500 animate-pulse" />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Authorized Playback: {playingClip.title}
                      </span>
                    </div>
                    <button
                      onClick={() => setPlayingClip(null)}
                      className="text-xs font-bold text-slate-400 hover:text-white px-2 py-1 bg-slate-800 rounded-lg"
                    >
                      Close Player
                    </button>
                  </div>

                  <div className="aspect-video bg-black rounded-2xl overflow-hidden flex items-center justify-center relative mb-4 p-4">
                    {playingClip.type === "audio" ? (
                      <audio
                        controls
                        autoPlay
                        src={playingClip.fileUrl}
                        className="w-full max-w-lg"
                      />
                    ) : (
                      <video
                        controls
                        autoPlay
                        src={playingClip.fileUrl}
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
                    <div>
                      <span>Account: {playingClip.accountName} ({playingClip.accountId})</span>
                      <span className="mx-2">•</span>
                      <span>Recorded: {new Date(playingClip.recordedAt || playingClip.createdAt).toLocaleString()}</span>
                    </div>

                    <a
                      href={playingClip.fileUrl}
                      download
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition"
                    >
                      <Download className="w-3.5 h-3.5" /> Download WebM
                    </a>
                  </div>
                </div>
              )}

              {/* Recordings Grid */}
              {recordings.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs max-w-lg mx-auto">
                  <Video className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-slate-800 mb-1">No recordings captured</h3>
                  <p className="text-xs text-slate-500">
                    Live check-in clips will appear here only when explicitly initiated by an authorized guardian with visible user consent.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {recordings.map((clip) => (
                    <div
                      key={clip.id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                    >
                      <div className="p-5">
                        <div className="flex items-start justify-between mb-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              clip.type === "video"
                                ? "bg-blue-50 text-blue-700 border border-blue-200"
                                : "bg-purple-50 text-purple-700 border border-purple-200"
                            }`}
                          >
                            {clip.type} Clip ({clip.format || "webm"})
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-600">
                            {clip.durationSeconds}s / 30s max
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 mb-1 leading-snug">
                          {clip.title}
                        </h3>
                        <p className="text-xs text-slate-500 mb-4">
                          Account: <span className="font-semibold text-slate-700">{clip.accountName}</span>
                        </p>

                        <div className="space-y-1.5 text-[11px] text-slate-500 pt-3 border-t border-slate-100">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              {new Date(clip.recordedAt || clip.createdAt).toLocaleString()}
                            </span>
                            <span>
                              {(clip.fileSizeMb !== undefined
                                ? clip.fileSizeMb
                                : clip.fileSizeBytes / (1024 * 1024)
                              ).toFixed(1)}{" "}
                              MB
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          onClick={() => setPlayingClip(clip)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" /> Play Preview
                        </button>

                        <div className="flex items-center gap-1">
                          <a
                            href={clip.fileUrl}
                            download
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition"
                            title="Download Clip"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => handleDeleteRecording(clip.id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition"
                            title="Delete Recording"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Curriculum Subjects & Topics */}
          {activeTab === "curriculum" && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Subject Curriculum & Handout Inventory
                  </h3>
                  <p className="text-xs text-slate-500">
                    Live dynamic learning content served directly to examination students.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {subjects.map((s) => (
                  <div key={s.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-bold text-slate-900 text-sm">{s.name}</h4>
                      <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                        {s.targetExam}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mb-3">{s.description}</p>
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-200">
                      <span>{s.topicsCount} Chapters • {s.materialsCount} Handouts</span>
                      <a
                        href={`/subjects/${s.slug}`}
                        target="_blank"
                        className="text-blue-600 font-bold hover:underline flex items-center gap-1"
                      >
                        Preview Syllabus <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Mock Test Papers */}
          {activeTab === "mocktests" && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    100-Mark Examination Papers
                  </h3>
                  <p className="text-xs text-slate-500">
                    Timed papers with verified solutions and automatic scoring.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {mockTests.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-4"
                  >
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{t.title}</h4>
                      <div className="text-xs text-slate-500 mt-1 flex gap-3">
                        <span>{t.totalQuestions} Questions</span>
                        <span>•</span>
                        <span>{t.totalMarks} Marks</span>
                        <span>•</span>
                        <span>{t.durationMinutes} Minutes</span>
                      </div>
                    </div>
                    <a
                      href={`/mock-tests/${t.id}`}
                      target="_blank"
                      className="px-3.5 py-1.5 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-700 transition"
                    >
                      Open Exam Room
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        <RecordingManagementPanel />
        </div>
      );
    }
