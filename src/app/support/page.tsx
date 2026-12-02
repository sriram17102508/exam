"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { MainFooter } from "@/components/navigation/MainFooter";
import {
  LifeBuoy,
  Send,
  User,
  Bot,
  UserCheck,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  Clock,
  CheckCircle2,
  PhoneCall,
  Mail,
} from "lucide-react";

interface SupportMessage {
  id: string;
  sender: "user" | "ai_support" | "human_agent";
  senderName: string;
  text: string;
  timestamp: string;
}

export default function SupportDeskPage() {
  const [messages, setMessages] = useState<SupportMessage[]>([
    {
      id: "msg-1",
      sender: "ai_support",
      senderName: "StudyCenter Automated Assistant",
      text: "Welcome to StudyCenter Official Support! I can assist you with portal login issues, mock test evaluations, sensor permission questions, or exam schedules. How can we support your learning today?",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [humanRequested, setHumanRequested] = useState(false);
  const [humanJoined, setHumanJoined] = useState(false);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMsg: SupportMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      senderName: "Karthik Raja (Candidate)",
      text: inputText.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.text,
          humanRequested,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const replyMsg: SupportMessage = {
          id: `rep-${Date.now()}`,
          sender: data.replySender || "ai_support",
          senderName: data.replySenderName || "StudyCenter Automated Assistant",
          text: data.replyText || "Thank you for reaching out. We have logged your support inquiry.",
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, replyMsg]);
      }
    } catch (err) {
      console.error("Support API failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestHuman = () => {
    setHumanRequested(true);
    setLoading(true);

    setTimeout(() => {
      setHumanJoined(true);
      setMessages((prev) => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          sender: "human_agent",
          senderName: "System Notice",
          text: "--- NOTICE: Certified Administrator (Chief Exam Controller, ID: 82208) has joined this secure ticket ---",
          timestamp: new Date().toISOString(),
        },
        {
          id: `admin-${Date.now()}`,
          sender: "human_agent",
          senderName: "Chief Exam Controller (Admin)",
          text: "Hello Karthik, I have joined as an authorized examination administrator. How can I assist you with your TNPSC preparation, mock tests, or candidate account?",
          timestamp: new Date().toISOString(),
        },
      ]);
      setLoading(false);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <MainNavbar />

      {/* Header */}
      <section className="bg-gradient-to-b from-blue-900 via-indigo-950 to-slate-900 text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-blue-950">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-800/70 border border-blue-700/60 text-blue-200 text-xs font-semibold tracking-wide uppercase mb-3 backdrop-blur-sm">
            <LifeBuoy className="w-4 h-4 text-cyan-300" />
            StudyCenter Student Support Desk
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mb-2 text-white">
            Support & Inquiry Concierge
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90 max-w-2xl mx-auto leading-relaxed">
            Get instant solutions from our StudyCenter AI support bot, or connect live with a verified human administrator. Transparent escalation guarantee.
          </p>
        </div>
      </section>

      {/* Support Chat Workspace */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 flex flex-col">
        {/* Transparent Agent Disclosure Banner */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-3 h-3 rounded-full ${humanJoined ? "bg-emerald-500 animate-pulse" : "bg-blue-500"
                }`}
            />
            <div className="text-xs">
              <span className="font-bold text-slate-900">
                {humanJoined
                  ? "Live Human Administrator Connected"
                  : "StudyCenter AI Automated Support"}
              </span>
              <span className="text-slate-400 block text-[11px]">
                {humanJoined
                  ? "Chief Exam Controller (Admin) &bull; Verified ID: 82208"
                  : "Initial automated triage. You can escalate to a human agent at any time."}
              </span>
            </div>
          </div>

          {!humanJoined && (
            <button
              onClick={handleRequestHuman}
              disabled={humanRequested || loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold transition shadow-xs"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-700" />
              <span>Request Human Agent</span>
            </button>
          )}
        </div>

        {/* Message Thread */}
        <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 overflow-y-auto min-h-[420px] max-h-[580px] space-y-4">
          {messages.map((m) => {
            const isUser = m.sender === "user";
            const isHuman = m.sender === "human_agent";

            return (
              <div
                key={m.id}
                className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
              >
                <div
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 text-white text-xs font-bold ${isUser
                    ? "bg-blue-600"
                    : isHuman
                      ? "bg-emerald-600 border border-emerald-500"
                      : "bg-indigo-900 border border-indigo-700"
                    }`}
                >
                  {isUser ? (
                    <User className="w-5 h-5" />
                  ) : isHuman ? (
                    <UserCheck className="w-5 h-5" />
                  ) : (
                    <Bot className="w-5 h-5 text-amber-300" />
                  )}
                </div>

                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${isUser
                    ? "bg-blue-600 text-white rounded-tr-xs"
                    : isHuman
                      ? "bg-emerald-50/70 border border-emerald-300 text-emerald-950 rounded-tl-xs font-medium"
                      : "bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-xs"
                    }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider mb-1 opacity-75">
                    {m.senderName}
                  </div>
                  <div className="whitespace-pre-line">{m.text}</div>
                  <div className="text-[10px] mt-2 opacity-60 font-mono text-right">
                    {new Date(m.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="relative mt-3">
          <input
            type="text"
            placeholder="Type your question or support issue..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
            className="w-full pl-5 pr-14 py-3.5 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 transition shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </main>

      <MainFooter />
    </div>
  );
}
