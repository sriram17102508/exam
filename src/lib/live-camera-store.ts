export interface LiveCameraFrameEntry {
  accountId: string;
  userId?: string;
  sessionId?: string;
  name: string;
  email?: string;
  frame: string;
  cameraActive: boolean;
  audioLevel: number;
  seq: number;
  updatedAt: number;
}

export interface WebRTCSignalItem {
  seq: number;
  type: string;
  sender: "candidate" | "admin" | string;
  payload: any;
  timestamp: string;
  createdAt: number;
}

const FRAME_TTL_MS = 12000;
const SIGNAL_TTL_MS = 120000;

const g = globalThis as unknown as {
  __studycenterCameraFrames?: Record<string, LiveCameraFrameEntry>;
  __studycenterCameraSeq?: number;
  __studycenterWebRTCSignals?: Record<string, WebRTCSignalItem[]>;
  __studycenterWebRTCSignalSeq?: number;
};

function getFrameStore(): Record<string, LiveCameraFrameEntry> {
  if (!g.__studycenterCameraFrames) {
    g.__studycenterCameraFrames = {};
  }
  return g.__studycenterCameraFrames;
}

function nextCameraSeq(): number {
  g.__studycenterCameraSeq = (g.__studycenterCameraSeq || 0) + 1;
  return g.__studycenterCameraSeq;
}

export function setLiveCameraFrame(input: {
  accountId?: string;
  userId?: string;
  sessionId?: string;
  name?: string;
  email?: string;
  frame?: string;
  cameraActive?: boolean;
  audioLevel?: number;
}): number {
  const store = getFrameStore();
  const key = (
    input.accountId ||
    input.userId ||
    input.email ||
    input.name ||
    "active-candidate"
  ).trim();
  const now = Date.now();

  if (input.cameraActive === false) {
    delete store[key];
    if (
      store.__latest &&
      (store.__latest.accountId === key || (input.userId && store.__latest.userId === input.userId))
    ) {
      delete store.__latest;
    }
    return g.__studycenterCameraSeq || 0;
  }

  if (typeof input.frame === "string" && input.frame.startsWith("data:image/")) {
    const seq = nextCameraSeq();
    const entry: LiveCameraFrameEntry = {
      accountId: key,
      userId: input.userId,
      sessionId: input.sessionId,
      name: input.name || store[key]?.name || "Candidate",
      email: input.email || store[key]?.email,
      frame: input.frame,
      cameraActive: true,
      audioLevel:
        typeof input.audioLevel === "number" ? input.audioLevel : (store[key]?.audioLevel ?? 0),
      seq,
      updatedAt: now,
    };
    store[key] = entry;
    store.__latest = entry;
    return seq;
  }

  return store[key]?.seq || g.__studycenterCameraSeq || 0;
}

export function getBestLiveCameraFrame(params: {
  accountId?: string;
  sessionId?: string;
  name?: string;
}): LiveCameraFrameEntry | null {
  const store = getFrameStore();
  const now = Date.now();
  const isFresh = (e?: LiveCameraFrameEntry | null): e is LiveCameraFrameEntry =>
    Boolean(e && e.cameraActive && e.frame && now - e.updatedAt < FRAME_TTL_MS);

  if (params.accountId && isFresh(store[params.accountId])) {
    return store[params.accountId];
  }

  const all = Object.entries(store)
    .filter(([k, e]) => k !== "__latest" && isFresh(e))
    .map(([, e]) => e);

  if (params.sessionId) {
    const bySession = all.find(
      (e) => e.sessionId && e.sessionId.toLowerCase() === params.sessionId!.toLowerCase()
    );
    if (bySession) return bySession;
  }

  if (params.name) {
    const cleanName = params.name.trim().toLowerCase();
    const byName = all.find((e) => e.name.trim().toLowerCase() === cleanName);
    if (byName) return byName;
  }

  if (all.length > 0) {
    all.sort((a, b) => b.updatedAt - a.updatedAt);
    return all[0];
  }

  if (isFresh(store.__latest)) {
    return store.__latest;
  }

  return null;
}

function getSignalStore(): Record<string, WebRTCSignalItem[]> {
  if (!g.__studycenterWebRTCSignals) {
    g.__studycenterWebRTCSignals = {};
  }
  return g.__studycenterWebRTCSignals;
}

export function pushWebRTCSignalFast(
  roomId: string,
  signal: { type: string; sender?: string; payload?: any }
): WebRTCSignalItem {
  const store = getSignalStore();
  const key = roomId.trim() || "live-global";
  const now = Date.now();
  const list = (store[key] || []).filter((item) => now - item.createdAt < SIGNAL_TTL_MS);

  // If a new viewer request or offer restarts negotiation, clear old handshake items from that sender
  const filtered =
    signal.type === "offer" || signal.type === "viewer-ready"
      ? list.filter((item) => item.sender !== (signal.sender || "") || item.type === "candidate-info")
      : list;

  g.__studycenterWebRTCSignalSeq = (g.__studycenterWebRTCSignalSeq || 0) + 1;
  const entry: WebRTCSignalItem = {
    seq: g.__studycenterWebRTCSignalSeq,
    type: signal.type,
    sender: signal.sender || "unknown",
    payload: signal.payload ?? null,
    timestamp: new Date(now).toISOString(),
    createdAt: now,
  };

  filtered.push(entry);
  store[key] = filtered.slice(-80);
  return entry;
}

export function readWebRTCSignalsFast(
  roomId: string,
  options?: { sinceSeq?: number; sinceIso?: string; excludeSender?: string }
): WebRTCSignalItem[] {
  const store = getSignalStore();
  const key = roomId.trim() || "live-global";
  const now = Date.now();
  const list = (store[key] || []).filter((item) => now - item.createdAt < SIGNAL_TTL_MS);
  store[key] = list;

  return list.filter((item) => {
    if (options?.sinceSeq && item.seq <= options.sinceSeq) return false;
    if (options?.sinceIso && item.timestamp <= options.sinceIso) return false;
    if (options?.excludeSender && item.sender === options.excludeSender) return false;
    return true;
  });
}

export function clearWebRTCSignalsFast(roomId: string): void {
  const store = getSignalStore();
  delete store[roomId.trim() || "live-global"];
}

// -------------------------------------------------------------
// FAST LIVE AUDIO RELAY BUFFER (Int16 PCM 16kHz Packets)
// -------------------------------------------------------------
export interface LiveAudioPacket {
  seq: number;
  pcmBase64: string;
  sampleRate: number;
  audioLevel: number;
  createdAt: number;
}

export interface LiveAudioStreamEntry {
  accountId: string;
  userId?: string;
  sessionId?: string;
  name: string;
  micActive: boolean;
  audioLevel: number;
  sampleRate: number;
  latestSeq: number;
  updatedAt: number;
  packets: LiveAudioPacket[];
}

const AUDIO_TTL_MS = 12000;

const ga = globalThis as unknown as {
  __studycenterAudioStreams?: Record<string, LiveAudioStreamEntry>;
  __studycenterAudioSeq?: number;
};

function getAudioStore(): Record<string, LiveAudioStreamEntry> {
  if (!ga.__studycenterAudioStreams) {
    ga.__studycenterAudioStreams = {};
  }
  return ga.__studycenterAudioStreams;
}

export function pushLiveAudioChunk(input: {
  accountId?: string;
  userId?: string;
  sessionId?: string;
  name?: string;
  pcmBase64?: string;
  sampleRate?: number;
  audioLevel?: number;
  micActive?: boolean;
}): number {
  const store = getAudioStore();
  const key = (input.accountId || input.userId || input.name || "active-candidate").trim();
  const now = Date.now();

  if (input.micActive === false) {
    delete store[key];
    if (
      store.__latest &&
      (store.__latest.accountId === key || (input.userId && store.__latest.userId === input.userId))
    ) {
      delete store.__latest;
    }
    return ga.__studycenterAudioSeq || 0;
  }

  const existing = store[key];
  const recentPackets = (existing?.packets || []).filter((p) => now - p.createdAt < AUDIO_TTL_MS);

  ga.__studycenterAudioSeq = (ga.__studycenterAudioSeq || 0) + 1;
  const seq = ga.__studycenterAudioSeq;
  const sampleRate = Number(input.sampleRate || 16000);
  const audioLevel = typeof input.audioLevel === "number" ? input.audioLevel : (existing?.audioLevel ?? 0);

  if (typeof input.pcmBase64 === "string" && input.pcmBase64.length > 0) {
    recentPackets.push({
      seq,
      pcmBase64: input.pcmBase64,
      sampleRate,
      audioLevel,
      createdAt: now,
    });
  }

  const entry: LiveAudioStreamEntry = {
    accountId: key,
    userId: input.userId || existing?.userId,
    sessionId: input.sessionId || existing?.sessionId,
    name: input.name || existing?.name || "Candidate",
    micActive: true,
    audioLevel,
    sampleRate,
    latestSeq: seq,
    updatedAt: now,
    packets: recentPackets.slice(-24),
  };

  store[key] = entry;
  store.__latest = entry;
  return seq;
}

export function getLiveAudioChunks(params: {
  accountId?: string;
  sessionId?: string;
  name?: string;
  sinceSeq?: number;
}): {
  active: boolean;
  seq: number;
  accountId?: string;
  sessionId?: string;
  name?: string;
  audioLevel: number;
  sampleRate: number;
  updatedAt?: number;
  packets: LiveAudioPacket[];
} {
  const store = getAudioStore();
  const now = Date.now();
  const isFresh = (e?: LiveAudioStreamEntry | null): e is LiveAudioStreamEntry =>
    Boolean(e && e.micActive && now - e.updatedAt < AUDIO_TTL_MS);

  let match: LiveAudioStreamEntry | null = null;
  if (params.accountId && isFresh(store[params.accountId])) {
    match = store[params.accountId];
  } else {
    const all = Object.entries(store)
      .filter(([k, e]) => k !== "__latest" && isFresh(e))
      .map(([, e]) => e);
    if (params.sessionId) {
      match =
        all.find((e) => e.sessionId && e.sessionId.toLowerCase() === params.sessionId!.toLowerCase()) ||
        null;
    }
    if (!match && params.name) {
      const cleanName = params.name.trim().toLowerCase();
      match = all.find((e) => e.name.trim().toLowerCase() === cleanName) || null;
    }
    if (!match && all.length > 0) {
      all.sort((a, b) => b.updatedAt - a.updatedAt);
      match = all[0];
    }
    if (!match && isFresh(store.__latest)) {
      match = store.__latest;
    }
  }

  if (!match) {
    return { active: false, seq: 0, audioLevel: 0, sampleRate: 16000, packets: [] };
  }

  const sinceSeq = params.sinceSeq || 0;
  const packets = match.packets.filter((p) => p.seq > sinceSeq && now - p.createdAt < AUDIO_TTL_MS);

  return {
    active: true,
    seq: match.latestSeq,
    accountId: match.accountId,
    sessionId: match.sessionId,
    name: match.name,
    audioLevel: match.audioLevel,
    sampleRate: match.sampleRate,
    updatedAt: match.updatedAt,
    packets,
  };
}

