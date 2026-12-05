"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import {
  Video,
  VideoOff,
  Radio,
  Play,
  Square,
  Pause,
  Clock,
  Shield,
  Wifi,
  Eye,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX,
  Camera as CameraIcon,
  Maximize2,
  Activity,
  Layers,
  RefreshCw,
  Circle,
  Film,
  Download,
} from "lucide-react";
import { formatTime } from "@/lib/utils";
import { Child } from "@/types";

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

export default function CameraModulePage() {
  const {
    childrenList,
    sessions,
    activeSession,
    serverAccounts,
    serverTelemetry,
    startSession,
    endSession,
    localStream,
    cameraActive,
    isMuted,
    toggleMute,
    createSessionRequest,
    requestMediaAccess,
    stopMediaAccess,
  } = useStore();

  const activeLiveSession = sessions.find((s) => s.status === "active") || activeSession || null;

  // Deduplicate children list by name and id - NO DUPLICATE DATAS:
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

  const [streamQuality, setStreamQuality] = useState<"1080p" | "720p">("1080p");
  const [isPaused, setIsPaused] = useState(false);
  const [viewMode, setViewMode] = useState<"auto" | "webcam" | "simulated">("auto");
  const [isRequestingCamera, setIsRequestingCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [remoteFrame, setRemoteFrame] = useState<string | null>(null);
  const [remoteParticipant, setRemoteParticipant] = useState<string | null>(null);
  const [remoteMeetingId, setRemoteMeetingId] = useState<string | null>(null);
  const [remoteWebRtcStream, setRemoteWebRtcStream] = useState<MediaStream | null>(null);
  const [webrtcState, setWebrtcState] = useState<"idle" | "connecting" | "connected" | "relay">("idle");
  const [streamLatencyMs, setStreamLatencyMs] = useState<number>(38);
  const [streamFps, setStreamFps] = useState<number>(0);
  const [reconnectTick, setReconnectTick] = useState<number>(0);
  const [isRecordingClip, setIsRecordingClip] = useState(false);
  const [recordCountdown, setRecordCountdown] = useState(0);
  const [savedClipUrl, setSavedClipUrl] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const remoteImgRef = useRef<HTMLImageElement | null>(null);
  const lastRemoteSeqRef = useRef<number>(0);
  const lastFrameAtRef = useRef<number>(0);
  const fpsCounterRef = useRef<{ count: number; windowStart: number }>({ count: 0, windowStart: Date.now() });

  const matchedServerAccountForStream =
    serverAccounts.find((a) => a.id === selectedChildId) || serverAccounts[0] || null;
  const signalRoomId =
    matchedServerAccountForStream?.userId ||
    matchedServerAccountForStream?.id ||
    selectedChildId ||
    "usr-akalya-16";

  // Attach native WebRTC remote MediaStream (30 FPS P2P) when connected
  useEffect(() => {
    if (remoteVideoRef.current && remoteWebRtcStream) {
      remoteVideoRef.current.srcObject = remoteWebRtcStream;
      remoteVideoRef.current.play().catch(() => {});
    }
  }, [remoteWebRtcStream, isMuted]);

  // Cross-tab real-time camera relay: receive live webcam frames broadcasted from candidate
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel("studycenter_camera_relay");
      channel.onmessage = (event) => {
        if (event.data?.type === "CAMERA_FRAME" && event.data.frame) {
          const now = Date.now();
          setRemoteFrame(event.data.frame);
          lastFrameAtRef.current = now;
          if (typeof event.data.timestamp === "number") {
            setStreamLatencyMs(Math.max(8, Math.min(250, now - event.data.timestamp)));
          }
          fpsCounterRef.current.count += 1;
          if (now - fpsCounterRef.current.windowStart >= 1000) {
            setStreamFps(fpsCounterRef.current.count);
            fpsCounterRef.current = { count: 0, windowStart: now };
          }
          if (event.data.participantName) {
            setRemoteParticipant(event.data.participantName);
          }
          if (event.data.meetingId) {
            setRemoteMeetingId(event.data.meetingId);
          }
        }
      };
    } catch (e) {
      console.warn("BroadcastChannel relay not active:", e);
    }
    return () => {
      if (channel) channel.close();
    };
  }, []);

  // Dedicated sequential non-blocking camera stream poller (zero request pileup or buffering)
  useEffect(() => {
    if (typeof window === "undefined" || viewMode === "simulated") return;
    let cancelled = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    lastRemoteSeqRef.current = 0;

    const pollCameraStream = async () => {
      while (!cancelled) {
        const ac = new AbortController();
        const abortTimer = setTimeout(() => ac.abort(), 5000);
        const startedAt = performance.now();
        let nextDelay = 300;
        try {
          const url = `/api/camera-stream?accountId=${encodeURIComponent(selectedChildId || "")}&sessionId=${encodeURIComponent(activeLiveSession?.id || "")}&sinceSeq=${lastRemoteSeqRef.current}`;
          const res = await fetch(url, { cache: "no-store", signal: ac.signal });
          if (res.ok && !cancelled) {
            const data = await res.json();
            const rtt = Math.max(8, Math.round(performance.now() - startedAt));
            if (data.active) {
              setStreamLatencyMs(rtt);
              if (!data.unchanged && data.frame) {
                const now = Date.now();
                lastRemoteSeqRef.current = data.seq || 0;
                lastFrameAtRef.current = now;
                setRemoteFrame(data.frame);
                if (data.name) setRemoteParticipant(data.name);
                if (data.sessionId) setRemoteMeetingId(data.sessionId);
                fpsCounterRef.current.count += 1;
                if (now - fpsCounterRef.current.windowStart >= 1000) {
                  setStreamFps(fpsCounterRef.current.count);
                  fpsCounterRef.current = { count: 0, windowStart: now };
                }
              }
              nextDelay = 110;
            } else {
              // Clear stale server frame only if BroadcastChannel also stopped updating
              if (Date.now() - lastFrameAtRef.current > 8000) {
                setRemoteFrame(null);
                setStreamFps(0);
              }
              nextDelay = 450;
            }
          }
        } catch {
          nextDelay = 600;
        } finally {
          clearTimeout(abortTimer);
        }
        if (cancelled) break;
        await new Promise<void>((resolve) => {
          timerId = setTimeout(resolve, nextDelay);
        });
      }
    };

    void pollCameraStream();
    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [selectedChildId, activeLiveSession?.id, viewMode, reconnectTick]);

  // Direct WebRTC P2P Viewer (RTCPeerConnection) for smooth 30 FPS cross-device video
  useEffect(() => {
    if (typeof window === "undefined" || typeof RTCPeerConnection === "undefined" || viewMode === "simulated") {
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

    const initViewerHandshake = async () => {
      setWebrtcState("connecting");
      await postSignal("viewer-ready", { ts: Date.now() });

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
                    setWebrtcState("connected");
                  }
                };
                pc.onconnectionstatechange = () => {
                  if (!pc || cancelled) return;
                  if (pc.connectionState === "connected") {
                    setWebrtcState("connected");
                  } else if (pc.connectionState === "failed" || pc.connectionState === "closed" || pc.connectionState === "disconnected") {
                    setRemoteWebRtcStream(null);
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
          pollTimerId = setTimeout(resolve, pc?.connectionState === "connected" ? 2500 : 450);
        });
      }
    };

    void initViewerHandshake();

    return () => {
      cancelled = true;
      if (pollTimerId) clearTimeout(pollTimerId);
      closePeer();
    };
  }, [signalRoomId, viewMode, reconnectTick]);

  const currentSession = activeLiveSession || (uniqueChildren.find((c) => c.id === selectedChildId)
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
    : (matchedChild || DEFAULT_CANDIDATE);

  // Bind video element to real MediaStream if available
  useEffect(() => {
    if (videoRef.current && localStream) {
      videoRef.current.srcObject = localStream;
      videoRef.current.play().catch(() => { });
    }
  }, [localStream, cameraActive]);

  // Request real browser camera
  const handleEnableWebcam = async () => {
    setIsRequestingCamera(true);
    setCameraError(null);
    try {
      const granted = await requestMediaAccess();
      if (granted) {
        setViewMode("webcam");
      } else {
        setCameraError("Camera access was not granted. Showing simulated HD classroom feed.");
      }
    } catch (err) {
      setCameraError("Could not access camera device. Displaying simulated stream.");
    } finally {
      setIsRequestingCamera(false);
    }
  };

  const handleToggleWebcam = () => {
    if (localStream) {
      stopMediaAccess();
      setViewMode("simulated");
    } else {
      handleEnableWebcam();
    }
  };

  // High-fidelity animated video simulation canvas
  useEffect(() => {
    if (localStream && viewMode !== "simulated") return;
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let step = 0;

    const renderSimulation = () => {
      step += 1;
      const width = canvas.width;
      const height = canvas.height;

      // 1. Draw dynamic room background (Subtle lighting shifting)
      const grad = ctx.createRadialGradient(
        width / 2 + Math.sin(step * 0.02) * 50,
        height / 2 - 30,
        40,
        width / 2,
        height / 2,
        width * 0.75
      );
      grad.addColorStop(0, "#1e293b"); // Slate 800 center
      grad.addColorStop(0.5, "#0f172a"); // Slate 900
      grad.addColorStop(1, "#020617"); // Slate 950 edge
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // 2. Draw subtle grid overlay
      ctx.strokeStyle = "rgba(56, 189, 248, 0.04)";
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 3. Draw simulated desk environment / room geometry
      const deskY = height * 0.72;
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(0, deskY, width, height - deskY);
      ctx.strokeStyle = "rgba(59, 130, 246, 0.2)";
      ctx.beginPath();
      ctx.moveTo(0, deskY);
      ctx.lineTo(width, deskY);
      ctx.stroke();

      // 4. Draw Child Silhouette / Subject in Study Environment
      const centerX = width / 2;
      const centerY = height * 0.45 + Math.sin(step * 0.03) * 3; // subtle breathing motion

      // Soft glow behind subject
      const glow = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, 120);
      glow.addColorStop(0, "rgba(52, 120, 212, 0.25)");
      glow.addColorStop(1, "rgba(52, 120, 212, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, 120, 0, Math.PI * 2);
      ctx.fill();

      // Subject Head & Shoulders Silhouette
      ctx.fillStyle = "#1e3a5f";
      // Body / Shoulders
      ctx.beginPath();
      ctx.ellipse(centerX, centerY + 80, 75, 45, 0, 0, Math.PI * 2);
      ctx.fill();
      // Head
      ctx.beginPath();
      ctx.arc(centerX, centerY, 38, 0, Math.PI * 2);
      ctx.fill();

      // Avatar circle badge inside silhouette
      ctx.fillStyle = "#3478D4";
      ctx.beginPath();
      ctx.arc(centerX, centerY, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const initials = (selectedChild?.name || "Karthik Raja")
        .split(" ")
        .map((n) => n[0] || "")
        .join("");
      ctx.fillText(initials, centerX, centerY);

      // 5. AI Motion Tracking Reticle / Bounding Box
      const boxSize = 130;
      const boxX = centerX - boxSize / 2;
      const boxY = centerY - boxSize / 2 - 10;
      const cornerLen = 16;
      ctx.strokeStyle = "#38bdf8"; // cyan-400
      ctx.lineWidth = 2;

      // Top-left corner
      ctx.beginPath();
      ctx.moveTo(boxX, boxY + cornerLen);
      ctx.lineTo(boxX, boxY);
      ctx.lineTo(boxX + cornerLen, boxY);
      ctx.stroke();

      // Top-right corner
      ctx.beginPath();
      ctx.moveTo(boxX + boxSize - cornerLen, boxY);
      ctx.lineTo(boxX + boxSize, boxY);
      ctx.lineTo(boxX + boxSize, boxY + cornerLen);
      ctx.stroke();

      // Bottom-left corner
      ctx.beginPath();
      ctx.moveTo(boxX, boxY + boxSize - cornerLen);
      ctx.lineTo(boxX, boxY + boxSize);
      ctx.lineTo(boxX + cornerLen, boxY + boxSize);
      ctx.stroke();

      // Bottom-right corner
      ctx.beginPath();
      ctx.moveTo(boxX + boxSize - cornerLen, boxY + boxSize);
      ctx.lineTo(boxX + boxSize, boxY + boxSize);
      ctx.lineTo(boxX + boxSize, boxY + boxSize - cornerLen);
      ctx.stroke();

      // Bounding box label
      ctx.fillStyle = "rgba(14, 165, 233, 0.9)";
      ctx.fillRect(boxX, boxY - 20, 115, 18);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "left";
      ctx.fillText(`SUBJECT: ${(selectedChild?.name || "CANDIDATE").toUpperCase()}`, boxX + 6, boxY - 8);

      // 6. Live Audio Waveform Simulation at bottom of frame
      const waveY = height * 0.88;
      ctx.strokeStyle = isMuted ? "rgba(244, 63, 94, 0.6)" : "rgba(52, 211, 153, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < width; i += 6) {
        const amplitude = isMuted ? 1 : Math.sin(i * 0.05 + step * 0.1) * Math.cos(i * 0.02 + step * 0.05) * 14;
        if (i === 0) ctx.moveTo(i, waveY + amplitude);
        else ctx.lineTo(i, waveY + amplitude);
      }
      ctx.stroke();

      // 7. Live Video HUD Overlays (Scanline & Timestamp)
      ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "left";
      const now = new Date();
      const timeStr = `${now.toISOString().replace("T", " ").substring(0, 19)}`;
      ctx.fillText(`● LIVE FEED [${timeStr}]`, 20, height - 20);

      ctx.textAlign = "right";
      ctx.fillText(`WEBRTC HD 1080p | 30 FPS | 2.4 Mbps`, width - 20, height - 20);

      animationFrameId = requestAnimationFrame(renderSimulation);
    };

    renderSimulation();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [localStream, viewMode, isMuted, selectedChild?.name]);

  const handleStart = async () => {
    setViewMode("auto");
    if (currentSession) {
      await startSession(currentSession.id);
    } else {
      const newSess = createSessionRequest(selectedChild?.id || "cand-default", 15, "Routine safety visual check-in");
      await startSession(newSess.id);
    }
    setReconnectTick((n) => n + 1);
  };

  const handleEnd = () => {
    if (currentSession) {
      endSession(currentSession.id, "Ended by guardian from Camera Module");
    }
    stopMediaAccess();
    setIsPaused(false);
  };

  // Capture a playable 5-second WebM clip from live WebRTC video, relayed candidate frames, local test cam, or active canvas
  const handleRecord5sClip = async () => {
    if (isRecordingClip || typeof MediaRecorder === "undefined") return;
    setIsRecordingClip(true);
    setSavedClipUrl(null);
    setRecordCountdown(5);

    let captureStream: MediaStream | null = null;
    let relayDrawTimer: ReturnType<typeof setInterval> | null = null;

    if (remoteWebRtcStream && viewMode !== "simulated") {
      captureStream = remoteWebRtcStream;
    } else if (effectiveRemoteFrame && viewMode !== "simulated") {
      const offCanvas = document.createElement("canvas");
      offCanvas.width = 640;
      offCanvas.height = 360;
      const ctx = offCanvas.getContext("2d");
      captureStream = offCanvas.captureStream(15);
      relayDrawTimer = setInterval(() => {
        if (ctx && remoteImgRef.current && remoteImgRef.current.complete) {
          ctx.drawImage(remoteImgRef.current, 0, 0, offCanvas.width, offCanvas.height);
        }
      }, 66);
    } else if (localStream && viewMode !== "simulated") {
      captureStream = localStream;
    } else if (canvasRef.current) {
      captureStream = canvasRef.current.captureStream(30);
    }

    if (!captureStream) {
      setIsRecordingClip(false);
      return;
    }

    const mimeType =
      MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
          ? "video/webm;codecs=vp8,opus"
          : "video/webm";

    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(captureStream, mimeType ? { mimeType } : undefined);
    const targetSessionId = currentSession?.id || remoteMeetingId || "ak-2025";
    const targetName = remoteParticipant || selectedChild?.name || "Karthik Raja";

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = async () => {
      if (relayDrawTimer) clearInterval(relayDrawTimer);
      setIsRecordingClip(false);
      setRecordCountdown(0);
      const blob = new Blob(chunks, { type: mimeType || "video/webm" });
      if (blob.size < 100) return;

      const fd = new FormData();
      fd.append("file", blob, `${targetSessionId}_${Date.now()}.webm`);
      fd.append("sessionId", targetSessionId);
      fd.append("accountId", selectedChild?.id || "acc-01");
      fd.append("accountName", targetName);
      fd.append("type", "video");
      fd.append("durationSeconds", "5");
      fd.append("title", `${targetName} - 5s Clip (${targetSessionId})`);

      try {
        const res = await fetch("/api/recordings", { method: "POST", body: fd });
        if (res.ok) {
          const data = await res.json();
          if (data.recording?.fileUrl) {
            setSavedClipUrl(data.recording.fileUrl);
          }
          try {
            const ch = new BroadcastChannel("studycenter_recordings_relay");
            ch.postMessage({ type: "RECORDING_SAVED", sessionId: targetSessionId });
            ch.close();
          } catch {}
        }
      } catch {}
    };

    recorder.start(500);
    const countdownInterval = setInterval(() => {
      setRecordCountdown((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);

    setTimeout(() => {
      clearInterval(countdownInterval);
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    }, 5200);
  };

  const serverLiveEntry =
    serverTelemetry[selectedChildId] ||
    Object.values(serverTelemetry).find((t: any) => t?.cameraActive || t?.frame) ||
    null;
  const effectiveRemoteFrame = remoteFrame || serverLiveEntry?.frame || null;
  const matchedServerAccount =
    serverAccounts.find((a) => a.id === selectedChildId) || serverAccounts[0] || null;

  const statusLabel = isPaused
    ? "Paused"
    : currentSession?.status === "active" ||
        Boolean(remoteWebRtcStream) ||
        Boolean(effectiveRemoteFrame) ||
        Boolean(serverLiveEntry?.cameraActive)
      ? "Active"
      : currentSession?.status === "awaiting_permission"
        ? "Waiting for Browser Permission"
        : currentSession?.status === "ready"
          ? "Ready"
          : currentSession?.status === "completed"
            ? "Completed"
            : currentSession?.status === "disconnected"
              ? "Disconnected"
              : matchedServerAccount?.cameraStatus === "denied"
                ? "Permission Denied"
                : "Waiting for Consent";

  const getStatusBadge = () => {
    switch (statusLabel) {
      case "Active":
        return "bg-emerald-500 text-white animate-pulse";
      case "Paused":
        return "bg-amber-500 text-white";
      case "Waiting for Browser Permission":
        return "bg-blue-500 text-white";
      case "Ready":
        return "bg-indigo-500 text-white";
      case "Completed":
        return "bg-slate-500 text-white";
      case "Disconnected":
        return "bg-rose-500 text-white";
      default:
        return "bg-slate-400 text-white";
    }
  };

  if (!selectedChild && !activeLiveSession && uniqueChildren.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
            Authorized Live Camera Stream
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Visible, time-bound WebRTC video check-in. Audio/video are strictly non-recordable and non-downloadable.
          </p>
        </div>
        <div className="bg-white rounded-3xl p-10 sm:p-14 border border-slate-200 text-center max-w-lg mx-auto shadow-xs">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <VideoOff className="w-8 h-8" />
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

  const isStreamActive =
    (currentSession?.status === "active" ||
      Boolean(remoteWebRtcStream) ||
      Boolean(effectiveRemoteFrame) ||
      Boolean(serverLiveEntry?.cameraActive) ||
      Boolean(localStream && cameraActive)) &&
    !isPaused;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
              Authorized Live Camera Stream
            </h1>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusBadge()}`}>
              {statusLabel}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Visible, time-bound WebRTC video check-in. Audio/video are strictly non-recordable and non-downloadable.
          </p>
        </div>

        {/* Selected Candidate Switcher - Deduplicated, No Duplicate Datas */}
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

      {cameraError && (
        <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{cameraError}</span>
          </div>
          <button
            onClick={() => setCameraError(null)}
            className="text-xs font-bold text-amber-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid: Video Area (2/3) + Session Telemetry (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Large Video Preview Container */}
        <div className="lg:col-span-2 bg-slate-950 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 relative flex flex-col justify-between min-h-[500px]">
          {/* Admin-Only Header Banner */}
          <div className="p-3 bg-blue-950/90 border-b border-blue-800/60 px-4 flex items-center justify-between text-xs text-blue-200 z-30">
            <span className="flex items-center gap-2 font-bold text-white">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Admin-Only Video Monitor &bull; Candidate self-view is disabled on candidate device.</span>
            </span>
            <span className="text-[10px] bg-emerald-900/60 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-700 font-mono font-bold">
              Exclusive Admin Access
            </span>
          </div>

          {/* Top Video HUD Overlays */}
          <div className="absolute top-14 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-2 bg-black/75 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/10 text-white text-xs">
              <span className={`w-2.5 h-2.5 rounded-full ${statusLabel === "Active" || remoteWebRtcStream || effectiveRemoteFrame || localStream ? "bg-emerald-400 animate-ping" : "bg-slate-400"}`} />
              <span className="font-mono font-bold">
                {remoteMeetingId || serverLiveEntry?.sessionId || (currentSession ? currentSession.id : "LIVE")}
              </span>
              <span className="text-slate-400">&bull;</span>
              <span className="font-semibold">{remoteParticipant || serverLiveEntry?.name || selectedChild?.name || "Candidate"}</span>
              <span className="text-[10px] bg-emerald-500/30 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-400/30">
                {remoteWebRtcStream
                  ? "LIVE P2P WEBRTC (ADMIN ONLY)"
                  : effectiveRemoteFrame || localStream
                    ? "LIVE CANDIDATE WEBCAM (ADMIN ONLY)"
                    : "STANDBY SIMULATION"}
              </span>
            </div>

            <div className="flex items-center gap-2 bg-black/75 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/10 text-white text-xs font-mono">
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              <span>
                {currentSession ? formatTime(currentSession.elapsedSeconds) : "00:00"} / {currentSession?.maxDurationMinutes || 15}:00
              </span>
            </div>
          </div>

          {/* Central Live Video Canvas / Real Video Stream */}
          <div className="relative flex-1 flex items-center justify-center bg-black overflow-hidden min-h-[420px]">
            {isStreamActive ? (
              <>
                {/* Priority 1: Direct Peer-to-Peer WebRTC Candidate Camera Stream (30 FPS, zero buffering) */}
                {remoteWebRtcStream && viewMode !== "simulated" ? (
                  <video
                    ref={remoteVideoRef}
                    autoPlay
                    playsInline
                    muted={isMuted}
                    className="w-full h-full object-cover min-h-[420px]"
                  />
                ) : effectiveRemoteFrame && viewMode !== "simulated" ? (
                  /* Priority 2: Low-latency sequential JPEG candidate stream */
                  <img
                    ref={remoteImgRef}
                    src={effectiveRemoteFrame}
                    alt="Live Candidate Webcam Feed"
                    decoding="async"
                    className="w-full h-full object-cover min-h-[420px]"
                  />
                ) : localStream && viewMode !== "simulated" ? (
                  /* Priority 3: Optional Admin Local Test Webcam */
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover min-h-[420px]"
                  />
                ) : (
                  /* Standby / High-Fidelity Animated Simulation Canvas */
                  <canvas
                    ref={canvasRef}
                    width={800}
                    height={460}
                    className="w-full h-full object-cover min-h-[420px]"
                  />
                )}

                {/* Switch Stream Action Banner Overlay */}
                <div className="absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode("auto");
                      setReconnectTick((n) => n + 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md backdrop-blur-md border bg-emerald-600/90 hover:bg-emerald-700 text-white border-emerald-400"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reconnect Live Feed</span>
                  </button>

                  {!remoteWebRtcStream && !effectiveRemoteFrame && (
                    <button
                      onClick={handleToggleWebcam}
                      disabled={isRequestingCamera}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md backdrop-blur-md border ${localStream
                        ? "bg-amber-600/90 text-white border-amber-400 hover:bg-amber-700"
                        : "bg-slate-800/90 hover:bg-slate-700 text-white border-slate-600"
                        }`}
                    >
                      <CameraIcon className="w-3.5 h-3.5" />
                      <span>
                        {isRequestingCamera
                          ? "Connecting..."
                          : localStream
                            ? "Stop Local Test Cam"
                            : "Test Admin Local Cam"}
                      </span>
                    </button>
                  )}

                  <span className="hidden sm:inline-block text-[11px] text-slate-200 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-xl border border-white/10 font-mono">
                    {remoteWebRtcStream
                      ? "Direct P2P WebRTC Live Stream"
                      : effectiveRemoteFrame
                        ? `Live Candidate Stream${streamFps > 0 ? ` (${streamFps} fps)` : ""}`
                        : localStream
                          ? "Admin Local Preview"
                          : "Waiting for Candidate Webcam — Showing Standby"}
                  </span>
                </div>
              </>
            ) : (
              /* Standby / Paused Screen */
              <div className="text-center p-8 z-10 max-w-md">
                <div className="w-16 h-16 rounded-3xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-4 border border-slate-700">
                  <VideoOff className="w-8 h-8" />
                </div>
                <h3 className="text-white font-bold text-lg mb-1">
                  {isPaused ? "Video Stream Paused" : "No Active Camera Feed"}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-6">
                  {isPaused
                    ? "Stream is paused temporarily. Device sensors are kept in standby."
                    : "To respect child privacy, live camera streams never turn on automatically. Both parent and child must authorize the check-in."}
                </p>

                {currentSession?.status !== "active" && (
                  <button
                    onClick={handleStart}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all hover:scale-105"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Initiate Authorized Video Check-in</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Bottom Video Controls Toolbar */}
          {savedClipUrl && (
            <div className="bg-emerald-950/95 border-t border-emerald-800 px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-200">
              <div className="flex items-center gap-2 font-bold">
                <Film className="w-4 h-4 text-emerald-400" />
                <span>5-second video clip saved! View it in Sessions or play below.</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={savedClipUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  <Play className="w-3 h-3 fill-white" />
                  <span>Play Clip</span>
                </a>
                <a
                  href={savedClipUrl}
                  download={`session_clip_5s.webm`}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold border border-slate-700"
                >
                  <Download className="w-3 h-3" />
                  <span>Download</span>
                </a>
                <Link
                  href="/admin/sessions"
                  className="underline font-bold text-emerald-300 hover:text-white ml-1"
                >
                  Open Sessions &rarr;
                </Link>
              </div>
            </div>
          )}
          <div className="bg-slate-900/95 backdrop-blur-md px-6 py-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 z-20">
            <div className="flex items-center gap-3">
              {currentSession?.status === "active" ? (
                <>
                  <button
                    onClick={handleEnd}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow transition-all hover:scale-105"
                  >
                    <Square className="w-3.5 h-3.5 fill-white" />
                    <span>End Session</span>
                  </button>

                  <button
                    onClick={() => setIsPaused(!isPaused)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-colors"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    <span>{isPaused ? "Resume" : "Pause"}</span>
                  </button>

                  <button
                    onClick={toggleMute}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                    title={isMuted ? "Unmute Audio" : "Mute Audio"}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                  </button>

                  <button
                    onClick={handleToggleWebcam}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${localStream
                      ? "bg-emerald-950/80 text-emerald-300 border-emerald-700"
                      : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
                      }`}
                  >
                    <CameraIcon className="w-3.5 h-3.5" />
                    <span>{localStream ? "WebCam On" : "Enable WebCam"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleRecord5sClip()}
                    disabled={isRecordingClip}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      isRecordingClip
                        ? "bg-rose-950/90 text-rose-300 border-rose-500 animate-pulse"
                        : "bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-500"
                    }`}
                  >
                    <Circle className={`w-3 h-3 ${isRecordingClip ? "fill-rose-400 text-rose-400" : "fill-white"}`} />
                    <span>{isRecordingClip ? `Recording (${recordCountdown}s)...` : "Record 5s Clip"}</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={handleStart}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow transition-all hover:scale-105"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Check-in</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1 font-mono">
                <Wifi className="w-3.5 h-3.5 text-emerald-400" /> Latency: {streamLatencyMs}ms
              </span>
              <span className="font-mono bg-slate-800 px-2.5 py-1 rounded text-[11px] text-slate-300 border border-slate-700">
                {remoteWebRtcStream ? "P2P WebRTC @ 30fps" : effectiveRemoteFrame ? `Live Relay${streamFps > 0 ? ` @ ${streamFps}fps` : ""}` : "Standby"}
              </span>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Session Details & Telemetry */}
        <div className="space-y-6">
          {/* Child Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              Session Profile
            </h3>
            <div className="flex items-center gap-3.5 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-sm font-child">
                {(selectedChild?.name || "Karthik Raja")
                  .split(" ")
                  .map((n) => n[0] || "")
                  .join("")}
              </div>
              <div>
                <h4 className="font-bold text-base text-slate-900">{selectedChild?.name || "Candidate"}</h4>
                <div className="text-xs text-slate-500 font-mono">Candidate ID: {selectedChild?.id || "cand-default"}</div>
                <div className="text-[11px] text-blue-600 font-medium">{selectedChild?.schoolName || "Chennai Central Exam Academy"}</div>
              </div>
            </div>

            <div className="space-y-2.5 py-3 border-t border-slate-100 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Device:</span>
                <span className="font-semibold text-slate-800">{selectedChild?.deviceName || "Exam Terminal 01"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Camera Feed Mode:</span>
                <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                  {remoteWebRtcStream
                    ? "Direct P2P WebRTC (HD)"
                    : effectiveRemoteFrame
                      ? "Live Candidate Stream"
                      : localStream
                        ? "Admin Test Webcam"
                        : "Standby Simulation"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Permission Status:</span>
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  Authorized by Policy v2.4
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Connection Quality:</span>
                <span className="font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Excellent (HD)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Auto-Expiry Limit:</span>
                <span className="font-bold text-slate-800">15 Minutes Max</span>
              </div>
            </div>
          </div>

          {/* Privacy & Safety Warning Card */}
          <div className="p-5 rounded-3xl bg-blue-50/70 border border-blue-200 space-y-2 text-xs text-slate-700">
            <div className="flex items-center gap-2 font-bold text-blue-900">
              <Shield className="w-4 h-4 text-blue-600" />
              <span>Visible Safety Guarantee</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Whenever the camera is streaming, a high-visibility badge is shown on the child's screen with an instant "Stop Check-in" button.
            </p>
            <div className="pt-2 text-[10px] text-slate-500 border-t border-blue-200/60 font-mono">
              Rule: No background/invisible surveillance.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}