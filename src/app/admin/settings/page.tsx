"use client";

import React, { useState } from "react";
import { useStore } from "@/lib/store";
import {
  Settings,
  User,
  Users,
  Smartphone,
  ShieldCheck,
  Bell,
  Lock,
  Shield,
  FileText,
  Save,
  CheckCircle2,
  Trash2,
  KeyRound,
  Download,
  Search,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function SettingsAndSecurityPage() {
  const { currentUser, auditLogs, childrenList, devices, consentRecords } = useStore();

  const [activeTab, setActiveTab] = useState<
    | "profile"
    | "child"
    | "guardian"
    | "device"
    | "permissions"
    | "notifications"
    | "privacy"
    | "security"
    | "audit"
  >("profile");

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [auditSearch, setAuditSearch] = useState("");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const filteredAuditLogs = auditLogs.filter(
    (log) =>
      log.action.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.userName.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.details.toLowerCase().includes(auditSearch.toLowerCase()) ||
      (log.targetChildName && log.targetChildName.toLowerCase().includes(auditSearch.toLowerCase()))
  );

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "child", label: "Child Settings", icon: Users },
    { id: "guardian", label: "Guardians", icon: ShieldCheck },
    { id: "device", label: "Devices", icon: Smartphone },
    { id: "permissions", label: "Permissions", icon: ShieldCheck },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "privacy", label: "Privacy Policy", icon: Shield },
    { id: "security", label: "Security & 2FA", icon: Lock },
    { id: "audit", label: "Audit Logs", icon: FileText },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
            Settings & Security Governance
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure family boundaries, role authorizations, encryption keys, and immutable audit logs.
          </p>
        </div>

        {savedSuccess && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Settings Successfully Updated!</span>
          </div>
        )}
      </div>

      {/* Tabs Row */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                isActive
                  ? "bg-[#17345C] text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Profile Settings */}
      {activeTab === "profile" && (
        <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs max-w-2xl space-y-4">
          <h3 className="font-extrabold text-slate-900 text-base mb-1">Parent Profile Settings</h3>
          <p className="text-xs text-slate-500 mb-4">Manage primary guardian identity and notification contacts.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Full Name</label>
              <input
                type="text"
                defaultValue={currentUser.name}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Email Address</label>
              <input
                type="email"
                disabled
                defaultValue={currentUser.email}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">SMS Emergency Phone</label>
            <input
              type="tel"
              defaultValue="+1 (555) 234-8901"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Child Settings */}
      {activeTab === "child" && (
        <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs max-w-2xl space-y-4">
          <h3 className="font-extrabold text-slate-900 text-base mb-1">Child Safety Defaults</h3>
          <p className="text-xs text-slate-500 mb-4">Set default duration limits and safety thresholds across all child devices.</p>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Default Max Check-in Duration</label>
            <select className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
              <option value="10">10 Minutes (Recommended)</option>
              <option value="15">15 Minutes</option>
              <option value="30">30 Minutes (Maximum Permitted)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Daily Educational Quotas</label>
            <input
              type="text"
              defaultValue="At least 1 Brain Quiz per day"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow"
            >
              <Save className="w-4 h-4" />
              <span>Save Child Rules</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: Guardian Management */}
      {activeTab === "guardian" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs max-w-3xl space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Authorized Family Guardians</h3>
              <p className="text-xs text-slate-500">Only verified guardians have authorization to approve check-in sessions.</p>
            </div>
            <button
              onClick={() => alert("Invite link generated for co-guardian.")}
              className="px-3 py-1.5 bg-blue-600 text-white rounded-xl font-bold text-xs"
            >
              + Invite Co-Guardian
            </button>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"
                  alt="Chief Exam Controller"
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <div className="font-bold text-slate-900 text-sm">Chief Exam Controller (You)</div>
                  <div className="text-[11px] text-slate-500">Authorized Admin Controller &bull; ID: 82208</div>
                </div>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Primary Account
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
                  alt="Admin Proctor"
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <div className="font-bold text-slate-900 text-sm">Admin Proctor</div>
                  <div className="text-[11px] text-slate-500">Assigned Exam Proctor &bull; Monitoring Access</div>
                </div>
              </div>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                Operator Role
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Device Management */}
      {activeTab === "device" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs max-w-3xl space-y-4">
          <h3 className="font-extrabold text-slate-900 text-base mb-1">Paired Hardware Devices</h3>
          <p className="text-xs text-slate-500 mb-4">Each tablet is enrolled with mutual cryptographic certificates.</p>

          <div className="space-y-3">
            {devices.map((dev) => (
              <div key={dev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900 text-sm">{dev.deviceName}</div>
                  <div className="text-[11px] text-slate-500">
                    Model: {dev.model} &bull; Paired with <strong>{dev.childName}</strong>
                  </div>
                </div>
                <button
                  onClick={() => alert(`Reset pairing keys for ${dev.deviceName}`)}
                  className="px-3 py-1.5 bg-white text-rose-700 font-bold text-xs rounded-xl border border-rose-200 hover:bg-rose-50"
                >
                  Unpair Device
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Permission Settings */}
      {activeTab === "permissions" && (
        <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs max-w-2xl space-y-4">
          <h3 className="font-extrabold text-slate-900 text-base mb-1">Sensor Permissions & Governance</h3>
          <p className="text-xs text-slate-500 mb-4">Hardware access switches require explicit confirmation.</p>

          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input type="checkbox" defaultChecked className="w-4 h-4 mt-0.5 text-blue-600 rounded" />
            <div className="text-xs">
              <span className="font-bold text-slate-900 block">Require explicit on-screen banner on child tablet</span>
              <span className="text-[11px] text-slate-500">Never allows invisible video or audio check-ins.</span>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input type="checkbox" defaultChecked className="w-4 h-4 mt-0.5 text-blue-600 rounded" />
            <div className="text-xs">
              <span className="font-bold text-slate-900 block">Auto-stop stream when timer ends</span>
              <span className="text-[11px] text-slate-500">Immediately disconnects WebRTC tracks when duration completes.</span>
            </div>
          </label>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow"
            >
              <Save className="w-4 h-4" />
              <span>Save Rules</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 6: Notifications */}
      {activeTab === "notifications" && (
        <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs max-w-2xl space-y-4">
          <h3 className="font-extrabold text-slate-900 text-base mb-1">Safety Alert Dispatch Settings</h3>
          <p className="text-xs text-slate-500 mb-4">Choose how you are notified during unexpected events.</p>

          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input type="checkbox" defaultChecked className="w-4 h-4 mt-0.5 text-blue-600 rounded" />
            <div className="text-xs">
              <span className="font-bold text-slate-900 block">Instant SMS for Geofence Boundary Exits</span>
              <span className="text-[11px] text-slate-500">Sends text alert within 15 seconds if child exits safe zone.</span>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input type="checkbox" defaultChecked className="w-4 h-4 mt-0.5 text-blue-600 rounded" />
            <div className="text-xs">
              <span className="font-bold text-slate-900 block">Low Battery Push Notifications (&lt;20%)</span>
              <span className="text-[11px] text-slate-500">Notifies guardian before device loses connection.</span>
            </div>
          </label>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow"
            >
              <Save className="w-4 h-4" />
              <span>Save Alert Preferences</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 7: Privacy Policy & Data Retention */}
      {activeTab === "privacy" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs max-w-3xl space-y-4">
          <h3 className="font-extrabold text-slate-900 text-base mb-1">Data Retention & Compliance</h3>
          <p className="text-xs text-slate-500 mb-4">Compliance policies under COPPA, FERPA, and GDPR-K.</p>

          <div className="space-y-3 text-xs text-slate-700">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-slate-900 block">Ephemerality Guarantee:</span>
              <span className="text-slate-600">Video and audio frames are streamed peer-to-peer and never saved to persistent storage.</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-slate-900 block">Audit Log Retention Policy:</span>
              <span className="text-slate-600">Session metadata and authorization logs are preserved for 30 days before automated purge.</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 8: Security & 2FA */}
      {activeTab === "security" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs max-w-2xl space-y-4">
          <h3 className="font-extrabold text-slate-900 text-base mb-1">Administrator Security & 2FA</h3>
          <p className="text-xs text-slate-500 mb-4">Mandatory two-factor authentication for guardian portals.</p>

          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-emerald-900 font-bold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <div>
                <span>Two-Factor Authentication: ACTIVE</span>
                <span className="block text-[11px] text-emerald-700 font-normal">Authenticator App (TOTP) Protected</span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-800">ENFORCED</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Encryption Cipher:</span>
              <span className="font-mono font-bold text-slate-800">AES-256-GCM / TLS 1.3</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Idle Session Expiration:</span>
              <span className="font-mono font-bold text-slate-800">15 Minutes</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 9: Complete Audit Logs Table */}
      {activeTab === "audit" && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Immutable Security Audit Logs</h3>
              <p className="text-xs text-slate-500">Every sensor access, login, and consent modification is logged.</p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Search audit actions..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Log ID</th>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor & Role</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">IP Address</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredAuditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-500">{log.id}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {formatDate(log.timestamp)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-bold text-slate-900">{log.userName}</span>
                      <span className="block text-[10px] text-slate-400 capitalize">{log.role}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-blue-600 font-bold whitespace-nowrap">{log.action}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{log.targetChildName || "—"}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">{log.ipAddress}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          log.status === "success"
                            ? "bg-emerald-50 text-emerald-700"
                            : log.status === "warning"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
