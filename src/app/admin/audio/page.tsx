"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Square,
  Play,
  Shield,
  Wifi,
  RefreshCw,
  Circle,
  Download,
  Trash2,
  FileAudio,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { formatTime, formatDate } from "@/lib/utils";
import { Child, RecordingClip } from "@/types";

const DEFAULT_CANDIDATE: Child = {
  id: "cand-default",
  name: "Karthik Raja",
  avatarUrl: "/avatars/candidate.png",
  deviceName: "Karthik's Exam Terminal",
  connectionStatus: "online",
  batteryLevel: 98,
  schoolName: "Chennai Central Exam Academy",
  age: 24,
  grade: "TNPSC Group 1",
  parentId: "usr-01",
  parentName: "Examination Control Board",
  deviceId: "ak-2025",
  lastActive: "Just now",
  locationStatus: "active",
  consentStatus: "granted",
  currentLocation: {
    latitude: 13.0827,
    longitude: 80.2707,
    address: "TNPSC Examination Hall 101, Chennai, TN",
    lastUpdated: "Just now",
  },
};

const TARGET_WAV_SAMPLE_RATE = 16000;

function decodeInt16Base64ToFloat32(pcmBase64: string): Float32Array {
  const bin = atob(pcmBase64);
  const len = Math.floor(bin.length / 2);
  const out = new Float32Array(len);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < len; i++) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

function encodeWavBlob(chunks: Float32Array[], sampleRate: number): Blob {
  let totalSamples = 0;
  for (const chunk of chunks) {
    totalSamples += chunk.length;
  }

  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeStr(36, "data");
  view.setUint32(40, totalSamples * 2, true);

  let byteOffset = 44;
  for (const chunk of chunks) {
    for (let i = 0; i < chunk.length; i++) {
      const clamped = Math.max(-1, Math.min(1, chunk[i]));
      view.setInt16(byteOffset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      byteOffset += 2;
    }
  }

  return new Blob([buffer], { type: "audio/wav" });
}

function makeWaveBarsFromLevel(level: number, active: boolean, muted: boolean): number[] {
  if (!active || muted) {
    return Array.from({ length: 24 }, () => 8);
  }
  const base = Math.max(14, Math.min(96, level));
  const nowSlice = Math.floor(Date.now() / 130);
  return Array.from({ length: 24 }, (_, idx) => {
    const curve = 0.55 + 0.45 * Math.sin(idx * 0.52 + nowSlice * 0.9);
    const val = Math.round(base * curve);
    return Math.max(10, Math.min(100, val));
  });
}

export default function AudioModulePage() {
  const {
    childrenList,
    sessions,
    activeSession,
    serverAccounts,
    serverTelemetry,
    startSession,
    endSession,
    micActive,
    isMuted,
    toggleMute,
    createSessionRequest,
  } = useStore();

  const activeLiveSession = sessions.find((s) => s.status === "active") || activeSession || null;

  const uniqueChildren = Array.from(
    new Map(childrenList.map((c) => [c.name.trim().toLowerCase(), c])).values()
  );

  const [selectedChildId, setSelectedChildId] = useState(
    activeLiveSession?.childId || uniqueChildren[0]?.id || ""
  );

  useEffect(() => {
    if (activeLiveSession?.childId) {
      setSelectedChildId(activeLiveSession.childId);
    } else if (uniqueChildren.length > 0 && !uniqueChildren.some((c) => c.id === selectedChildId)) {
      setSelectedChildId(uniqueChildren[0].id);
    }
  }, [activeLiveSession, uniqueChildren, selectedChildId]);

  const currentSession =
    activeLiveSession ||
    (uniqueChildren.find((c) => c.id === selectedChildId)
      ? sessions.find(
          (s) => s.childId === selectedChildId && (s.status === "ready" || s.status === "awaiting_permission")
        )
      : null);

  const matchedChild = uniqueChildren.find((c) => c.id === selectedChildId) || uniqueChildren[0];
  const selectedChild: Child = activeLiveSession
    ? {
        id: activeLiveSession.childId,
        name: activeLiveSession.childName || "Karthik Raja",
        avatarUrl: activeLiveSession.childAvatar || "/avatars/candidate.png",
        deviceName: `${(activeLiveSession.childName || "Candidate").split(" ")[0]}'s Exam Terminal`,
        connectionStatus: "online" as const,
        batteryLevel: 98,
        schoolName: "Chennai Central Exam Academy",
        age: 24,
        grade: "TNPSC Group 1",
        parentId: "usr-01",
        parentName: "Examination Control Board",
        deviceId: "ak-2025",
        lastActive: "Just now",
        locationStatus: "active" as const,
        consentStatus: "granted" as const,
        currentLocation: {
          latitude: 13.0827,
          longitude: 80.2707,
          address: "TNPSC Examination Hall 101, Chennai, TN",
          lastUpdated: "Just now",
        },
      }
    : matchedChild || DEFAULT_CANDIDATE;

  const remoteAudioEntry =
    serverTelemetry[selectedChildId] ||
    Object.values(serverTelemetry).find((t: any) => t?.micActive || t?.micStatus === "granted") ||
    null;
  const matchedServerAccount =
    serverAccounts.find((a) => a.id === selectedChildId) || serverAccounts[0] || null;
  const signalRoomId =
    matchedServerAccount?.userId ||
    matchedServerAccount?.id ||
    selectedChildId ||
    "usr-akalya-16";

  // Live audio transport & playback state
  const [remoteWebRtcStream, setRemoteWebRtcStream] = useState<MediaStream | null>(null);
  const [hasLiveWebRtcAudio, setHasLiveWebRtcAudio] = useState(false);
  const [webrtcState, setWebrtcState] = useState<"idle" | "connecting" | "connected" | "relay">("idle");
  const [hasRelayAudio, setHasRelayAudio] = useState(false);
  const [speakerNeedsUnlock, setSpeakerNeedsUnlock] = useState(false);
  const [liveAudioLevel, setLiveAudioLevel] = useState<number>(0);
  const [audioLatencyMs, setAudioLatencyMs] = useState<number>(28);
  const [reconnectTick, setReconnectTick] = useState(0);
  const [waveBars, setWaveBars] = useState<number[]>(() => Array.from({ length: 24 }, () => 8));

  // Audio recording / Save Audio state
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [quickCountdown, setQuickCountdown] = useState<number>(0);
  const [isSavingAudio, setIsSavingAudio] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [savedAudioClips, setSavedAudioClips] = useState<RecordingClip[]>([]);

  const remoteAudioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const lastAudioSeqRef = useRef<number>(0);
  const lastRelayPacketAtRef = useRef<number>(0);
  const isMutedRef = useRef<boolean>(isMuted);
  const hasLiveWebRtcAudioRef = useRef<boolean>(false);

  const isRecordingRef = useRef<boolean>(false);
  const recordedSamplesRef = useRef<Float32Array[]>([]);
  const recTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const quickTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    hasLiveWebRtcAudioRef.current = hasLiveWebRtcAudio;
  }, [hasLiveWebRtcAudio]);

  const isStreamActive =
    currentSession?.status === "active" ||
    Boolean(remoteAudioEntry?.micActive) ||
    hasLiveWebRtcAudio ||
    hasRelayAudio ||
    micActive;

  const remoteMicStatus =
    remoteAudioEntry?.micStatus ||
    matchedServerAccount?.micStatus ||
    (isStreamActive ? "granted" : "not_requested");

  const getOrCreateAudioCtx = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      return audioCtxRef.current;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    if (ctx.state === "suspended") {
      setSpeakerNeedsUnlock(true);
    }
    return ctx;
  }, []);

  const unlockSpeakerAudio = useCallback(async () => {
    const ctx = getOrCreateAudioCtx();
    if (ctx && ctx.state === "suspended") {
      try {
        await ctx.resume();
        setSpeakerNeedsUnlock(false);
      } catch {
        setSpeakerNeedsUnlock(true);
      }
    } else if (ctx && ctx.state === "running") {
      setSpeakerNeedsUnlock(false);
    }
    if (remoteAudioElRef.current && remoteAudioElRef.current.srcObject) {
      try {
        await remoteAudioElRef.current.play();
        setSpeakerNeedsUnlock(false);
      } catch {
        setSpeakerNeedsUnlock(true);
      }
    }
  }, [getOrCreateAudioCtx]);

  // Fetch saved audio recordings
  const fetchSavedAudioClips = useCallback(async () => {
    try {
      const res = await fetch("/api/recordings", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const all: RecordingClip[] = Array.isArray(data.recordings) ? data.recordings : [];
      setSavedAudioClips(all.filter((r) => r.type === "audio" && Boolean(r.fileUrl)));
    } catch {}
  }, []);

  useEffect(() => {
    void fetchSavedAudioClips();
    let ch: BroadcastChannel | null = null;
    try {
      ch = new BroadcastChannel("studycenter_recordings_relay");
      ch.onmessage = (ev) => {
        if (ev.data?.type === "RECORDING_SAVED") {
          void fetchSavedAudioClips();
        }
      };
    } catch {}
    return () => {
      if (ch) ch.close();
    };
  }, [fetchSavedAudioClips]);

  // Helper to schedule incoming 16kHz Float32 PCM packet cleanly onto AudioContext + optionally record it
  const handleIncomingPcmSamples = useCallback(
    (samples: Float32Array, sampleRate: number, packetLevel?: number, playToSpeaker = true) => {
      if (samples.length === 0) return;

      if (isRecordingRef.current && !hasLiveWebRtcAudioRef.current) {
        recordedSamplesRef.current.push(samples);
      }

      if (typeof packetLevel === "number") {
        setLiveAudioLevel(packetLevel);
      }

      if (!playToSpeaker || isMutedRef.current || hasLiveWebRtcAudioRef.current) return;

      const ctx = getOrCreateAudioCtx();
      if (!ctx) return;

      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
        if (ctx.state === "suspended") {
          setSpeakerNeedsUnlock(true);
          return;
        }
      }
      setSpeakerNeedsUnlock(false);

      const audioBuf = ctx.createBuffer(1, samples.length, sampleRate || TARGET_WAV_SAMPLE_RATE);
      audioBuf.getChannelData(0).set(samples);

      const src = ctx.createBufferSource();
      src.buffer = audioBuf;
      src.connect(ctx.destination);

      const now = ctx.currentTime;
      // Keep schedule tight: avoid playing stale packets or clipping
      if (nextPlayTimeRef.current < now + 0.015 || nextPlayTimeRef.current > now + 0.55) {
        nextPlayTimeRef.current = now + 0.03;
      }
      src.start(nextPlayTimeRef.current);
      nextPlayTimeRef.current += audioBuf.duration;
    },
    [getOrCreateAudioCtx]
  );

  // Attach native WebRTC remote MediaStream (<audio> + frequency visualizer + WAV recorder tap)
  useEffect(() => {
    const audioEl = remoteAudioElRef.current;
    if (!remoteWebRtcStream) {
      setHasLiveWebRtcAudio(false);
      if (audioEl) audioEl.srcObject = null;
      return;
    }

    const liveAudioTracks = remoteWebRtcStream.getAudioTracks().filter((t) => t.readyState === "live");
    if (liveAudioTracks.length === 0) {
      setHasLiveWebRtcAudio(false);
      return;
    }

    setHasLiveWebRtcAudio(true);

    if (audioEl) {
      if (audioEl.srcObject !== remoteWebRtcStream) {
        audioEl.srcObject = remoteWebRtcStream;
      }
      audioEl.muted = isMuted;
      audioEl.play().catch(() => {
        if (!isMuted) setSpeakerNeedsUnlock(true);
      });
    }

    let cancelled = false;
    let rafTimer: ReturnType<typeof setInterval> | null = null;
    let srcNode: MediaStreamAudioSourceNode | null = null;
    let analyser: AnalyserNode | null = null;
    let scriptNode: ScriptProcessorNode | null = null;
    let silentGain: GainNode | null = null;

    try {
      const ctx = getOrCreateAudioCtx();
      if (ctx) {
        srcNode = ctx.createMediaStreamSource(remoteWebRtcStream);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        srcNode.connect(analyser);

        // Tap WebRTC stream for lossless local WAV recording (routed to silent gain to avoid double speaker playback)
        if (typeof ctx.createScriptProcessor === "function") {
          scriptNode = ctx.createScriptProcessor(4096, 1, 1);
          silentGain = ctx.createGain();
          silentGain.gain.value = 0;
          const srcRate = ctx.sampleRate || 48000;
          const step = Math.max(1, srcRate / TARGET_WAV_SAMPLE_RATE);

          scriptNode.onaudioprocess = (ev) => {
            if (cancelled || !isRecordingRef.current) return;
            const input = ev.inputBuffer.getChannelData(0);
            if (!input || input.length === 0) return;
            const resampledLen = Math.floor(input.length / step);
            if (resampledLen <= 0) return;
            const out = new Float32Array(resampledLen);
            for (let i = 0; i < resampledLen; i++) {
              out[i] = input[Math.floor(i * step)];
            }
            recordedSamplesRef.current.push(out);
          };

          srcNode.connect(scriptNode);
          scriptNode.connect(silentGain);
          silentGain.connect(ctx.destination);
        }

        const freqData = new Uint8Array(analyser.frequencyBinCount);
        rafTimer = setInterval(() => {
          if (cancelled || !analyser) return;
          analyser.getByteFrequencyData(freqData);
          let sum = 0;
          for (let i = 0; i < freqData.length; i++) sum += freqData[i];
          const avg = Math.min(100, Math.round((sum / Math.max(1, freqData.length) / 110) * 100));
          setLiveAudioLevel(avg);
          if (!isMutedRef.current) {
            const bars: number[] = [];
            for (let b = 0; b < 24; b++) {
              const binVal = freqData[Math.min(freqData.length - 1, b * 2)] || 0;
              bars.push(Math.max(10, Math.min(100, Math.round((binVal / 255) * 100))));
            }
            setWaveBars(bars);
          }
        }, 100);
      }
    } catch {}

    return () => {
      cancelled = true;
      if (rafTimer) clearInterval(rafTimer);
      try {
        if (scriptNode) scriptNode.disconnect();
        if (silentGain) silentGain.disconnect();
        if (analyser) analyser.disconnect();
        if (srcNode) srcNode.disconnect();
      } catch {}
    };
  }, [remoteWebRtcStream, isMuted, getOrCreateAudioCtx]);

  // Direct WebRTC P2P Audio Receiver
  useEffect(() => {
    if (typeof window === "undefined" || typeof RTCPeerConnection === "undefined") {
      setWebrtcState("relay");
      return;
    }

    let cancelled = false;
    let pollTimerId: ReturnType<typeof setTimeout> | null = null;
    let pc: RTCPeerConnection | null = null;
    let lastSigSeq = 0;
    let pendingIce: RTCIceCandidateInit[] = [];

    const closePeer = () => {
      if (pc) {
        try {
          pc.ontrack = null;
          pc.onicecandidate = null;
          pc.onconnectionstatechange = null;
          pc.close();
        } catch {}
        pc = null;
      }
      pendingIce = [];
      setRemoteWebRtcStream(null);
      setHasLiveWebRtcAudio(false);
    };

    const postSignal = async (type: string, payload: any) => {
      try {
        await fetch("/api/webrtc/signal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            roomId: signalRoomId,
            signal: { type, sender: "admin", payload },
          }),
        });
      } catch {}
    };

    const runAudioSignaling = async () => {
      setWebrtcState("connecting");
      await postSignal("viewer-ready", { ts: Date.now(), mode: "audio" });

      while (!cancelled) {
        const ac = new AbortController();
        const t = setTimeout(() => ac.abort(), 5000);
        try {
          const res = await fetch(
            `/api/webrtc/signal?roomId=${encodeURIComponent(signalRoomId)}&excludeSender=admin&sinceSeq=${lastSigSeq}`,
            { cache: "no-store", signal: ac.signal }
          );
          if (res.ok && !cancelled) {
            const data = await res.json();
            const signals = Array.isArray(data?.signals) ? data.signals : [];
            for (const sig of signals) {
              if (sig.seq && sig.seq > lastSigSeq) lastSigSeq = sig.seq;
              if (sig.type === "offer" && sig.payload) {
                closePeer();
                pc = new RTCPeerConnection({
                  iceServers: [
                    { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
                  ],
                });
                pc.ontrack = (ev) => {
                  if (!cancelled && ev.streams?.[0]) {
                    setRemoteWebRtcStream(ev.streams[0]);
                    if (ev.streams[0].getAudioTracks().some((tr) => tr.readyState === "live")) {
                      setWebrtcState("connected");
                    }
                  }
                };
                pc.onconnectionstatechange = () => {
                  if (!pc || cancelled) return;
                  if (pc.connectionState === "connected") {
                    setWebrtcState("connected");
                  } else if (
                    pc.connectionState === "failed" ||
                    pc.connectionState === "closed" ||
                    pc.connectionState === "disconnected"
                  ) {
                    setRemoteWebRtcStream(null);
                    setHasLiveWebRtcAudio(false);
                    setWebrtcState("relay");
                  }
                };
                pc.onicecandidate = (ev) => {
                  if (ev.candidate && !cancelled) {
                    void postSignal("ice", ev.candidate.toJSON());
                  }
                };
                await pc.setRemoteDescription(new RTCSessionDescription(sig.payload));
                for (const ice of pendingIce) {
                  await pc.addIceCandidate(new RTCIceCandidate(ice)).catch(() => {});
                }
                pendingIce = [];
                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);
                await postSignal("answer", pc.localDescription);
              } else if (sig.type === "ice" && sig.payload) {
                if (pc && pc.remoteDescription) {
                  await pc.addIceCandidate(new RTCIceCandidate(sig.payload)).catch(() => {});
                } else {
                  pendingIce.push(sig.payload);
                }
              }
            }
          }
        } catch {
        } finally {
          clearTimeout(t);
        }

        if (cancelled) break;
        await new Promise<void>((resolve) => {
          pollTimerId = setTimeout(resolve, pc?.connectionState === "connected" ? 2000 : 450);
        });
      }
    };

    void runAudioSignaling();
    return () => {
      cancelled = true;
      if (pollTimerId) clearTimeout(pollTimerId);
      closePeer();
    };
  }, [signalRoomId, reconnectTick]);

  // Same-origin fast BroadcastChannel PCM audio relay
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel("studycenter_audio_relay");
      channel.onmessage = (event) => {
        if (event.data?.type === "AUDIO_CHUNK" && event.data.pcmBase64) {
          const now = Date.now();
          lastRelayPacketAtRef.current = now;
          setHasRelayAudio(true);
          if (typeof event.data.timestamp === "number") {
            setAudioLatencyMs(Math.max(8, Math.min(350, now - event.data.timestamp)));
          }
          const samples = decodeInt16Base64ToFloat32(event.data.pcmBase64);
          handleIncomingPcmSamples(
            samples,
            Number(event.data.sampleRate || TARGET_WAV_SAMPLE_RATE),
            Number(event.data.audioLevel ?? 35),
            !hasLiveWebRtcAudioRef.current
          );
        }
      };
    } catch {}
    return () => {
      if (channel) channel.close();
    };
  }, [handleIncomingPcmSamples]);

  // Cross-device HTTP fallback PCM audio relay poller (/api/audio-stream)
  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    lastAudioSeqRef.current = 0;

    const pollAudioChunks = async () => {
      while (!cancelled) {
        const ac = new AbortController();
        const abortTimer = setTimeout(() => ac.abort(), 5000);
        const startedAt = performance.now();
        let nextDelay = 350;

        try {
          const isInitial = lastAudioSeqRef.current === 0;
          const url = `/api/audio-stream?accountId=${encodeURIComponent(selectedChildId || "")}&sessionId=${encodeURIComponent(activeLiveSession?.id || "")}&name=${encodeURIComponent(selectedChild?.name || "")}&sinceSeq=${lastAudioSeqRef.current}`;
          const res = await fetch(url, { cache: "no-store", signal: ac.signal });
          if (res.ok && !cancelled) {
            const data = await res.json();
            const rtt = Math.max(8, Math.round(performance.now() - startedAt));
            if (data.active) {
              setAudioLatencyMs(rtt);
              const packets = Array.isArray(data.packets) ? data.packets : [];
              // On very first poll, only schedule up to last 2 live packets so we don't replay stale buffer
              const toProcess = isInitial && packets.length > 2 ? packets.slice(-2) : packets;
              for (const pkt of toProcess) {
                if (pkt.pcmBase64) {
                  lastRelayPacketAtRef.current = Date.now();
                  setHasRelayAudio(true);
                  const samples = decodeInt16Base64ToFloat32(pkt.pcmBase64);
                  handleIncomingPcmSamples(
                    samples,
                    Number(pkt.sampleRate || data.sampleRate || TARGET_WAV_SAMPLE_RATE),
                    Number(pkt.audioLevel ?? data.audioLevel ?? 30),
                    !hasLiveWebRtcAudioRef.current
                  );
                }
              }
              if (typeof data.seq === "number" && data.seq > lastAudioSeqRef.current) {
                lastAudioSeqRef.current = data.seq;
              }
              if (typeof data.audioLevel === "number") {
                setLiveAudioLevel(data.audioLevel);
              }
              nextDelay = 120;
            } else {
              if (Date.now() - lastRelayPacketAtRef.current > 6000) {
                setHasRelayAudio(false);
                if (!hasLiveWebRtcAudioRef.current) {
                  setLiveAudioLevel(0);
                }
              }
              nextDelay = 420;
            }
          }
        } catch {
          nextDelay = 550;
        } finally {
          clearTimeout(abortTimer);
        }

        if (cancelled) break;
        await new Promise<void>((resolve) => {
          timerId = setTimeout(resolve, nextDelay);
        });
      }
    };

    void pollAudioChunks();
    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [selectedChildId, activeLiveSession?.id, selectedChild?.name, reconnectTick, handleIncomingPcmSamples]);

  // Waveform animation driven cleanly by live telemetry level when WebRTC analyser isn't active
  useEffect(() => {
    if (hasLiveWebRtcAudio && !isMuted) return;
    if (isStreamActive && !isMuted) {
      const level = Math.max(
        18,
        liveAudioLevel || (typeof remoteAudioEntry?.audioLevel === "number" ? remoteAudioEntry.audioLevel : 35)
      );
      const id = setInterval(() => {
        setWaveBars(makeWaveBarsFromLevel(level, true, isMuted));
      }, 130);
      return () => clearInterval(id);
    }
    setWaveBars(Array.from({ length: 24 }, () => 8));
  }, [hasLiveWebRtcAudio, isStreamActive, isMuted, liveAudioLevel, remoteAudioEntry?.audioLevel]);

  // Cleanup recording timers on unmount
  useEffect(() => {
    return () => {
      if (recTimerRef.current) clearInterval(recTimerRef.current);
      if (quickTimerRef.current) clearInterval(quickTimerRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const stopAndSaveAudioRecording = useCallback(async () => {
    if (!isRecordingRef.current) return;
    isRecordingRef.current = false;
    setIsRecordingAudio(false);
    setQuickCountdown(0);
    if (recTimerRef.current) {
      clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (quickTimerRef.current) {
      clearInterval(quickTimerRef.current);
      quickTimerRef.current = null;
    }

    const chunks = recordedSamplesRef.current;
    recordedSamplesRef.current = [];
    const totalSamples = chunks.reduce((acc, c) => acc + c.length, 0);

    if (totalSamples < 800) {
      setSaveFeedback({
        type: "error",
        text: "No live candidate audio samples were captured. Ensure the candidate granted Microphone consent and try again.",
      });
      setRecordingSeconds(0);
      return;
    }

    setIsSavingAudio(true);
    setSaveFeedback(null);
    try {
      const durationSec = Math.max(1, Math.round(totalSamples / TARGET_WAV_SAMPLE_RATE));
      const wavBlob = encodeWavBlob(chunks, TARGET_WAV_SAMPLE_RATE);
      const sessId = currentSession?.id || "sess-audio-live";
      const fileName = `audio-${sessId}-${Date.now()}.wav`;

      const formData = new FormData();
      formData.append("file", new File([wavBlob], fileName, { type: "audio/wav" }));
      formData.append("sessionId", sessId);
      formData.append("accountId", selectedChild?.id || "acc-01");
      formData.append("accountName", selectedChild?.name || "Candidate");
      formData.append("type", "audio");
      formData.append("durationSeconds", String(durationSec));
      formData.append("title", `${selectedChild?.name || "Candidate"} Audio Clip (${durationSec}s)`);

      const res = await fetch("/api/recordings", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "Failed to save audio clip");
      }

      try {
        const ch = new BroadcastChannel("studycenter_recordings_relay");
        ch.postMessage({ type: "RECORDING_SAVED" });
        ch.close();
      } catch {}

      await fetchSavedAudioClips();
      setSaveFeedback({
        type: "success",
        text: `Saved ${durationSec}s WAV audio clip (${(wavBlob.size / 1024).toFixed(1)} KB). Play or download below.`,
      });
    } catch (err: any) {
      setSaveFeedback({
        type: "error",
        text: err?.message || "Failed to save audio recording.",
      });
    } finally {
      setIsSavingAudio(false);
      setRecordingSeconds(0);
    }
  }, [currentSession?.id, selectedChild?.id, selectedChild?.name, fetchSavedAudioClips]);

  const startManualAudioRecording = async () => {
    await unlockSpeakerAudio();
    if (isRecordingRef.current) {
      await stopAndSaveAudioRecording();
      return;
    }
    setSaveFeedback(null);
    recordedSamplesRef.current = [];
    setRecordingSeconds(0);
    setQuickCountdown(0);
    isRecordingRef.current = true;
    setIsRecordingAudio(true);
    recTimerRef.current = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);
  };

  const handleSave10sClip = async () => {
    await unlockSpeakerAudio();
    if (isRecordingRef.current || isSavingAudio) return;
    setSaveFeedback(null);
    recordedSamplesRef.current = [];
    setRecordingSeconds(0);
    setQuickCountdown(10);
    isRecordingRef.current = true;
    setIsRecordingAudio(true);

    recTimerRef.current = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);

    let left = 10;
    quickTimerRef.current = setInterval(() => {
      left -= 1;
      setQuickCountdown(Math.max(0, left));
      if (left <= 0) {
        if (quickTimerRef.current) {
          clearInterval(quickTimerRef.current);
          quickTimerRef.current = null;
        }
        void stopAndSaveAudioRecording();
      }
    }, 1000);
  };

  const handleDeleteClip = async (clipId: string) => {
    try {
      const res = await fetch(`/api/recordings?id=${encodeURIComponent(clipId)}`, { method: "DELETE" });
      if (res.ok) {
        setSavedAudioClips((prev) => prev.filter((c) => c.id !== clipId));
      }
    } catch {}
  };

  const handleStart = async () => {
    await unlockSpeakerAudio();
    if (!selectedChild) return;
    if (currentSession) {
      await startSession(currentSession.id);
    } else {
      const newSess = createSessionRequest(selectedChild.id, 60, "Two-way voice safety check");
      await startSession(newSess.id);
    }
    setReconnectTick((t) => t + 1);
  };

  const handleEnd = async () => {
    if (isRecordingRef.current) {
      await stopAndSaveAudioRecording();
    }
    if (currentSession) {
      endSession(currentSession.id, "Ended by guardian from Audio Module");
    }
  };

  const handleToggleMute = async () => {
    await unlockSpeakerAudio();
    toggleMute();
  };

  if (!selectedChild && !activeLiveSession && uniqueChildren.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
            Authorized Live Audio Stream
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Live candidate microphone stream with authorized WAV recording & playback.
          </p>
        </div>
        <div className="bg-white rounded-3xl p-10 sm:p-14 border border-slate-200 text-center max-w-lg mx-auto shadow-xs">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <MicOff className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2">No Candidate Accounts Enrolled</h3>
          <p className="text-xs sm:text-sm text-slate-500 mb-6">
            There are currently zero candidate profiles registered. Register a candidate profile or generate a direct meeting ID to start an authorized live check-in.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/admin/children"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
            >
              Register Candidate Profile
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
            >
              Generate Meeting ID
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hidden WebRTC live audio output element */}
      <audio ref={remoteAudioElRef} autoPlay playsInline muted={isMuted} className="hidden" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
              Authorized Live Audio Stream
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                isStreamActive
                  ? isMuted
                    ? "bg-amber-500 text-white"
                    : "bg-emerald-500 text-white animate-pulse"
                  : "bg-slate-400 text-white"
              }`}
            >
              {isStreamActive ? (isMuted ? "Audio Muted" : "Active & Listening") : "Standby"}
            </span>
            {isRecordingAudio && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-600 text-white animate-pulse">
                <Circle className="w-2.5 h-2.5 fill-white" />
                REC {formatTime(recordingSeconds)}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time candidate device microphone stream (WebRTC Opus + low-latency PCM relay) with WAV Save Audio controls.
          </p>
        </div>

        {uniqueChildren.length > 0 && (
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-500">Candidate:</label>
            <select
              value={selectedChildId}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {uniqueChildren.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.connectionStatus})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Audio Visualizer, Live Speaker Unlock, & Save Audio Bar */}
        <div className="lg:col-span-2 bg-[#17345C] text-white rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-xl flex flex-col justify-between min-h-[460px]">
          {/* Top Session Telemetry */}
          <div className="flex items-center justify-between pb-5 border-b border-slate-700/60 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/40 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0">
                <Mic className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-mono text-blue-300 block">
                  SESSION: {currentSession ? currentSession.id : "STANDBY"}
                </span>
                <h3 className="font-extrabold text-lg text-white">
                  {selectedChild?.name || "Candidate"}&apos;s Audio Channel
                </h3>
              </div>
            </div>

            <div className="text-right font-mono shrink-0">
              <span className="text-xs text-slate-400 uppercase tracking-wider block">Duration</span>
              <span className="text-xl font-black text-emerald-400">
                {currentSession ? formatTime(currentSession.elapsedSeconds) : "00:00"}
              </span>
            </div>
          </div>

          {/* Browser Autoplay / Speaker Unlock Banner if suspended */}
          {speakerNeedsUnlock && isStreamActive && !isMuted && (
            <div className="mt-4 px-4 py-2.5 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-amber-200 font-semibold">
                Browser blocked autoplay audio. Click below to enable speaker output for live sound:
              </span>
              <button
                type="button"
                onClick={unlockSpeakerAudio}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-sm transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Enable Speaker Audio</span>
              </button>
            </div>
          )}

          {/* Soundwave Visualizer Canvas */}
          <div className="py-10 flex flex-col items-center justify-center">
            {isStreamActive ? (
              <div className="w-full max-w-lg">
                <div className="flex items-center justify-center gap-1.5 h-36">
                  {waveBars.map((height, i) => (
                    <div
                      key={i}
                      className={`w-2.5 rounded-full transition-all duration-100 ${
                        isMuted
                          ? "bg-slate-600 h-2"
                          : "bg-gradient-to-t from-blue-500 via-teal-400 to-emerald-400"
                      }`}
                      style={{ height: `${isMuted ? 4 : height}%` }}
                    />
                  ))}
                </div>

                <div className="text-center mt-5 flex flex-wrap items-center justify-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-700/50 px-3 py-1 rounded-full">
                    {isMuted
                      ? "Audio Muted by Admin"
                      : hasLiveWebRtcAudio
                      ? `Live WebRTC P2P Audio Active (${audioLatencyMs}ms)`
                      : hasRelayAudio
                      ? `Live PCM Audio Relay Active (${audioLatencyMs}ms)`
                      : "Waiting for candidate mic audio stream..."}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center max-w-sm">
                <div className="w-16 h-16 rounded-3xl bg-slate-800 text-slate-500 flex items-center justify-center mx-auto mb-3">
                  <MicOff className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-white mb-1">Microphone Standby</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Click &ldquo;Start Live Audio Stream&rdquo; or ensure the candidate has granted Microphone access on their device.
                </p>
              </div>
            )}
          </div>

          {/* Save Feedback Toast */}
          {saveFeedback && (
            <div
              className={`mb-4 px-4 py-2.5 rounded-2xl border text-xs flex items-center gap-2 ${
                saveFeedback.type === "success"
                  ? "bg-emerald-950/70 border-emerald-500/40 text-emerald-200"
                  : "bg-rose-950/70 border-rose-500/40 text-rose-200"
              }`}
            >
              {saveFeedback.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{saveFeedback.text}</span>
            </div>
          )}

          {/* Controls Bar */}
          <div className="pt-5 border-t border-slate-700/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {isStreamActive ? (
                <>
                  <button
                    type="button"
                    onClick={handleEnd}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow transition-all"
                  >
                    <Square className="w-3.5 h-3.5 fill-white" />
                    <span>End Voice Session</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleMute}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs border transition-colors ${
                      isMuted
                        ? "bg-amber-600 border-amber-500 text-white"
                        : "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
                    }`}
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isMuted ? "Unmute Audio" : "Mute Audio"}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleStart}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow transition-all"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Live Audio Stream</span>
                </button>
              )}

              {/* Manual Record & Save Audio toggle */}
              <button
                type="button"
                disabled={isSavingAudio}
                onClick={startManualAudioRecording}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs shadow transition-all ${
                  isRecordingAudio && quickCountdown === 0
                    ? "bg-rose-500 hover:bg-rose-600 text-white ring-2 ring-rose-300"
                    : "bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-60"
                }`}
              >
                <Circle className={`w-3.5 h-3.5 ${isRecordingAudio && quickCountdown === 0 ? "fill-white animate-pulse" : "fill-rose-400 text-rose-400"}`} />
                <span>
                  {isSavingAudio
                    ? "Saving Audio..."
                    : isRecordingAudio && quickCountdown === 0
                    ? `Stop & Save (${formatTime(recordingSeconds)})`
                    : "Record & Save Audio"}
                </span>
              </button>

              {/* Quick 10s Audio Clip button */}
              <button
                type="button"
                disabled={isRecordingAudio || isSavingAudio}
                onClick={handleSave10sClip}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs shadow transition-all"
              >
                <FileAudio className="w-3.5 h-3.5" />
                <span>
                  {quickCountdown > 0 ? `Saving 10s... (${quickCountdown}s)` : "Save 10s Audio Clip"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void unlockSpeakerAudio();
                  setReconnectTick((n) => n + 1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs transition-colors"
                title="Reconnect candidate audio stream"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reconnect</span>
              </button>
            </div>

            <div className="text-xs text-slate-400 flex items-center gap-2 font-mono">
              <span className="flex items-center gap-1">
                <Wifi className={`w-3.5 h-3.5 ${hasLiveWebRtcAudio || hasRelayAudio ? "text-emerald-400" : "text-slate-400"}`} />
                {webrtcState === "connected" && hasLiveWebRtcAudio
                  ? "WebRTC Opus (48 kbps)"
                  : hasRelayAudio
                  ? "Live PCM Relay (16 kHz)"
                  : "Standby"}
              </span>
              <span>&bull;</span>
              <span>WAV Save Ready</span>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Audio Telemetry & Recording Policy */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              Microphone Telemetry
            </h3>

            <div className="space-y-3 text-xs text-slate-700">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Candidate:</span>
                <span className="font-bold text-slate-900">{selectedChild?.name || "Candidate"}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Input Device:</span>
                <span className="font-semibold text-slate-800 text-right">
                  {selectedChild?.deviceName || "Exam Terminal 01"} Mic
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Microphone Status:</span>
                <span
                  className={`font-bold px-2 py-0.5 rounded ${
                    isStreamActive
                      ? "text-emerald-700 bg-emerald-50"
                      : remoteMicStatus === "denied"
                      ? "text-rose-700 bg-rose-50"
                      : "text-slate-700 bg-slate-100"
                  }`}
                >
                  {isStreamActive
                    ? isMuted
                      ? "Muted"
                      : "Active Stream (Granted)"
                    : remoteMicStatus === "denied"
                    ? "Denied"
                    : remoteMicStatus === "granted"
                    ? "Granted (Ready)"
                    : "Standby"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Transport Mode:</span>
                <span className="font-bold text-slate-800">
                  {hasLiveWebRtcAudio
                    ? "WebRTC P2P Direct"
                    : hasRelayAudio
                    ? "HTTP/BC PCM Relay"
                    : "Auto (WebRTC + Relay)"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Live Input Level:</span>
                <span className="font-mono font-bold text-slate-800">{liveAudioLevel}%</span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-blue-50/70 border border-blue-200 space-y-2 text-xs text-blue-950">
            <div className="flex items-center gap-2 font-bold text-blue-950">
              <Shield className="w-4 h-4 text-blue-600" />
              <span>Authorized Audio Recording Enabled</span>
            </div>
            <p className="text-[11px] text-blue-900 leading-relaxed">
              Live microphone streams capture only while the candidate has Microphone consent granted. Saved clips are stored as playable WAV files and logged in the consent audit trail.
            </p>
          </div>
        </div>
      </div>

      {/* Saved Audio Clips Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileAudio className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#17345C]">
                Saved Audio Recordings ({savedAudioClips.length})
              </h2>
              <p className="text-xs text-slate-500">
                Play back or download saved candidate audio clips (.wav) from authorized monitoring sessions.
              </p>
            </div>
          </div>

          <Link
            href="/admin/sessions"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View in Live Sessions</span>
          </Link>
        </div>

        {savedAudioClips.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No audio clips saved yet. Use <strong>Record &amp; Save Audio</strong> or{" "}
            <strong>Save 10s Audio Clip</strong> above while streaming live candidate audio.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedAudioClips.map((clip) => (
              <div
                key={clip.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">{clip.title}</h3>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5 flex flex-wrap items-center gap-2">
                      <span>{clip.accountName}</span>
                      <span>&bull;</span>
                      <span>{clip.sessionId}</span>
                      <span>&bull;</span>
                      <span>{clip.durationSeconds}s</span>
                      <span>&bull;</span>
                      <span>{(clip.fileSizeBytes / 1024).toFixed(1)} KB</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {formatDate(clip.recordedAt || clip.createdAt)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={clip.fileUrl}
                      download={clip.filename}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shadow-xs"
                    >
                      <Download className="w-3 h-3" />
                      <span>Download WAV</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteClip(clip.id)}
                      className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 transition-colors"
                      title="Delete audio clip"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <audio
                  controls
                  preload="metadata"
                  src={clip.fileUrl}
                  className="w-full h-9"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
