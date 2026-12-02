"use client";

import React, { useState } from "react";
import { X, ShieldCheck, Video, Mic, MapPin, Clock, CheckCircle2 } from "lucide-react";

interface DisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept?: () => void;
  isAgreed?: boolean;
}

export function DisclaimerModal({
  isOpen,
  onClose,
  onAccept,
  isAgreed = false,
}: DisclaimerModalProps) {
  const [internalAgreed, setInternalAgreed] = useState(isAgreed);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (onAccept) onAccept();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                Examination &amp; Proctoring Disclaimer
              </h3>
              <p className="text-[11px] text-slate-500">
                Official Candidate Proctoring &amp; Data Transparency Terms
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content: 4 Detailed Items from User Screenshot */}
        <div className="space-y-3 py-4 overflow-y-auto flex-1 pr-1 font-sans">
          {/* Item 1: Camera */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <Video className="w-3.5 h-3.5" />
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                Camera Video Streaming Consent
              </h4>
            </div>
            <p className="text-xs text-slate-600 pl-8 leading-relaxed">
              I authorize my device camera to turn on and stream live video exclusively to the Admin Panel.
            </p>
          </div>

          {/* Item 2: Microphone */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                <Mic className="w-3.5 h-3.5" />
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                Microphone Audio Streaming Consent
              </h4>
            </div>
            <p className="text-xs text-slate-600 pl-8 leading-relaxed">
              I authorize real-time audio check-in for examination acoustic verification.
            </p>
          </div>

          {/* Item 3: Location */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <MapPin className="w-3.5 h-3.5" />
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                Location Telemetry Verification
              </h4>
            </div>
            <p className="text-xs text-slate-600 pl-8 leading-relaxed">
              I confirm and authorize my examination location to be logged for safety and verification.
            </p>
          </div>

          {/* Item 4: Protocol */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Clock className="w-3.5 h-3.5" />
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                Transparent Session Protocol
              </h4>
            </div>
            <p className="text-xs text-slate-600 pl-8 leading-relaxed">
              I understand the session auto-expires in 15 minutes, and I can terminate streaming at any moment.
            </p>
          </div>
        </div>

        {/* Footer: Tick box & action button */}
        <div className="pt-4 border-t border-slate-100 shrink-0 space-y-3">
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={internalAgreed}
              onChange={(e) => setInternalAgreed(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
            />
            <span className="text-xs font-semibold text-slate-800">
              I have read, understood, and accept all 4 disclaimer protocols above.
            </span>
          </label>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Acknowledge &amp; Accept</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
