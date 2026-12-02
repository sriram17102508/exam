"use client";

import React, { useState } from "react";
import { useStore } from "@/lib/store";
import { Incident, IncidentStatus, IncidentType } from "@/types";
import {
  BellRing,
  AlertTriangle,
  ShieldAlert,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  Clock,
  User,
  MapPin,
  MessageSquare,
  Search,
  Filter,
  X,
  Send,
  PhoneCall,
  Check,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AlertsAndIncidentsPage() {
  const { incidents, updateIncidentStatus, addIncidentNote, currentUser } = useStore();

  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [newNote, setNewNote] = useState("");

  const filteredIncidents = incidents.filter((inc) => {
    const matchesStatus = filterStatus === "all" || inc.status === filterStatus;
    const matchesType = filterType === "all" || inc.type === filterType;
    const matchesSearch =
      inc.title.toLowerCase().includes(search.toLowerCase()) ||
      inc.childName.toLowerCase().includes(search.toLowerCase()) ||
      inc.id.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesType && matchesSearch;
  });

  const handleStatusChange = (newStatus: IncidentStatus) => {
    if (!selectedIncident) return;
    updateIncidentStatus(selectedIncident.id, newStatus, `Status updated to ${newStatus}`);
    setSelectedIncident({ ...selectedIncident, status: newStatus });
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote || !selectedIncident) return;

    addIncidentNote(selectedIncident.id, newNote);
    const updatedNotes = [
      ...selectedIncident.notes,
      {
        id: `note-${Date.now()}`,
        author: currentUser.name,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        message: newNote,
      },
    ];
    setSelectedIncident({ ...selectedIncident, notes: updatedNotes });
    setNewNote("");
  };

  const getStatusBadge = (status: IncidentStatus) => {
    switch (status) {
      case "new":
        return "bg-rose-100 text-rose-800 border-rose-300 animate-pulse";
      case "acknowledged":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "under_review":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "assistance_coordinated":
        return "bg-purple-100 text-purple-800 border-purple-300";
      case "resolved":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "archived":
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getTypeIcon = (type: IncidentType) => {
    switch (type) {
      case "emergency":
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case "device_disconnected":
        return <Smartphone className="w-4 h-4 text-amber-600" />;
      case "permission_revoked":
        return <ShieldAlert className="w-4 h-4 text-purple-600" />;
      case "geofence_exit":
        return <MapPin className="w-4 h-4 text-orange-600" />;
      case "session_completed":
      default:
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
            Alerts & Incident Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time incident triage, automated alerts, and coordinated safety response center.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <span>
              {incidents.filter((i) => i.status !== "resolved" && i.status !== "archived").length} Active Incidents
            </span>
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search incident title, ID, or child..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {[
            "all",
            "new",
            "acknowledged",
            "under_review",
            "assistance_coordinated",
            "resolved",
            "archived",
          ].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all whitespace-nowrap ${
                filterStatus === st
                  ? "bg-[#17345C] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Incidents Table / Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIncidents.map((incident) => (
          <div
            key={incident.id}
            onClick={() => setSelectedIncident(incident)}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono font-bold text-slate-500 flex items-center gap-1.5">
                  {getTypeIcon(incident.type)}
                  <span>{incident.id}</span>
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border capitalize ${getStatusBadge(
                    incident.status
                  )}`}
                >
                  {incident.status.replace("_", " ")}
                </span>
              </div>

              {/* Title & Description */}
              <h3 className="font-extrabold text-slate-900 text-base leading-snug mb-2">
                {incident.title}
              </h3>
              <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
                {incident.description}
              </p>

              {/* Child & Location */}
              <div className="space-y-1.5 py-3 border-t border-slate-100 text-xs">
                <div className="flex items-center gap-2">
                  <img
                    src={incident.childAvatar}
                    alt={incident.childName}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span className="font-bold text-slate-800">{incident.childName}</span>
                </div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{incident.location}</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
              <span>{formatDate(incident.timestamp)}</span>
              <span className="font-bold text-blue-600">Review &bull;</span>
            </div>
          </div>
        ))}
      </div>

      {/* Incident Triage Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-500">
                  {selectedIncident.id}
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border capitalize ${getStatusBadge(
                    selectedIncident.status
                  )}`}
                >
                  {selectedIncident.status.replace("_", " ")}
                </span>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2 className="text-xl font-extrabold text-slate-900 mt-4 mb-1">
              {selectedIncident.title}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed mb-6">
              {selectedIncident.description}
            </p>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 mb-6">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Candidate Profile</span>
                <span className="font-bold text-slate-900">{selectedIncident.childName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Exam Controller</span>
                <span className="font-bold text-slate-900">{selectedIncident.parentName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Authorized Location</span>
                <span className="font-semibold text-slate-900 truncate">{selectedIncident.location}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Assigned Operator</span>
                <span className="font-semibold text-slate-900">{selectedIncident.assignedOperator}</span>
              </div>
            </div>

            {/* Status Transition Action Buttons */}
            <div className="mb-6">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Update Triage Status
              </label>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    "acknowledged",
                    "under_review",
                    "assistance_coordinated",
                    "resolved",
                    "archived",
                  ] as IncidentStatus[]
                ).map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                      selectedIncident.status === status
                        ? "bg-[#17345C] text-white shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    Mark {status.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes & Activity Log */}
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-blue-600" />
                <span>Operator Triage Notes ({selectedIncident.notes.length})</span>
              </h4>

              <div className="space-y-2.5 max-h-48 overflow-y-auto mb-4">
                {selectedIncident.notes.map((note) => (
                  <div key={note.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-900">{note.author}</span>
                      <span className="text-[10px] text-slate-400">{note.time}</span>
                    </div>
                    <p className="text-slate-600">{note.message}</p>
                  </div>
                ))}
              </div>

              {/* Add Note Form */}
              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add an internal triage note..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post</span>
                </button>
              </form>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedIncident(null)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
