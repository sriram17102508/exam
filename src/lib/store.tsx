"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import {
  User,
  UserRole,
  AccountProfile,
  DeviceSession,
  Invitation,
  Child,
  Device,
  LiveSession,
  Incident,
  AuditLog,
  ConsentRecord,
  DailyFact,
  QuizResult,
  NotificationItem,
  LiveLocationData,
} from "@/types";
import {
  MOCK_USERS,
  MOCK_CHILDREN,
  MOCK_DEVICES,
  MOCK_LIVE_SESSIONS,
  SAMPLE_LIVE_SESSIONS,
  MOCK_INCIDENTS,
  MOCK_AUDIT_LOGS,
  MOCK_CONSENT_RECORDS,
  MOCK_DAILY_FACTS,
} from "./mock-data";
import { generateId } from "./utils";

type DevicePermState = "granted" | "denied" | "prompt" | "revoked";

interface ClientDeviceInfo {
  browser: string;
  os: string;
  deviceModel: string;
  deviceName: string;
  userAgent: string;
}

function formatMobileModelLabel(rawModel: string, ua: string): string {
  const m = rawModel.trim();
  if (!m) return "";
  const up = m.toUpperCase();
  if (up.startsWith("SM-")) return `Samsung Galaxy (${m})`;
  if (up.startsWith("PIXEL")) return `Google ${m}`;
  if (up.startsWith("CPH") || up.startsWith("RMX")) return `${up.startsWith("RMX") ? "Realme" : "OnePlus/OPPO"} (${m})`;
  if (up.startsWith("M2") || up.startsWith("22") || up.startsWith("23") || up.startsWith("24")) {
    return ua.toLowerCase().includes("redmi") || ua.toLowerCase().includes("xiaomi") ? `Xiaomi / Redmi (${m})` : `Android Device (${m})`;
  }
  return m;
}

function detectClientDeviceInfo(): ClientDeviceInfo {
  if (typeof navigator === "undefined") {
    return {
      browser: "Web Browser",
      os: "Unknown OS",
      deviceModel: "Web Terminal",
      deviceName: "Web Device",
      userAgent: "",
    };
  }
  const ua = navigator.userAgent || "";
  const browser = ua.includes("EdgA/") || ua.includes("Edg/") || ua.includes("EdgiOS/")
    ? "Microsoft Edge"
    : ua.includes("OPR/") || ua.includes("Opera/")
      ? "Opera Browser"
      : ua.includes("SamsungBrowser/")
        ? "Samsung Internet"
        : ua.includes("CriOS/") || ua.includes("Chrome/")
          ? "Google Chrome"
          : ua.includes("FxiOS/") || ua.includes("Firefox/")
            ? "Mozilla Firefox"
            : ua.includes("Safari/")
              ? "Apple Safari"
              : "Web Browser";
  const androidVerMatch = ua.match(/Android\s+([0-9.]+)/i);
  const os = ua.includes("Windows NT 10")
    ? "Windows 10/11"
    : ua.includes("Windows")
      ? "Windows"
      : ua.includes("Android")
        ? androidVerMatch ? `Android ${androidVerMatch[1]}` : "Android"
        : ua.includes("iPhone")
          ? "iOS (iPhone)"
          : ua.includes("iPad")
            ? "iPadOS"
            : ua.includes("Mac OS")
              ? "macOS"
              : ua.includes("Linux")
                ? "Linux"
                : "Unknown OS";

  // Extract unreduced Android model from UA if present (ignore Chromium frozen "K")
  let uaAndroidModel = "";
  if (ua.includes("Android")) {
    const androidMatch = ua.match(/Android[^;]*;\s*([^;)]+?)(?:\s+Build\/|;|\))/i);
    if (androidMatch && androidMatch[1]) {
      const candidate = androidMatch[1].trim();
      if (candidate && candidate !== "K" && !/^wv$/i.test(candidate) && !/^linux$/i.test(candidate)) {
        uaAndroidModel = formatMobileModelLabel(candidate, ua);
      }
    }
  }

  const deviceModel = ua.includes("iPhone")
    ? "Apple iPhone"
    : ua.includes("iPad")
      ? "Apple iPad"
      : ua.includes("Android")
        ? uaAndroidModel || (ua.includes("Mobile") ? "Android Mobile Phone" : "Android Tablet")
        : ua.includes("Mac OS")
          ? "MacBook / Mac Desktop"
          : ua.includes("Windows")
            ? "Windows PC / Laptop"
            : ua.includes("Linux")
              ? "Linux Workstation"
              : "Desktop / Mobile Client";

  const deviceName = uaAndroidModel || ua.includes("iPhone") || ua.includes("iPad")
    ? `${deviceModel} (${browser})`
    : `${browser} on ${os}`;
  return { browser, os, deviceModel, deviceName, userAgent: ua };
}

async function detectClientDeviceInfoAsync(): Promise<ClientDeviceInfo> {
  const base = detectClientDeviceInfo();
  if (typeof navigator === "undefined") return base;
  const uaData = (navigator as unknown as {
    userAgentData?: {
      mobile?: boolean;
      platform?: string;
      getHighEntropyValues?: (hints: string[]) => Promise<{ model?: string; platform?: string; platformVersion?: string }>;
    };
  }).userAgentData;

  if (!uaData?.getHighEntropyValues) return base;
  try {
    const hints = await Promise.race([
      uaData.getHighEntropyValues(["model", "platform", "platformVersion"]),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
    ]);
    if (hints && hints.model && hints.model.trim()) {
      const readableModel = formatMobileModelLabel(hints.model, base.userAgent);
      const osLabel = hints.platform
        ? hints.platform === "Android" && hints.platformVersion
          ? `Android ${hints.platformVersion.split(".")[0]}`
          : hints.platform
        : base.os;
      return {
        ...base,
        os: osLabel,
        deviceModel: readableModel,
        deviceName: `${readableModel} (${base.browser})`,
      };
    }
  } catch {}
  return base;
}

interface StoreContextType {
  // Auth & Roles
  currentUser: User;
  switchRole: (role: UserRole) => void;
  isAuthenticated: boolean;
  authHydrated: boolean;
  isAdminAuthorized: boolean;
  login: (
    emailOrId: string,
    role?: UserRole,
    password?: string,
    profile?: { name?: string; targetExam?: string; userId?: string; school?: string }
  ) => boolean;
  logout: () => void;

  // Live server-backed enrolled accounts & telemetry
  serverAccounts: AccountProfile[];
  serverTelemetry: Record<string, any>;
  serverDeviceSessions: DeviceSession[];
  serverInvitations: Invitation[];
  deviceSessionId: string;
  devicePermissions: {
    camera: DevicePermState;
    microphone: DevicePermState;
    location: DevicePermState;
    recording: DevicePermState;
  };
  grantSensorPermission: (sensor: "camera" | "microphone" | "location" | "recording") => Promise<boolean>;
  revokeSensorPermission: (sensor: "camera" | "microphone" | "location" | "recording") => Promise<void>;
  revokeRemoteDeviceSession: (targetDeviceSessionId: string) => Promise<void>;
  sensorPermissions: {
    camera: "granted" | "denied" | "prompt";
    microphone: "granted" | "denied" | "prompt";
    geolocation: "granted" | "denied" | "prompt";
  };

  // Children
  childrenList: Child[];
  selectedChild: Child | null;
  setSelectedChild: (child: Child | null) => void;
  addChild: (childData: Partial<Child>) => void;
  updateChild: (id: string, updates: Partial<Child>) => void;
  deleteChild: (id: string) => void;
  clearAllChildren: () => void;
  resetSampleChildren: () => void;

  // Devices
  devices: Device[];
  updateDevicePermission: (deviceId: string, sensor: 'camera' | 'mic' | 'location', status: 'granted' | 'denied' | 'prompt') => void;
  refreshAdminTelemetry: () => Promise<void>;

  // Live Sessions
  sessions: LiveSession[];
  activeSession: LiveSession | null;
  createSessionRequest: (childId: string, maxDurationMinutes: number, reason: string, customCandidateName?: string) => LiveSession;
  startSession: (sessionId: string) => void;
  endSession: (sessionId: string, reason?: string) => void;
  deleteSession: (sessionId: string) => void;
  clearAllSessions: () => void;
  resetSampleSessions: () => void;
  joinSessionAsParticipant: (
    sessionId: string,
    participantName: string,
    details?: { grade?: string; school?: string; reason?: string }
  ) => Promise<boolean>;
  toggleMute: () => void;
  isMuted: boolean;

  // Real-time Media Stream
  localStream: MediaStream | null;
  setLocalStream: (stream: MediaStream | null) => void;
  cameraActive: boolean;
  micActive: boolean;
  requestMediaAccess: () => Promise<boolean>;
  stopMediaAccess: () => void;

  // Real-time Geolocation & Google Maps Telemetry
  liveLocation: LiveLocationData | null;
  locationError: string | null;
  requestLocationAccess: (participantName?: string) => Promise<LiveLocationData | null>;

  // Incidents
  incidents: Incident[];
  updateIncidentStatus: (id: string, status: Incident['status'], noteText?: string) => void;
  addIncidentNote: (id: string, note: string) => void;

  // Consents
  consentRecords: ConsentRecord[];
  submitConsent: (consent: Omit<ConsentRecord, 'id' | 'timestamp' | 'isRevoked'>) => void;
  revokeConsent: (childId: string) => void;

  // Audit Logs
  auditLogs: AuditLog[];
  logAuditEvent: (action: string, targetChildName?: string, details?: string, status?: 'success' | 'warning' | 'denied') => void;

  // Notifications
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  loginToast: NotificationItem | null;
  dismissLoginToast: () => void;

  // Child Educational Website State
  bookmarkedFacts: string[];
  toggleBookmarkFact: (factId: string) => void;
  quizResults: QuizResult[];
  recordQuizResult: (result: QuizResult) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  // Current user state (Guest by default until authenticated)
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authHydrated, setAuthHydrated] = useState<boolean>(false);
  const [isAdminAuthorized, setIsAdminAuthorized] = useState<boolean>(false);

  // Entities (No mock data by default - strictly dynamic, no duplicate datas)
  const [childrenList, setChildrenList] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [consentRecords, setConsentRecords] = useState<ConsentRecord[]>([]);

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loginToast, setLoginToast] = useState<NotificationItem | null>(null);
  const seenToastIdsRef = useRef<Set<string> | null>(null);
  const loginToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevAccStatusRef = useRef<Record<string, { status: string; lastLogin: string }>>({});
  const adminPollInitializedRef = useRef<boolean>(false);

  // Child app state
  const [bookmarkedFacts, setBookmarkedFacts] = useState<string[]>([]);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);

  // Media state
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [liveLocation, setLiveLocation] = useState<LiveLocationData | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [serverAccounts, setServerAccounts] = useState<AccountProfile[]>([]);
  const [serverTelemetry, setServerTelemetry] = useState<Record<string, any>>({});
  const [serverDeviceSessions, setServerDeviceSessions] = useState<DeviceSession[]>([]);
  const [serverInvitations, setServerInvitations] = useState<Invitation[]>([]);
  const [deviceSessionId, setDeviceSessionId] = useState<string>("");
  const [devicePermissions, setDevicePermissions] = useState<{
    camera: DevicePermState;
    microphone: DevicePermState;
    location: DevicePermState;
    recording: DevicePermState;
  }>({ camera: "prompt", microphone: "prompt", location: "prompt", recording: "prompt" });
  const [sensorPermissions, setSensorPermissions] = useState<{
    camera: "granted" | "denied" | "prompt";
    microphone: "granted" | "denied" | "prompt";
    geolocation: "granted" | "denied" | "prompt";
  }>({ camera: "prompt", microphone: "prompt", geolocation: "prompt" });
  const relayVideoRef = useRef<HTMLVideoElement | null>(null);
  const relayMetaRef = useRef({ participantName: "Karthik Raja", meetingId: "ak-2025" });
  const latestFrameRef = useRef<string | undefined>(undefined);
  const latestAudioLevelRef = useRef<number>(0);
  const latestLocRef = useRef<LiveLocationData | null>(null);
  const serverAccountIdRef = useRef<string | null>(null);
  const clientDeviceInfoRef = useRef<ClientDeviceInfo | null>(null);

  // Helper to update childrenList with strict deduplication (No Duplicate Datas)
  const updateChildrenAndSync = useCallback((updater: Child[] | ((prev: Child[]) => Child[])) => {
    setChildrenList((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      const seen = new Set<string>();
      const deduped: Child[] = [];
      for (const item of next) {
        if (!item?.name) continue;
        const key = item.name.trim().toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          deduped.push(item);
        }
      }
      if (typeof window !== "undefined") {
        localStorage.setItem("studycenter_children", JSON.stringify(deduped));
      }
      return deduped;
    });
  }, []);

  // Helper to persist sessions across tabs
  const updateSessionsAndSync = useCallback((updater: LiveSession[] | ((prev: LiveSession[]) => LiveSession[])) => {
    setSessions((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("studycenter_sessions", JSON.stringify(next));
        } catch { }
      }
      return next;
    });
  }, []);

  // Load persisted state from localStorage on client
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedUserStr = localStorage.getItem("studycenter_user") || localStorage.getItem("childguard_user");
      const isLegacyUser = savedUserStr && (
        savedUserStr.includes("Sarah") ||
        savedUserStr.includes("Jenkins") ||
        savedUserStr.includes("Leo") ||
        savedUserStr.includes("Marcus") ||
        savedUserStr.includes("Elena") ||
        savedUserStr.includes("Maya") ||
        savedUserStr.includes("Ethan") ||
        savedUserStr.includes("Sophia")
      );

      if (isLegacyUser) {
        localStorage.removeItem("studycenter_user");
        localStorage.removeItem("childguard_user");
        localStorage.removeItem("childguard_authenticated");
        localStorage.removeItem("studycenter_authenticated");
        localStorage.removeItem("studycenter_admin_verified");
        localStorage.removeItem("studycenter_children");
        setIsAuthenticated(false);
        setIsAdminAuthorized(false);
      } else if (savedUserStr) {
        try {
          const parsed = JSON.parse(savedUserStr);
          const savedAuth = localStorage.getItem("studycenter_authenticated") || localStorage.getItem("childguard_authenticated");
          const savedAdminVerified = localStorage.getItem("studycenter_admin_verified") === "true";
          const isAdminRole = parsed?.role === "super_admin" || parsed?.role === "admin" || parsed?.role === "operator";

          if (isAdminRole && (!savedAdminVerified || parsed?.loginId !== "82208")) {
            // Invalidate unauthorized or legacy admin sessions
            localStorage.removeItem("studycenter_user");
            localStorage.removeItem("studycenter_authenticated");
            localStorage.removeItem("studycenter_admin_verified");
            setIsAuthenticated(false);
            setIsAdminAuthorized(false);
          } else {
            setCurrentUser(parsed);
            const authed = savedAuth === "true";
            setIsAuthenticated(authed);
            setIsAdminAuthorized(authed && isAdminRole && savedAdminVerified && parsed?.loginId === "82208");
          }
        } catch { }
      } else {
        setIsAuthenticated(false);
        setIsAdminAuthorized(false);
      }

      const savedBookmarks = localStorage.getItem("studycenter_bookmarks") || localStorage.getItem("childguard_bookmarks");
      if (savedBookmarks) setBookmarkedFacts(JSON.parse(savedBookmarks));

      const savedChildren = localStorage.getItem("studycenter_children");
      if (savedChildren) {
        try {
          const parsed = JSON.parse(savedChildren);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const seen = new Set<string>();
            const deduped: Child[] = [];
            for (const item of parsed) {
              if (!item?.name) continue;
              const key = item.name.trim().toLowerCase();
              if (
                key.includes("jenkins") ||
                key.includes("leo") ||
                key.includes("maya") ||
                key.includes("ethan") ||
                key.includes("sophia")
              ) {
                continue;
              }
              if (!seen.has(key)) {
                seen.add(key);
                deduped.push(item);
              }
            }
            setChildrenList(deduped);
            if (deduped.length > 0) setSelectedChild(deduped[0]);
          }
        } catch { }
      }

      const savedSessions = localStorage.getItem("studycenter_sessions");
      if (savedSessions) {
        setSessions(JSON.parse(savedSessions));
      }

      const savedLocation = localStorage.getItem("studycenter_live_location");
      const savedIsAdmin = localStorage.getItem("studycenter_admin_verified") === "true";
      if (savedLocation && !savedIsAdmin) {
        try {
          const parsedLoc = JSON.parse(savedLocation);
          setLiveLocation(parsedLoc);
          latestLocRef.current = parsedLoc;
        } catch {}
      } else if (savedIsAdmin) {
        setLiveLocation(null);
      }

      let devId = localStorage.getItem("studycenter_device_session_id");
      if (!devId) {
        devId = `devsess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
        localStorage.setItem("studycenter_device_session_id", devId);
      }
      setDeviceSessionId(devId);

      const savedPerms = localStorage.getItem(`studycenter_dev_perms_${devId}`);
      if (savedPerms) {
        try {
          setDevicePermissions(JSON.parse(savedPerms));
        } catch {}
      }
    } catch {
      // ignore
    } finally {
      setAuthHydrated(true);
    }

    let locChannel: BroadcastChannel | null = null;
    try {
      locChannel = new BroadcastChannel("studycenter_location_relay");
      locChannel.onmessage = (event) => {
        if (event.data?.type === "LOCATION_UPDATE" && event.data.location && event.data.fromRole === "user") {
          setLiveLocation(event.data.location);
        }
      };
    } catch {}

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "studycenter_sessions" && e.newValue) {
        try {
          setSessions(JSON.parse(e.newValue));
        } catch { }
      }
      if (e.key === "studycenter_children" && e.newValue) {
        try {
          setChildrenList(JSON.parse(e.newValue));
        } catch { }
      }
      if (e.key === "studycenter_live_location" && e.newValue) {
        try {
          setLiveLocation(JSON.parse(e.newValue));
        } catch { }
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      if (locChannel) locChannel.close();
    };
  }, []);

  // Sync role switch (only within verified admin session or standard user)
  const switchRole = useCallback((role: UserRole) => {
    const isAdminTarget = role === "super_admin" || role === "admin" || role === "operator";
    if (isAdminTarget && !isAdminAuthorized) {
      return;
    }
    const userMatch: User = {
      ...currentUser,
      role,
      loginId: isAdminTarget ? "82208" : currentUser.loginId,
      name:
        role === "super_admin"
          ? "Chief Exam Controller (82208)"
          : role === "operator"
            ? "Admin Proctor (82208)"
            : currentUser.name || "Karthik Raja (TNPSC Candidate)",
    };
    setCurrentUser(userMatch);
    if (typeof window !== "undefined") {
      localStorage.setItem("studycenter_user", JSON.stringify(userMatch));
    }
  }, [currentUser, isAdminAuthorized]);

  const login = useCallback((
    emailOrId: string,
    role: UserRole = "user",
    password?: string,
    profile?: { name?: string; targetExam?: string; userId?: string; school?: string }
  ): boolean => {
    const trimmed = emailOrId.trim();
    const clean = trimmed.toLowerCase();
    const isAdminTarget = role === "super_admin" || role === "admin" || role === "operator";

    // Strict admin gate: ONLY Login ID 82208 and Password 93903 may authenticate as Admin
    if (isAdminTarget) {
      if (trimmed !== "82208" || (password || "").trim() !== "93903") {
        return false;
      }
      const adminUser: User = {
        ...MOCK_USERS[0],
        id: "usr-01",
        name: "Chief Exam Controller (82208)",
        email: "controller@studycenter.tnpsc.org",
        loginId: "82208",
        role,
        is2FAEnabled: true,
        createdAt: MOCK_USERS[0].createdAt || new Date().toISOString(),
      };
      setCurrentUser(adminUser);
      setIsAuthenticated(true);
      setIsAdminAuthorized(true);
      setLiveLocation(null);
      latestLocRef.current = null;
      if (typeof window !== "undefined") {
        localStorage.setItem("studycenter_user", JSON.stringify(adminUser));
        localStorage.setItem("studycenter_authenticated", "true");
        localStorage.setItem("studycenter_admin_verified", "true");
        localStorage.removeItem("studycenter_live_location");
        localStorage.removeItem("childguard_user");
        localStorage.removeItem("childguard_authenticated");
      }
      return true;
    }

    // Strict candidate sign-in gate: ONLY Akalya@16.in with password Akalya16
    if (clean !== "akalya@16.in" || (password || "").trim() !== "Akalya16") {
      return false;
    }

    const displayName =
      profile?.name?.trim() || "Akalya";
    const resolvedEmail = "akalya@16.in";
    const matched: User = {
      id: profile?.userId || "usr-akalya-16",
      name: displayName,
      email: resolvedEmail,
      loginId: resolvedEmail,
      role: "user" as UserRole,
      is2FAEnabled: false,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    };

    // Clear previous candidate account ref before signing in as this user
    serverAccountIdRef.current = null;
    setCurrentUser(matched);
    setIsAuthenticated(true);
    setIsAdminAuthorized(false);

    // Enroll signed-in candidate into local childrenList & server telemetry immediately
    updateChildrenAndSync((prev) => {
      const exists = prev.some(
        (c) => c.name.trim().toLowerCase() === displayName.toLowerCase() || c.id === matched.id
      );
      if (exists) {
        return prev.map((c) =>
          c.name.trim().toLowerCase() === displayName.toLowerCase() || c.id === matched.id
            ? { ...c, connectionStatus: "online", lastActive: "Just now" }
            : c
        );
      }
      const newCandidate: Child = {
        id: matched.id,
        name: displayName,
        age: 24,
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        grade: profile?.targetExam || "TNPSC Combined Civil Services",
        parentId: "usr-01",
        parentName: "Examination Control Board",
        schoolName: profile?.school || "StudyCenter Online Candidate",
        deviceId: `dev-${matched.id}`,
        deviceName: `${displayName.split(" ")[0]}'s Terminal`,
        connectionStatus: "online",
        lastActive: "Just now",
        batteryLevel: 100,
        locationStatus: "active",
        currentLocation: {
          latitude: latestLocRef.current?.latitude ?? 13.0827,
          longitude: latestLocRef.current?.longitude ?? 80.2707,
          address: latestLocRef.current?.address || "Waiting for browser location access...",
          lastUpdated: latestLocRef.current?.lastUpdated || "Just now",
        },
        consentStatus: "pending",
      };
      return [newCandidate, ...prev];
    });

    if (typeof window !== "undefined") {
      // Create/switch unique per-device+account session so multi-device/account logins stay independent
      const newDevId = `devsess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      localStorage.setItem("studycenter_device_session_id", newDevId);
      setDeviceSessionId(newDevId);
      const resetPerms = {
        camera: "prompt" as DevicePermState,
        microphone: "prompt" as DevicePermState,
        location: "prompt" as DevicePermState,
        recording: "prompt" as DevicePermState,
      };
      setDevicePermissions(resetPerms);
      localStorage.setItem(`studycenter_dev_perms_${newDevId}`, JSON.stringify(resetPerms));

      localStorage.setItem("studycenter_user", JSON.stringify(matched));
      localStorage.setItem("studycenter_authenticated", "true");
      localStorage.removeItem("studycenter_admin_verified");
      localStorage.removeItem("childguard_user");
      localStorage.removeItem("childguard_authenticated");

      const syncDevInfo = detectClientDeviceInfo();
      clientDeviceInfoRef.current = syncDevInfo;
      void detectClientDeviceInfoAsync().then((richInfo) => {
        clientDeviceInfoRef.current = richInfo;
        fetch("/api/device-sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "touch",
            deviceSessionId: newDevId,
            userId: matched.id,
            accountId: serverAccountIdRef.current || matched.id,
            userName: matched.name,
            userEmail: matched.email,
            deviceName: richInfo.deviceName,
            deviceModel: richInfo.deviceModel,
            browser: richInfo.browser,
            os: richInfo.os,
            userAgent: richInfo.userAgent,
          }),
        }).catch(() => {});
      });
      try {
        const alertCh = new BroadcastChannel("studycenter_admin_alerts");
        const nowTs = Date.now();
        const timeStr = new Date(nowTs).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
        alertCh.postMessage({
          type: "USER_LOGIN_ALERT",
          notification: {
            id: `notif-bc-${nowTs}`,
            title: `User Logged In: ${matched.name}`,
            message: `${matched.name} (${matched.email}) logged in as a user at ${timeStr}.`,
            type: "session",
            timestamp: timeStr,
            read: false,
            link: "/admin/accounts",
          },
        });
        alertCh.close();
      } catch {}
      fetch("/api/telemetry", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "signin",
          deviceSessionId: newDevId,
          deviceName: syncDevInfo.deviceName,
          deviceModel: syncDevInfo.deviceModel,
          browser: syncDevInfo.browser,
          os: syncDevInfo.os,
          userId: matched.id,
          name: matched.name,
          email: matched.email,
          gradeOrTargetExam: profile?.targetExam,
          schoolOrCenter: profile?.school,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.account?.id) serverAccountIdRef.current = d.account.id;
          const accId = d?.account?.id || matched.id;
          const latestDevInfo = clientDeviceInfoRef.current || syncDevInfo;
          return Promise.all([
            fetch("/api/device-sessions", {
              method: "POST",
              keepalive: true,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "register",
                deviceSessionId: newDevId,
                userId: matched.id,
                accountId: accId,
                userName: matched.name,
                userEmail: matched.email,
                deviceName: latestDevInfo.deviceName,
                deviceModel: latestDevInfo.deviceModel,
                browser: latestDevInfo.browser,
                os: latestDevInfo.os,
                userAgent: latestDevInfo.userAgent,
              }),
            }),
            fetch("/api/sralya", {
              method: "POST",
              keepalive: true,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "login_record",
                userId: matched.id,
                accountId: accId,
                userName: matched.name,
                userEmail: matched.email,
                deviceSessionId: newDevId,
                deviceName: latestDevInfo.deviceName,
                browser: latestDevInfo.browser,
                os: latestDevInfo.os,
              }),
            }),
          ]);
        })
        .catch(() => {});
    }
    return true;
  }, [updateChildrenAndSync]);

  const logout = useCallback(() => {
    if (currentUser && currentUser.role === "user") {
      fetch("/api/telemetry", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "signout",
          userId: currentUser.id,
          accountId: serverAccountIdRef.current,
          deviceSessionId,
          name: currentUser.name,
          email: currentUser.email,
        }),
      }).catch(() => {});
      fetch("/api/sralya", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "logout_record",
          userId: currentUser.id,
          deviceSessionId,
        }),
      }).catch(() => {});
    }
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
      setCameraActive(false);
      setMicActive(false);
    }
    setIsAuthenticated(false);
    setIsAdminAuthorized(false);
    if (typeof window !== "undefined") {
      localStorage.removeItem("studycenter_user");
      localStorage.removeItem("studycenter_authenticated");
      localStorage.removeItem("studycenter_admin_verified");
      localStorage.removeItem("childguard_user");
      localStorage.removeItem("childguard_authenticated");
    }
  }, [localStream, currentUser, deviceSessionId]);

  // Audit Logging
  const logAuditEvent = useCallback((action: string, targetChildName?: string, details?: string, status: 'success' | 'warning' | 'denied' = 'success') => {
    const newEntry: AuditLog = {
      id: generateId("aud"),
      userId: currentUser.id,
      userName: currentUser.name,
      role: currentUser.role,
      action,
      targetChildName,
      ipAddress: "172.56.21.90",
      timestamp: new Date().toISOString(),
      details: details || `Executed ${action} by ${currentUser.name}`,
      status,
    };
    setAuditLogs((prev) => [newEntry, ...prev]);
  }, [currentUser]);

  // Children mutations with strict deduplication (No Duplicate Datas)
  const addChild = useCallback((childData: Partial<Child>) => {
    if (!childData.name?.trim()) return;
    const cleanName = childData.name.trim();
    const newChild: Child = {
      id: childData.id || `ch-${generateId("c")}`,
      name: cleanName,
      age: childData.age || 9,
      avatarUrl: childData.avatarUrl || "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150&auto=format&fit=crop&q=80",
      grade: childData.grade || "4th Grade",
      parentId: currentUser.id,
      parentName: currentUser.name,
      schoolName: childData.schoolName || "Lincoln Elementary",
      deviceId: `dev-${generateId("d")}`,
      deviceName: childData.deviceName || `${cleanName.split(" ")[0]}'s Learning Tablet`,
      connectionStatus: childData.connectionStatus || "online",
      lastActive: "Just now",
      batteryLevel: childData.batteryLevel || 95,
      locationStatus: "active",
      currentLocation: childData.currentLocation || {
        latitude: 37.7749,
        longitude: -122.4194,
        address: `${childData.schoolName || "Lincoln Elementary"} Campus, Main Hall`,
        lastUpdated: "Just now",
      },
      consentStatus: "granted",
    };

    updateChildrenAndSync((prev) => {
      // Prevent duplicate datas by name or ID
      const exists = prev.some((c) => c.name.trim().toLowerCase() === cleanName.toLowerCase() || c.id === newChild.id);
      if (exists) {
        return prev.map((c) => c.name.trim().toLowerCase() === cleanName.toLowerCase() || c.id === newChild.id ? { ...c, ...newChild } : c);
      }
      return [newChild, ...prev];
    });

    logAuditEvent("CHILD_PROFILE_CREATED", newChild.name, `Created profile for ${newChild.name}`);
  }, [currentUser, logAuditEvent, updateChildrenAndSync]);

  const updateChild = useCallback((id: string, updates: Partial<Child>) => {
    updateChildrenAndSync((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  }, [updateChildrenAndSync]);

  const deleteChild = useCallback((id: string) => {
    updateChildrenAndSync((prev) => prev.filter((c) => c.id !== id));
    setDevices((prev) => prev.filter((d) => d.childId !== id));
    updateSessionsAndSync((prev) => prev.filter((s) => s.childId !== id));
    setIncidents((prev) => prev.filter((i) => i.childId !== id));
    setConsentRecords((prev) => prev.filter((c) => c.childId !== id));
    setSelectedChild((prev) => (prev?.id === id ? null : prev));
  }, [updateChildrenAndSync, updateSessionsAndSync]);

  const clearAllChildren = useCallback(() => {
    updateChildrenAndSync([]);
    updateSessionsAndSync([]);
    setSelectedChild(null);
    setDevices([]);
    setIncidents([]);
    setConsentRecords([]);
  }, [updateChildrenAndSync, updateSessionsAndSync]);

  const resetSampleChildren = useCallback(() => {
    updateChildrenAndSync(MOCK_CHILDREN);
    setSelectedChild(MOCK_CHILDREN[0]);
    setDevices(MOCK_DEVICES);
    setSessions(MOCK_LIVE_SESSIONS);
    setIncidents(MOCK_INCIDENTS);
    setConsentRecords(MOCK_CONSENT_RECORDS);
  }, [updateChildrenAndSync]);

  // Devices
  const updateDevicePermission = useCallback((deviceId: string, sensor: 'camera' | 'mic' | 'location', status: 'granted' | 'denied' | 'prompt') => {
    setDevices((prev) =>
      prev.map((d) => {
        if (d.id === deviceId) {
          if (sensor === "camera") return { ...d, cameraPermission: status };
          if (sensor === "mic") return { ...d, micPermission: status };
          if (sensor === "location") return { ...d, locationPermission: status };
        }
        return d;
      })
    );
  }, []);

  // Request browser media access (transparently prompts browser permissions)
  const requestMediaAccess = useCallback(async (): Promise<boolean> => {
    try {
      if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        setLocalStream(stream);
        const hasVideo = stream.getVideoTracks().some((t) => t.readyState === "live");
        const hasAudio = stream.getAudioTracks().some((t) => t.readyState === "live");
        setCameraActive(hasVideo);
        setMicActive(hasAudio);
        setSensorPermissions((prev) => ({
          ...prev,
          camera: hasVideo ? "granted" : prev.camera,
          microphone: hasAudio ? "granted" : prev.microphone,
        }));
        return true;
      }
      return false;
    } catch {
      setCameraActive(false);
      setMicActive(false);
      setSensorPermissions((prev) => ({
        ...prev,
        camera: "denied",
        microphone: "denied",
      }));
      return false;
    }
  }, []);

  const stopMediaAccess = useCallback(() => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
    }
    setCameraActive(false);
    setMicActive(false);
  }, [localStream]);

  // Session timer ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setSessions((prev) =>
        prev.map((sess) => {
          if (sess.status === "active") {
            const nextElapsed = sess.elapsedSeconds + 1;
            // Check if duration expired
            if (nextElapsed >= sess.maxDurationMinutes * 60) {
              return {
                ...sess,
                elapsedSeconds: nextElapsed,
                status: "expired",
                endTime: new Date().toISOString(),
                cameraStatus: "inactive",
                audioStatus: "inactive",
              };
            }
            return {
              ...sess,
              elapsedSeconds: nextElapsed,
            };
          }
          return sess;
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Live session mutations
  const createSessionRequest = useCallback((
    childId: string,
    maxDurationMinutes: number,
    reason: string,
    customCandidateName?: string
  ): LiveSession => {
    const matched = childId && childId !== "guest" ? childrenList.find((c) => c.id === childId) : undefined;
    const cleanCustomName = customCandidateName?.trim();
    const child = matched || {
      id: childId && childId !== "guest" ? childId : `cand-${Math.floor(1000 + Math.random() * 9000)}`,
      name: cleanCustomName || childrenList[0]?.name || "Invited Candidate",
      avatarUrl: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150&auto=format&fit=crop&q=80",
    };
    const newSession: LiveSession = {
      id: `sess-${Math.floor(1000 + Math.random() * 9000)}`,
      childId: child.id,
      childName: child.name,
      childAvatar: child.avatarUrl,
      parentAccountId: currentUser.id,
      parentName: currentUser.name,
      operatorName: currentUser.role === "operator" ? currentUser.name : undefined,
      requestedBy: `${currentUser.name} (${currentUser.role})`,
      cameraStatus: "inactive",
      audioStatus: "inactive",
      locationStatus: "active",
      connectionQuality: "excellent",
      status: "ready",
      startTime: new Date().toISOString(),
      maxDurationMinutes,
      elapsedSeconds: 0,
      reason,
      sessionNotes: "Initiated via safety management portal. Waiting for participant to join room with verified consent.",
    };

    updateSessionsAndSync((prev) => [newSession, ...prev]);
    fetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "session_upsert", session: newSession }),
    }).catch(() => {});
    logAuditEvent("SESSION_REQUESTED", child.name, `Requested ${maxDurationMinutes}-min check-in session (${newSession.id})`);
    return newSession;
  }, [childrenList, currentUser, logAuditEvent, updateSessionsAndSync]);

  const startSession = useCallback(async (sessionId: string) => {
    if (!isAdminAuthorized && currentUser.role === "user") {
      await requestMediaAccess();
    }
    updateSessionsAndSync((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
            ...s,
            status: "active",
            cameraStatus: "active",
            audioStatus: "active",
            startTime: new Date().toISOString(),
            elapsedSeconds: 0,
          }
          : s
      )
    );
    const sess = sessions.find((s) => s.id === sessionId);
    logAuditEvent("SESSION_STARTED", sess?.childName, `Active video/audio session started (${sessionId})`);
  }, [isAdminAuthorized, currentUser.role, requestMediaAccess, sessions, logAuditEvent, updateSessionsAndSync]);

  const joinSessionAsParticipant = useCallback(async (
    sessionId: string,
    participantName: string,
    details?: { grade?: string; school?: string; reason?: string }
  ): Promise<boolean> => {
    const cleanId = sessionId.trim().toLowerCase();
    let existingSession = sessions.find((s) => s.id.toLowerCase() === cleanId);

    if (existingSession) {
      const updatedExisting: LiveSession = {
        ...existingSession,
        childName: participantName || existingSession.childName,
        status: "active",
        cameraStatus: "active",
        audioStatus: "active",
        locationStatus: "active",
        startTime: new Date().toISOString(),
        elapsedSeconds: 0,
        sessionNotes: `Participant ${participantName} joined via meeting code ${sessionId} with verified bilateral consent.`,
      };
      updateSessionsAndSync((prev) =>
        prev.map((s) => (s.id.toLowerCase() === cleanId ? updatedExisting : s))
      );
      fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "session_upsert", session: updatedExisting }),
      }).catch(() => {});
    } else {
      const generatedId = cleanId.startsWith("sess-") ? cleanId : `sess-${cleanId}`;
      const newSess: LiveSession = {
        id: generatedId,
        childId: "ch-guest",
        childName: participantName || "TNPSC Candidate",
        childAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        parentAccountId: "usr-01",
        parentName: "Examination Control Board",
        requestedBy: `${participantName} (Exam Link)`,
        cameraStatus: "active",
        audioStatus: "active",
        locationStatus: "active",
        connectionQuality: "excellent",
        status: "active",
        startTime: new Date().toISOString(),
        maxDurationMinutes: 90,
        elapsedSeconds: 0,
        reason: details?.reason || "TNPSC Mock Examination Proctoring",
        sessionNotes: `Candidate ${participantName} joined via exam session ${sessionId}. Camera feed active.`,
      };
      updateSessionsAndSync((prev) => [newSess, ...prev]);
      fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "session_upsert", session: newSess }),
      }).catch(() => {});
    }

    if (participantName && participantName.trim()) {
      const pName = participantName.trim();
      updateChildrenAndSync((prev) => {
        const alreadyExists = prev.some(
          (c) => c.name.trim().toLowerCase() === pName.toLowerCase()
        );
        if (alreadyExists) return prev;
        const guestChild: Child = {
          id: `ch-${generateId("c")}`,
          name: pName,
          age: 24,
          avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
          grade: details?.grade || "TNPSC Combined Civil Services",
          parentId: "usr-01",
          parentName: "Examination Control Board",
          schoolName: details?.school || "Chennai Central Exam Academy",
          deviceId: `dev-${generateId("d")}`,
          deviceName: `${pName.split(" ")[0]}'s Exam Terminal`,
          connectionStatus: "online",
          lastActive: "Just now",
          batteryLevel: 98,
          locationStatus: "active",
          currentLocation: {
            latitude: 13.0827,
            longitude: 80.2707,
            address: `${details?.school || "Chennai Central Exam Academy"}, Room 101`,
            lastUpdated: "Just now",
          },
          consentStatus: "granted",
        };
        return [guestChild, ...prev];
      });
    }

    logAuditEvent("PARTICIPANT_JOINED_SESSION", participantName, `Participant joined session ${sessionId} with verified bilateral consent.`);
    return true;
  }, [sessions, logAuditEvent, updateSessionsAndSync, updateChildrenAndSync]);

  const endSession = useCallback((sessionId: string, reason: string = "Normal completion") => {
    stopMediaAccess();
    let endedSession: LiveSession | null = null;
    updateSessionsAndSync((prev) =>
      prev.map((s) => {
        if (s.id === sessionId) {
          endedSession = {
            ...s,
            status: "completed",
            cameraStatus: "inactive",
            audioStatus: "inactive",
            endTime: new Date().toISOString(),
            sessionNotes: `Session ended: ${reason}`,
          };
          return endedSession;
        }
        return s;
      })
    );
    if (endedSession) {
      fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "session_upsert", session: endedSession }),
      }).catch(() => {});
    }
    const sess = sessions.find((s) => s.id === sessionId);
    logAuditEvent("SESSION_TERMINATED", sess?.childName, `Session ${sessionId} terminated: ${reason}`);
  }, [stopMediaAccess, sessions, logAuditEvent, updateSessionsAndSync]);

  const deleteSession = useCallback((sessionId: string) => {
    updateSessionsAndSync((prev) => prev.filter((s) => s.id !== sessionId));
    fetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "session_delete", sessionId }),
    }).catch(() => {});
  }, [updateSessionsAndSync]);

  const clearAllSessions = useCallback(() => {
    updateSessionsAndSync([]);
    stopMediaAccess();
    fetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "sessions_clear" }),
    }).catch(() => {});
  }, [stopMediaAccess, updateSessionsAndSync]);

  const resetSampleSessions = useCallback(() => {
    updateSessionsAndSync(SAMPLE_LIVE_SESSIONS);
  }, [updateSessionsAndSync]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  // Incidents
  const updateIncidentStatus = useCallback((id: string, status: Incident['status'], noteText?: string) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id === id) {
          const updatedNotes = noteText
            ? [
              ...inc.notes,
              {
                id: generateId("note"),
                author: currentUser.name,
                time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                message: noteText,
              },
            ]
            : inc.notes;
          return {
            ...inc,
            status,
            notes: updatedNotes,
          };
        }
        return inc;
      })
    );
    logAuditEvent("INCIDENT_STATUS_UPDATED", undefined, `Updated incident ${id} status to ${status}`);
  }, [currentUser, logAuditEvent]);

  const addIncidentNote = useCallback((id: string, note: string) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id === id) {
          return {
            ...inc,
            notes: [
              ...inc.notes,
              {
                id: generateId("note"),
                author: currentUser.name,
                time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                message: note,
              },
            ],
          };
        }
        return inc;
      })
    );
  }, [currentUser]);

  // Consents
  const submitConsent = useCallback((consentData: Omit<ConsentRecord, 'id' | 'timestamp' | 'isRevoked'>) => {
    const newRecord: ConsentRecord = {
      ...consentData,
      id: generateId("con"),
      timestamp: new Date().toISOString(),
      isRevoked: false,
    };
    setConsentRecords((prev) => [newRecord, ...prev]);
    logAuditEvent("CONSENT_SUBMITTED", consentData.childName, `Explicit guardian & child safety consent recorded under policy ${consentData.policyVersion}`);
  }, [logAuditEvent]);

  const revokeConsent = useCallback((childId: string) => {
    stopMediaAccess();
    setConsentRecords((prev) =>
      prev.map((c) =>
        c.childId === childId
          ? {
            ...c,
            isRevoked: true,
            revocationTimestamp: new Date().toISOString(),
            cameraConsent: false,
            micConsent: false,
            locationConsent: false,
            transparentSessionConsent: false,
          }
          : c
      )
    );
    // Mark any active sessions for this child as disconnected
    setSessions((prev) =>
      prev.map((s) =>
        s.childId === childId && s.status === "active"
          ? {
            ...s,
            status: "disconnected",
            cameraStatus: "denied",
            audioStatus: "denied",
            endTime: new Date().toISOString(),
            sessionNotes: "Emergency stop: Consent revoked by guardian or child.",
          }
          : s
      )
    );
    logAuditEvent("CONSENT_REVOKED", childId, `Consent revoked for child ${childId}. All active sensor streams severed immediately.`, "warning");
  }, [stopMediaAccess, logAuditEvent]);

  // Notifications
  const triggerLoginToast = useCallback((notif: NotificationItem) => {
    if (typeof window === "undefined") return;
    if (!seenToastIdsRef.current) {
      try {
        const raw = sessionStorage.getItem("studycenter_seen_toast_notifs");
        seenToastIdsRef.current = new Set(raw ? JSON.parse(raw) : []);
      } catch {
        seenToastIdsRef.current = new Set();
      }
    }
    if (seenToastIdsRef.current.has(notif.id)) return;
    seenToastIdsRef.current.add(notif.id);
    try {
      sessionStorage.setItem(
        "studycenter_seen_toast_notifs",
        JSON.stringify(Array.from(seenToastIdsRef.current).slice(-50))
      );
    } catch {}

    setLoginToast(notif);
    if (loginToastTimerRef.current) clearTimeout(loginToastTimerRef.current);
    loginToastTimerRef.current = setTimeout(() => {
      setLoginToast((cur) => (cur?.id === notif.id ? null : cur));
    }, 12000);

    try {
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        new Notification(notif.title, { body: notif.message });
      }
    } catch {}
  }, []);

  const dismissLoginToast = useCallback(() => {
    if (loginToastTimerRef.current) {
      clearTimeout(loginToastTimerRef.current);
      loginToastTimerRef.current = null;
    }
    setLoginToast(null);
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    setLoginToast((cur) => (cur?.id === id ? null : cur));
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("studycenter_read_notif_ids");
        const ids = new Set<string>(raw ? JSON.parse(raw) : []);
        ids.add(id);
        localStorage.setItem("studycenter_read_notif_ids", JSON.stringify(Array.from(ids).slice(-100)));
      } catch {}
      fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "notifications_read", id }),
      }).catch(() => {});
    }
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      if (typeof window !== "undefined") {
        try {
          const raw = localStorage.getItem("studycenter_read_notif_ids");
          const ids = new Set<string>(raw ? JSON.parse(raw) : []);
          prev.forEach((n) => ids.add(n.id));
          localStorage.setItem("studycenter_read_notif_ids", JSON.stringify(Array.from(ids).slice(-100)));
        } catch {}
      }
      return prev.map((n) => ({ ...n, read: true }));
    });
    dismissLoginToast();
    if (typeof window !== "undefined") {
      fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "notifications_read", id: "all" }),
      }).catch(() => {});
    }
  }, [dismissLoginToast]);

  // Bookmarks
  const toggleBookmarkFact = useCallback((factId: string) => {
    setBookmarkedFacts((prev) => {
      const exists = prev.includes(factId);
      const updated = exists ? prev.filter((id) => id !== factId) : [...prev, factId];
      if (typeof window !== "undefined") {
        localStorage.setItem("childguard_bookmarks", JSON.stringify(updated));
      }
      return updated;
    });
  }, []);

  // Quizzes
  const recordQuizResult = useCallback((result: QuizResult) => {
    setQuizResults((prev) => [result, ...prev]);
  }, []);

  // Current active session
  const activeSession = sessions.find((s) => s.status === "active") || null;

  const publishLiveLocation = useCallback(async (
    latitude: number,
    longitude: number,
    accuracy: number = 10,
    source: "gps" | "ip" = "gps",
    participantName?: string,
    preResolvedAddress?: { address: string; shortAddress: string }
  ): Promise<LiveLocationData> => {
    let address = preResolvedAddress?.address || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
    let shortAddress = preResolvedAddress?.shortAddress || address;

    if (!preResolvedAddress) {
      try {
        const res = await fetch(`/api/geocode?lat=${encodeURIComponent(latitude)}&lng=${encodeURIComponent(longitude)}`);
        if (res.ok) {
          const geo = await res.json();
          if (geo.address) address = geo.address;
          if (geo.shortAddress) shortAddress = geo.shortAddress;
        }
      } catch {
        // Keep coordinate string fallback
      }
    }

    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const data: LiveLocationData = {
      latitude,
      longitude,
      accuracy: Math.round(accuracy),
      address,
      shortAddress,
      lastUpdated: nowLabel,
      timestamp: Date.now(),
      source,
      participantName: participantName || relayMetaRef.current.participantName,
    };

    setLiveLocation(data);
    latestLocRef.current = data;
    setLocationError(null);
    if (source === "gps") {
      setSensorPermissions((prev) => ({ ...prev, geolocation: "granted" }));
    }

    if (typeof window !== "undefined" && !isAdminAuthorized) {
      const devMeta = clientDeviceInfoRef.current || detectClientDeviceInfo();
      try {
        localStorage.setItem("studycenter_live_location", JSON.stringify(data));
      } catch {}
      try {
        const ch = new BroadcastChannel("studycenter_location_relay");
        ch.postMessage({ type: "LOCATION_UPDATE", location: data, fromRole: "user", userId: currentUser.id });
        ch.close();
      } catch {}
      // Persist live location to server telemetry for cross-browser Admin view
      fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "heartbeat",
          deviceSessionId: deviceSessionId || undefined,
          deviceName: devMeta.deviceName,
          deviceModel: devMeta.deviceModel,
          browser: devMeta.browser,
          os: devMeta.os,
          userId: currentUser.role === "user" ? currentUser.id : undefined,
          accountId: serverAccountIdRef.current || undefined,
          name: participantName || (currentUser.role === "user" ? currentUser.name : undefined),
          email: currentUser.role === "user" ? currentUser.email : undefined,
          locationStatus: source === "gps" || devicePermissions.location === "granted" ? "granted" : "pending",
          location: data,
        }),
      }).catch(() => {});
    }

    if (!isAdminAuthorized) {
      updateChildrenAndSync((prev) =>
        prev.map((c) => ({
          ...c,
          locationStatus: "active",
          currentLocation: {
            latitude,
            longitude,
            address,
            lastUpdated: nowLabel,
            accuracy: Math.round(accuracy),
            source,
          },
        }))
      );
    }

    return data;
  }, [updateChildrenAndSync, isAdminAuthorized, currentUser, deviceSessionId, devicePermissions.location]);

  const requestLocationAccess = useCallback(async (participantName?: string): Promise<LiveLocationData | null> => {
    if (typeof window === "undefined" || isAdminAuthorized) return null;

    if (navigator.geolocation) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
          });
        });
        return await publishLiveLocation(
          pos.coords.latitude,
          pos.coords.longitude,
          pos.coords.accuracy || 15,
          "gps",
          participantName
        );
      } catch (err: any) {
        const code = err?.code;
        if (code === 1) {
          setLocationError("Browser location permission was denied. Showing approximate network location until you allow location access.");
        } else {
          setLocationError("Precise GPS signal unavailable on this device. Showing approximate network location.");
        }
      }
    }

    // Fallback: IP-based approximate geolocation
    try {
      const res = await fetch("/api/geocode?ip=true");
      if (res.ok) {
        const ipGeo = await res.json();
        if (typeof ipGeo.latitude === "number" && typeof ipGeo.longitude === "number") {
          return await publishLiveLocation(
            ipGeo.latitude,
            ipGeo.longitude,
            1500,
            "ip",
            participantName,
            { address: ipGeo.address, shortAddress: ipGeo.shortAddress }
          );
        }
      }
    } catch {}

    return null;
  }, [publishLiveLocation, isAdminAuthorized]);

  // Continuous live GPS watch ONLY on the candidate's device while authorized
  useEffect(() => {
    if (
      !activeSession ||
      isAdminAuthorized ||
      currentUser.role !== "user" ||
      devicePermissions.location !== "granted" ||
      typeof window === "undefined" ||
      !navigator.geolocation
    ) {
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        void publishLiveLocation(
          pos.coords.latitude,
          pos.coords.longitude,
          pos.coords.accuracy || 15,
          "gps",
          activeSession.childName
        );
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 12000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [activeSession, isAdminAuthorized, currentUser.role, devicePermissions.location, publishLiveLocation]);

  // Auto-resume user's hardware mobile model sync & live GPS location if location consent was previously granted
  const locationResumeAttemptedRef = useRef(false);
  useEffect(() => {
    if (!authHydrated || !isAuthenticated || isAdminAuthorized || typeof window === "undefined") return;
    if (currentUser.role !== "user") return;

    void detectClientDeviceInfoAsync().then((richInfo) => {
      clientDeviceInfoRef.current = richInfo;
      if (deviceSessionId) {
        fetch("/api/device-sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "touch",
            deviceSessionId,
            userId: currentUser.id,
            accountId: serverAccountIdRef.current || currentUser.id,
            userName: currentUser.name,
            userEmail: currentUser.email,
            deviceName: richInfo.deviceName,
            deviceModel: richInfo.deviceModel,
            browser: richInfo.browser,
            os: richInfo.os,
            userAgent: richInfo.userAgent,
          }),
        }).catch(() => {});
      }
    });

    if (devicePermissions.location === "granted") {
      if (!locationResumeAttemptedRef.current) {
        locationResumeAttemptedRef.current = true;
        void requestLocationAccess(currentUser.name);
      }
    } else {
      locationResumeAttemptedRef.current = false;
    }
  }, [authHydrated, isAuthenticated, isAdminAuthorized, currentUser.id, currentUser.name, currentUser.role, currentUser.email, deviceSessionId, devicePermissions.location, requestLocationAccess]);

  useEffect(() => {
    relayMetaRef.current = {
      participantName: activeSession?.childName || currentUser.name || "Karthik Raja",
      meetingId: activeSession?.id || "ak-2025",
    };
  }, [activeSession?.childName, activeSession?.id, currentUser.name]);

  // Auto-resume hardware camera/mic only if this candidate already explicitly granted sensor consent earlier
  const cameraResumeAttemptedRef = useRef(false);
  useEffect(() => {
    if (!authHydrated || !isAuthenticated || isAdminAuthorized || typeof window === "undefined") return;
    if (currentUser.role !== "user") return;
    const wantCam = devicePermissions.camera === "granted";
    const wantMic = devicePermissions.microphone === "granted";
    if (!wantCam && !wantMic) {
      cameraResumeAttemptedRef.current = false;
      return;
    }
    if (localStream || cameraResumeAttemptedRef.current) return;
    cameraResumeAttemptedRef.current = true;

    navigator.mediaDevices
      ?.getUserMedia({
        video: wantCam ? { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 24, max: 30 } } : false,
        audio: wantMic,
      })
      .then((stream) => {
        setLocalStream(stream);
        setCameraActive(stream.getVideoTracks().some((t) => t.readyState === "live"));
        setMicActive(stream.getAudioTracks().some((t) => t.readyState === "live"));
      })
      .catch(() => {});
  }, [authHydrated, isAuthenticated, isAdminAuthorized, currentUser.role, devicePermissions.camera, devicePermissions.microphone, localStream]);

  // Persistent cross-tab + cross-device live camera & microphone (WebRTC P2P + zero-buffer relay)
  useEffect(() => {
    if (!localStream || typeof window === "undefined") return;

    const hasVideo = localStream.getVideoTracks().some((t) => t.readyState === "live");
    const hasAudio = localStream.getAudioTracks().some((t) => t.readyState === "live");
    setCameraActive(hasVideo);
    setMicActive(hasAudio);

    const isCameraConsentActive =
      !isAdminAuthorized &&
      (devicePermissions.camera === "granted" ||
        (hasVideo &&
          sensorPermissions.camera === "granted" &&
          devicePermissions.camera !== "revoked" &&
          devicePermissions.camera !== "denied"));

    const isMicConsentActive =
      !isAdminAuthorized &&
      hasAudio &&
      (devicePermissions.microphone === "granted" ||
        (sensorPermissions.microphone === "granted" &&
          devicePermissions.microphone !== "revoked" &&
          devicePermissions.microphone !== "denied"));

    let cancelled = false;
    let channel: BroadcastChannel | null = null;
    let audioChannel: BroadcastChannel | null = null;
    let captureIntervalId: ReturnType<typeof setInterval> | null = null;
    let pushTimeoutId: ReturnType<typeof setTimeout> | null = null;
    let audioPushTimeoutId: ReturnType<typeof setTimeout> | null = null;
    let signalTimeoutId: ReturnType<typeof setTimeout> | null = null;
    let audioCtx: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let audioData: Uint8Array<ArrayBuffer> | null = null;
    let scriptNode: ScriptProcessorNode | null = null;
    let silentGain: GainNode | null = null;
    let micSource: MediaStreamAudioSourceNode | null = null;
    let pc: RTCPeerConnection | null = null;
    let pendingRemoteIce: RTCIceCandidateInit[] = [];
    let lastSignalSeq = 0;
    const pendingAudioPackets: { pcmBase64: string; audioLevel: number; sampleRate: number }[] = [];

    const video = relayVideoRef.current;
    if (video) {
      if (video.srcObject !== localStream) {
        video.srcObject = localStream;
      }
      video.play().catch(() => {});
    }

    try {
      channel = new BroadcastChannel("studycenter_camera_relay");
    } catch {}
    try {
      audioChannel = new BroadcastChannel("studycenter_audio_relay");
    } catch {}

    // Live 16kHz Int16 PCM capture for gapless fallback audio relay + exact RMS metering
    const TARGET_SR = 16000;
    const PACKET_SAMPLES = 5120; // ~320ms per packet
    let pcmAccum: number[] = [];

    const encodeInt16ToBase64 = (samples: number[]): string => {
      const len = samples.length;
      const bytes = new Uint8Array(len * 2);
      const view = new DataView(bytes.buffer);
      for (let i = 0; i < len; i++) {
        const clamped = Math.max(-1, Math.min(1, samples[i]));
        view.setInt16(i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      }
      let bin = "";
      for (let i = 0; i < bytes.length; i += 4096) {
        bin += String.fromCharCode(...Array.from(bytes.subarray(i, i + 4096)));
      }
      return btoa(bin);
    };

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx && hasAudio) {
        audioCtx = new AudioCtx();
        if (audioCtx.state === "suspended") {
          audioCtx.resume().catch(() => {});
        }
        const resumeOnGesture = () => {
          if (audioCtx && audioCtx.state === "suspended") {
            audioCtx.resume().catch(() => {});
          }
        };
        window.addEventListener("pointerdown", resumeOnGesture, { once: true });
        window.addEventListener("keydown", resumeOnGesture, { once: true });
        micSource = audioCtx.createMediaStreamSource(localStream);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        micSource.connect(analyser);
        audioData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

        if (isMicConsentActive && typeof audioCtx.createScriptProcessor === "function") {
          scriptNode = audioCtx.createScriptProcessor(4096, 1, 1);
          silentGain = audioCtx.createGain();
          silentGain.gain.value = 0; // Zero candidate speaker loopback
          const srcRate = audioCtx.sampleRate || 48000;
          const step = Math.max(1, srcRate / TARGET_SR);

          scriptNode.onaudioprocess = (ev) => {
            if (cancelled || !isMicConsentActive) return;
            const input = ev.inputBuffer.getChannelData(0);
            if (!input || input.length === 0) return;

            let sumSq = 0;
            for (let idx = 0; idx < input.length; idx++) {
              sumSq += input[idx] * input[idx];
            }
            const rms = Math.sqrt(sumSq / input.length);
            const lvl = Math.min(100, Math.round(rms * 320));
            latestAudioLevelRef.current = lvl;

            for (let pos = 0; pos < input.length; pos += step) {
              pcmAccum.push(input[Math.floor(pos)]);
            }

            if (pcmAccum.length >= PACKET_SAMPLES) {
              const chunk = pcmAccum.splice(0, PACKET_SAMPLES);
              const pcmBase64 = encodeInt16ToBase64(chunk);
              if (audioChannel) {
                audioChannel.postMessage({
                  type: "AUDIO_CHUNK",
                  pcmBase64,
                  sampleRate: TARGET_SR,
                  audioLevel: lvl,
                  accountId: serverAccountIdRef.current || currentUser.id,
                  participantName: relayMetaRef.current.participantName,
                  meetingId: relayMetaRef.current.meetingId,
                  timestamp: Date.now(),
                });
              }
              pendingAudioPackets.push({ pcmBase64, audioLevel: lvl, sampleRate: TARGET_SR });
              if (pendingAudioPackets.length > 4) {
                pendingAudioPackets.splice(0, pendingAudioPackets.length - 4);
              }
            }
          };

          micSource.connect(scriptNode);
          scriptNode.connect(silentGain);
          silentGain.connect(audioCtx.destination);
        }
      }
    } catch {}

    const canvas = document.createElement("canvas");
    canvas.width = 384;
    canvas.height = 216;
    const ctx = canvas.getContext("2d");

    const captureFrame = (quality: number): string | undefined => {
      if (!isCameraConsentActive || !hasVideo || !video || !ctx) return undefined;
      if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) return undefined;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const frame = canvas.toDataURL("image/jpeg", quality);
      latestFrameRef.current = frame;
      return frame;
    };

    const broadcastCurrentFrame = () => {
      const frameData = captureFrame(0.52);
      if (frameData && channel) {
        channel.postMessage({
          type: "CAMERA_FRAME",
          frame: frameData,
          accountId: serverAccountIdRef.current || currentUser.id,
          participantName: relayMetaRef.current.participantName,
          meetingId: relayMetaRef.current.meetingId,
          timestamp: Date.now(),
        });
      }

      if (analyser && audioData) {
        analyser.getByteFrequencyData(audioData);
        let sum = 0;
        for (let i = 0; i < audioData.length; i++) sum += audioData[i];
        const avg = sum / audioData.length;
        latestAudioLevelRef.current = Math.min(100, Math.round((avg / 128) * 100));
      } else if (hasAudio) {
        latestAudioLevelRef.current = 18;
      }
    };

    const handleVideoReady = () => {
      broadcastCurrentFrame();
    };
    video?.addEventListener("loadeddata", handleVideoReady);
    video?.addEventListener("playing", handleVideoReady);

    captureIntervalId = setInterval(broadcastCurrentFrame, 120);

    const streamRoomId = currentUser.id || "usr-akalya-16";

    // Sequential non-overlapping HTTP frame relay (zero request pileup or buffering)
    const pushLoop = async () => {
      while (!cancelled) {
        if (isCameraConsentActive && hasVideo) {
          const frame = latestFrameRef.current || captureFrame(0.46);
          if (frame) {
            const ac = new AbortController();
            const abortTimer = setTimeout(() => ac.abort(), 4500);
            try {
              await fetch("/api/camera-stream", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  accountId: serverAccountIdRef.current || currentUser.id,
                  userId: currentUser.id,
                  sessionId: activeSession?.id || relayMetaRef.current.meetingId,
                  name: relayMetaRef.current.participantName || currentUser.name,
                  email: currentUser.role === "user" ? currentUser.email : undefined,
                  frame,
                  cameraActive: true,
                  audioLevel: devicePermissions.microphone === "granted" ? latestAudioLevelRef.current : 0,
                }),
                signal: ac.signal,
              });
            } catch {
              // Ignore transient errors and continue non-blocking loop
            } finally {
              clearTimeout(abortTimer);
            }
          }
        }
        if (cancelled) break;
        await new Promise<void>((resolve) => {
          pushTimeoutId = setTimeout(resolve, 140);
        });
      }
    };
    if (isCameraConsentActive && hasVideo) {
      void pushLoop();
    }

    // Sequential non-overlapping HTTP audio chunk relay
    const audioPushLoop = async () => {
      while (!cancelled && isMicConsentActive) {
        const pkt = pendingAudioPackets.shift();
        if (pkt) {
          const ac = new AbortController();
          const abortTimer = setTimeout(() => ac.abort(), 4500);
          try {
            await fetch("/api/audio-stream", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                accountId: serverAccountIdRef.current || currentUser.id,
                userId: currentUser.id,
                sessionId: activeSession?.id || relayMetaRef.current.meetingId,
                name: relayMetaRef.current.participantName || currentUser.name,
                pcmBase64: pkt.pcmBase64,
                sampleRate: pkt.sampleRate,
                audioLevel: pkt.audioLevel,
                micActive: true,
              }),
              signal: ac.signal,
            });
          } catch {
          } finally {
            clearTimeout(abortTimer);
          }
          if (!cancelled && pendingAudioPackets.length > 0) continue;
        }
        if (cancelled) break;
        await new Promise<void>((resolve) => {
          audioPushTimeoutId = setTimeout(resolve, 100);
        });
      }
    };
    if (isMicConsentActive) {
      void audioPushLoop();
    }

    // Direct WebRTC P2P Broadcaster (30 FPS video + 48 kbps Opus audio directly to Admin viewer)
    const closePeer = () => {
      if (pc) {
        try {
          pc.ontrack = null;
          pc.onicecandidate = null;
          pc.close();
        } catch {}
        pc = null;
      }
      pendingRemoteIce = [];
    };

    const postSignal = async (type: string, payload: any) => {
      try {
        await fetch("/api/webrtc/signal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            roomId: streamRoomId,
            signal: { type, sender: "candidate", payload },
          }),
        });
      } catch {}
    };

    const startPeerOffer = async () => {
      if (cancelled || (!isCameraConsentActive && !isMicConsentActive) || typeof RTCPeerConnection === "undefined") return;
      closePeer();
      try {
        pc = new RTCPeerConnection({
          iceServers: [
            { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
          ],
        });
        localStream.getTracks().forEach((track) => {
          if (track.readyState !== "live" || !pc) return;
          if (track.kind === "video" && isCameraConsentActive) {
            pc.addTrack(track, localStream);
          } else if (track.kind === "audio" && isMicConsentActive) {
            pc.addTrack(track, localStream);
          }
        });
        pc.onicecandidate = (ev) => {
          if (ev.candidate && !cancelled) {
            void postSignal("ice", ev.candidate.toJSON());
          }
        };
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await postSignal("offer", pc.localDescription);
      } catch {
        closePeer();
      }
    };

    const signalLoop = async () => {
      while (!cancelled && (isCameraConsentActive || isMicConsentActive) && typeof RTCPeerConnection !== "undefined") {
        const ac = new AbortController();
        const t = setTimeout(() => ac.abort(), 4500);
        try {
          const res = await fetch(
            `/api/webrtc/signal?roomId=${encodeURIComponent(streamRoomId)}&excludeSender=candidate&sinceSeq=${lastSignalSeq}`,
            { cache: "no-store", signal: ac.signal }
          );
          if (res.ok && !cancelled) {
            const data = await res.json();
            const signals = Array.isArray(data?.signals) ? data.signals : [];
            for (const sig of signals) {
              if (sig.seq && sig.seq > lastSignalSeq) lastSignalSeq = sig.seq;
              if (sig.type === "viewer-ready") {
                await startPeerOffer();
              } else if (sig.type === "answer" && pc && sig.payload) {
                if (pc.signalingState === "have-local-offer") {
                  await pc.setRemoteDescription(new RTCSessionDescription(sig.payload));
                  for (const ice of pendingRemoteIce) {
                    await pc.addIceCandidate(new RTCIceCandidate(ice)).catch(() => {});
                  }
                  pendingRemoteIce = [];
                }
              } else if (sig.type === "ice" && sig.payload) {
                if (pc && pc.remoteDescription) {
                  await pc.addIceCandidate(new RTCIceCandidate(sig.payload)).catch(() => {});
                } else {
                  pendingRemoteIce.push(sig.payload);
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
          signalTimeoutId = setTimeout(resolve, pc?.connectionState === "connected" ? 2000 : 450);
        });
      }
    };

    if ((isCameraConsentActive && hasVideo) || isMicConsentActive) {
      void signalLoop();
    }

    const handleBeforeUnload = () => {
      localStream.getTracks().forEach((track) => track.stop());
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      cancelled = true;
      window.removeEventListener("beforeunload", handleBeforeUnload);
      video?.removeEventListener("loadeddata", handleVideoReady);
      video?.removeEventListener("playing", handleVideoReady);
      if (captureIntervalId) clearInterval(captureIntervalId);
      if (pushTimeoutId) clearTimeout(pushTimeoutId);
      if (audioPushTimeoutId) clearTimeout(audioPushTimeoutId);
      if (signalTimeoutId) clearTimeout(signalTimeoutId);
      closePeer();
      if (channel) channel.close();
      if (audioChannel) audioChannel.close();
      try {
        if (scriptNode) scriptNode.disconnect();
        if (silentGain) silentGain.disconnect();
        if (micSource) micSource.disconnect();
      } catch {}
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
      latestFrameRef.current = undefined;
      latestAudioLevelRef.current = 0;
      if (isCameraConsentActive) {
        const key = serverAccountIdRef.current || currentUser.id;
        fetch(`/api/camera-stream?accountId=${encodeURIComponent(key)}`, { method: "DELETE" }).catch(() => {});
      }
      if (isMicConsentActive) {
        const key = serverAccountIdRef.current || currentUser.id;
        fetch(`/api/audio-stream?accountId=${encodeURIComponent(key)}`, { method: "DELETE" }).catch(() => {});
      }
    };
  }, [localStream, isAdminAuthorized, currentUser, activeSession?.id, devicePermissions, sensorPermissions.camera, sensorPermissions.microphone]);

  // Explicit per-sensor permission grant & revocation (native browser prompt, zero silent activation)
  const updateDevPermLocal = useCallback((sensor: "camera" | "microphone" | "location" | "recording", status: DevicePermState) => {
    setDevicePermissions((prev) => {
      const next = { ...prev, [sensor]: status };
      if (typeof window !== "undefined" && deviceSessionId) {
        try {
          localStorage.setItem(`studycenter_dev_perms_${deviceSessionId}`, JSON.stringify(next));
        } catch {}
      }
      return next;
    });
  }, [deviceSessionId]);

  const grantSensorPermission = useCallback(async (sensor: "camera" | "microphone" | "location" | "recording"): Promise<boolean> => {
    if (typeof window === "undefined") return false;
    const prevStatus = devicePermissions[sensor];
    let granted = false;

    if (sensor === "camera") {
      try {
        const camStream = await navigator.mediaDevices.getUserMedia({ video: true });
        setLocalStream((existing) => {
          if (existing) {
            existing.getVideoTracks().forEach((t) => t.stop());
            const combined = new MediaStream([...camStream.getVideoTracks(), ...existing.getAudioTracks()]);
            return combined;
          }
          return camStream;
        });
        setCameraActive(true);
        granted = true;
      } catch {
        updateDevPermLocal("camera", "denied");
      }
    } else if (sensor === "microphone") {
      try {
        const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setLocalStream((existing) => {
          if (existing) {
            existing.getAudioTracks().forEach((t) => t.stop());
            const combined = new MediaStream([...existing.getVideoTracks(), ...micStream.getAudioTracks()]);
            return combined;
          }
          return micStream;
        });
        setMicActive(true);
        granted = true;
      } catch {
        updateDevPermLocal("microphone", "denied");
      }
    } else if (sensor === "location") {
      const loc = await requestLocationAccess(currentUser.name);
      granted = Boolean(loc && loc.source === "gps");
      if (!granted) {
        updateDevPermLocal("location", "denied");
      }
    } else if (sensor === "recording") {
      granted = true;
    }

    const nextStatus: DevicePermState = granted ? "granted" : "denied";
    if (granted) {
      updateDevPermLocal(sensor, "granted");
    }

    if (deviceSessionId) {
      fetch("/api/device-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_permission",
          deviceSessionId,
          permissionType: sensor,
          status: nextStatus,
          previousStatus: prevStatus,
          userId: currentUser.id,
          accountId: serverAccountIdRef.current || currentUser.id,
          accountName: currentUser.name,
          email: currentUser.email,
          actorRole: currentUser.role,
          actorName: currentUser.name,
        }),
      }).catch(() => {});
    }

    return granted;
  }, [devicePermissions, deviceSessionId, currentUser, requestLocationAccess, updateDevPermLocal]);

  const revokeSensorPermission = useCallback(async (sensor: "camera" | "microphone" | "location" | "recording"): Promise<void> => {
    const prevStatus = devicePermissions[sensor];
    updateDevPermLocal(sensor, "revoked");

    if (sensor === "camera") {
      setLocalStream((existing) => {
        if (!existing) return null;
        existing.getVideoTracks().forEach((t) => t.stop());
        const remainingAudio = existing.getAudioTracks();
        return remainingAudio.length > 0 ? new MediaStream(remainingAudio) : null;
      });
      setCameraActive(false);
    } else if (sensor === "microphone") {
      setLocalStream((existing) => {
        if (!existing) return null;
        existing.getAudioTracks().forEach((t) => t.stop());
        const remainingVideo = existing.getVideoTracks();
        return remainingVideo.length > 0 ? new MediaStream(remainingVideo) : null;
      });
      setMicActive(false);
    } else if (sensor === "location") {
      setLiveLocation(null);
      latestLocRef.current = null;
      if (typeof window !== "undefined") {
        localStorage.removeItem("studycenter_live_location");
      }
    }

    if (deviceSessionId) {
      await fetch("/api/device-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_permission",
          deviceSessionId,
          permissionType: sensor,
          status: "revoked",
          previousStatus: prevStatus,
          userId: currentUser.id,
          accountId: serverAccountIdRef.current || currentUser.id,
          accountName: currentUser.name,
          email: currentUser.email,
          actorRole: currentUser.role,
          actorName: currentUser.name,
        }),
      }).catch(() => {});

      await fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "heartbeat",
          deviceSessionId,
          userId: currentUser.id,
          accountId: serverAccountIdRef.current || undefined,
          name: currentUser.name,
          email: currentUser.email,
          cameraActive: sensor === "camera" ? false : cameraActive,
          micActive: sensor === "microphone" ? false : micActive,
          cameraStatus: sensor === "camera" ? "revoked" : undefined,
          micStatus: sensor === "microphone" ? "revoked" : undefined,
          locationStatus: sensor === "location" ? "revoked" : undefined,
          recordingConsent: sensor === "recording" ? "revoked" : undefined,
        }),
      }).catch(() => {});
    }
  }, [devicePermissions, deviceSessionId, currentUser, cameraActive, micActive, updateDevPermLocal]);

  const revokeRemoteDeviceSession = useCallback(async (targetDeviceSessionId: string): Promise<void> => {
    await fetch("/api/device-sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "revoke",
        deviceSessionId: targetDeviceSessionId,
        actorRole: currentUser.role,
        actorName: currentUser.name,
      }),
    }).catch(() => {});

    if (targetDeviceSessionId === deviceSessionId) {
      stopMediaAccess();
      setLiveLocation(null);
      latestLocRef.current = null;
      setDevicePermissions({ camera: "revoked", microphone: "revoked", location: "revoked", recording: "revoked" });
    }
  }, [currentUser, deviceSessionId, stopMediaAccess]);

  // Candidate heartbeat: syncs explicitly authorized sensors & checks for remote device revocation
  useEffect(() => {
    if (!authHydrated || !isAuthenticated || isAdminAuthorized || typeof window === "undefined") return;
    if (currentUser.role !== "user") return;

    let cancelled = false;
    const toStatus = (d: DevicePermState): "granted" | "denied" | "revoked" | "not_requested" =>
      d === "granted" ? "granted" : d === "denied" ? "denied" : d === "revoked" ? "revoked" : "not_requested";

    const syncCandidateTelemetry = async () => {
      if (cancelled) return;
      setSensorPermissions({
        camera: devicePermissions.camera === "revoked" ? "denied" : devicePermissions.camera,
        microphone: devicePermissions.microphone === "revoked" ? "denied" : devicePermissions.microphone,
        geolocation: devicePermissions.location === "revoked" ? "denied" : devicePermissions.location,
      });

      const devMeta = clientDeviceInfoRef.current || detectClientDeviceInfo();
      const res = await fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "heartbeat",
          deviceSessionId: deviceSessionId || undefined,
          deviceName: devMeta.deviceName,
          deviceModel: devMeta.deviceModel,
          browser: devMeta.browser,
          os: devMeta.os,
          userId: currentUser.id,
          accountId: serverAccountIdRef.current || undefined,
          name: currentUser.name,
          email: currentUser.email,
          cameraActive: cameraActive && devicePermissions.camera === "granted",
          micActive: micActive && devicePermissions.microphone === "granted",
          audioLevel: devicePermissions.microphone === "granted" ? latestAudioLevelRef.current : 0,
          cameraStatus: toStatus(devicePermissions.camera),
          micStatus: toStatus(devicePermissions.microphone),
          locationStatus: toStatus(devicePermissions.location),
          recordingConsent: toStatus(devicePermissions.recording),
          location: devicePermissions.location === "granted" ? (latestLocRef.current || undefined) : undefined,
        }),
      }).catch(() => null);

      if (res && res.status === 403) {
        stopMediaAccess();
        setLiveLocation(null);
        latestLocRef.current = null;
        setDevicePermissions({ camera: "revoked", microphone: "revoked", location: "revoked", recording: "revoked" });
        return;
      }

      if (res && res.ok) {
        const d = await res.json().catch(() => null);
        if (d?.accountId) serverAccountIdRef.current = d.accountId;
      }
    };

    void syncCandidateTelemetry();
    const timer = setInterval(() => {
      void syncCandidateTelemetry();
    }, 3000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [authHydrated, isAuthenticated, isAdminAuthorized, currentUser, cameraActive, micActive, deviceSessionId, devicePermissions, stopMediaAccess]);

  // Admin live server telemetry synchronization across tabs, browsers, and devices (lightweight metadata poll)
  const adminSyncSnapshotRef = useRef<string>("");
  const pollAdminTelemetryNowRef = useRef<(() => Promise<void>) | null>(null);

  const refreshAdminTelemetry = useCallback(async () => {
    adminSyncSnapshotRef.current = "";
    if (pollAdminTelemetryNowRef.current) {
      await pollAdminTelemetryNowRef.current();
    }
  }, []);

  useEffect(() => {
    if (!authHydrated || !isAdminAuthorized || typeof window === "undefined") return;

    let cancelled = false;
    let pollInFlight = false;
    const pollTelemetry = async () => {
      if (pollInFlight || cancelled) return;
      pollInFlight = true;
      try {
        const res = await fetch("/api/telemetry?includeFrames=0", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        const accounts: AccountProfile[] = data.accounts || [];
        const telemetry: Record<string, any> = data.liveTelemetry || {};
        const srvSessions: LiveSession[] = data.sessions || [];
        const srvDeviceSessions: DeviceSession[] = data.deviceSessions || [];

        setServerAccounts(accounts);
        setServerTelemetry(telemetry);
        setServerDeviceSessions(srvDeviceSessions);
        setServerInvitations(data.invitations || []);

        // Sync Admin user login notifications from server + detect online/login transitions cleanly
        const srvNotifs: NotificationItem[] = Array.isArray(data.notifications) ? data.notifications : [];
        let readIds = new Set<string>();
        try {
          const rawRead = localStorage.getItem("studycenter_read_notif_ids");
          if (rawRead) readIds = new Set(JSON.parse(rawRead));
        } catch {}

        const synthesizedLogins: NotificationItem[] = [];
        for (const acc of accounts) {
          const prevMeta = prevAccStatusRef.current[acc.id];
          const isOnline = acc.connectionStatus === "online";
          const transitionedOnline =
            adminPollInitializedRef.current &&
            isOnline &&
            (!prevMeta || prevMeta.status !== "online" || (acc.lastLogin && acc.lastLogin !== prevMeta.lastLogin));

          if (transitionedOnline) {
            const alreadyInServer = srvNotifs.some(
              (sn) =>
                !sn.read &&
                !readIds.has(sn.id) &&
                sn.message.toLowerCase().includes((acc.email || acc.name).toLowerCase())
            );
            if (!alreadyInServer) {
              const nowTs = Date.now();
              const tLabel = new Date(nowTs).toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              });
              synthesizedLogins.push({
                id: `notif-transition-${acc.id}-${acc.lastLogin || nowTs}`,
                title: `User Logged In: ${acc.name}`,
                message: `${acc.name} (${acc.email}) logged in as a user at ${tLabel}.`,
                type: "session",
                timestamp: tLabel,
                read: false,
                link: `/admin/accounts/${acc.id}`,
              });
            }
          }
          prevAccStatusRef.current[acc.id] = {
            status: acc.connectionStatus,
            lastLogin: acc.lastLogin || "",
          };
        }
        adminPollInitializedRef.current = true;

        setNotifications((prevLocal) => {
          const map = new Map<string, NotificationItem>();
          for (const n of [...srvNotifs, ...synthesizedLogins, ...prevLocal]) {
            if (!n?.id) continue;
            const prevItem = map.get(n.id);
            const resolvedRead = Boolean(n.read || readIds.has(n.id) || prevItem?.read);
            map.set(n.id, { ...n, read: resolvedRead });
          }
          const mergedList = Array.from(map.values()).slice(0, 40);
          const newestUnread = mergedList.find((n) => !n.read);
          if (newestUnread) {
            triggerLoginToast(newestUnread);
          }
          return mergedList;
        });

        const snapshotKey = JSON.stringify({
          acc: accounts.map((a) => [
            a.id,
            a.connectionStatus,
            a.cameraStatus,
            a.micStatus,
            a.locationStatus,
            a.recordingConsent,
            a.lastActive,
            a.currentLocation?.lastUpdated,
            telemetry[a.id]?.location?.timestamp,
            telemetry[a.id]?.deviceName,
            telemetry[a.id]?.deviceModel,
          ]),
          ds: srvDeviceSessions.slice(0, 12).map((d) => [
            d.id,
            d.status,
            d.deviceName,
            d.deviceModel,
            d.cameraPermission,
            d.micPermission,
            d.locationPermission,
            d.recordingConsent,
            d.ipAddress,
            d.lastActive,
          ]),
          sess: srvSessions.map((s) => [s.id, s.status, s.isRecording]),
        });
        const metadataChanged = snapshotKey !== adminSyncSnapshotRef.current;
        if (metadataChanged) {
          adminSyncSnapshotRef.current = snapshotKey;

          // Sync enrolled accounts into childrenList so Sidebar & all Admin modules see signed-in users & real device names
          const mappedChildren: Child[] = accounts.map((acc) => {
            const live = telemetry[acc.id];
            const loc = live?.location || acc.currentLocation;
            const accDs = srvDeviceSessions
              .filter((ds) => ds.accountId === acc.id || ds.userId === acc.userId || (ds.userEmail && ds.userEmail.toLowerCase() === acc.email.toLowerCase()))
              .sort((a, b) => (b.lastActive || "").localeCompare(a.lastActive || ""));
            const latestDs = accDs.find((ds) => ds.status === "active") || accDs[0];
            const realDeviceName =
              latestDs?.deviceName ||
              live?.deviceName ||
              latestDs?.deviceModel ||
              live?.deviceModel ||
              `${acc.name.split(" ")[0]}'s Device`;
            return {
              id: acc.id,
              name: acc.name,
              age: 24,
              avatarUrl: acc.avatarUrl,
              grade: acc.gradeOrTargetExam || "TNPSC Combined Civil Services",
              parentId: "usr-01",
              parentName: "Examination Control Board",
              schoolName: acc.schoolOrCenter || "StudyCenter Online Candidate",
              deviceId: latestDs?.id || `dev-${acc.id}`,
              deviceName: realDeviceName,
              connectionStatus: acc.connectionStatus,
              lastActive: acc.lastActive,
              batteryLevel: 98,
              locationStatus:
                acc.locationStatus === "granted" || live?.locationStatus === "granted"
                  ? "active"
                  : acc.locationStatus === "denied" || acc.locationStatus === "revoked"
                    ? "denied"
                    : "paused",
              currentLocation: loc
                ? {
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                    address: loc.address,
                    lastUpdated: loc.lastUpdated || "Just now",
                    accuracy: loc.accuracy,
                    source: loc.source || (loc.isGps ? "gps" : "default"),
                  }
                : {
                    latitude: 13.0827,
                    longitude: 80.2707,
                    address: "Waiting for user GPS consent...",
                    lastUpdated: acc.lastActive || "Waiting",
                    source: "default",
                  },
              consentStatus: acc.liveSessionConsent === "granted" ? "granted" : "pending",
            };
          });
          updateChildrenAndSync(mappedChildren);

          // Sync live connected device entries for /admin/devices using real DeviceSession telemetry
          const toDevicePerm = (st?: string): "granted" | "denied" | "prompt" | "revoked" =>
            st === "granted"
              ? "granted"
              : st === "revoked"
                ? "revoked"
                : st === "denied"
                  ? "denied"
                  : "prompt";
          const inferModelFromOs = (osLabel?: string): string => {
            const lower = (osLabel || "").toLowerCase();
            if (lower.includes("iphone")) return "iPhone Mobile";
            if (lower.includes("ipad")) return "iPad Tablet";
            if (lower.includes("android")) return "Android Device";
            if (lower.includes("mac")) return "MacBook / Mac Desktop";
            if (lower.includes("win")) return "Windows PC / Laptop";
            if (lower.includes("linux")) return "Linux Workstation";
            return "Web Browser Device";
          };
          const mappedDevices: Device[] = accounts.map((acc) => {
            const live = telemetry[acc.id];
            const accountDeviceSessions = srvDeviceSessions
              .filter((ds) => ds.accountId === acc.id || ds.userId === acc.userId || (ds.userEmail && ds.userEmail.toLowerCase() === acc.email.toLowerCase()))
              .sort((a, b) => (b.lastActive || "").localeCompare(a.lastActive || ""));
            const latestDs =
              accountDeviceSessions.find((ds) => ds.status === "active") ||
              accountDeviceSessions[0];
            const isOnline = acc.connectionStatus === "online" && latestDs?.status !== "revoked";
            return {
              id: latestDs?.id || `dev-${acc.id}`,
              childId: acc.id,
              accountId: acc.id,
              childName: acc.name,
              userEmail: acc.email,
              deviceSessionId: latestDs?.id,
              deviceName:
                live?.deviceName ||
                latestDs?.deviceName ||
                live?.deviceModel ||
                latestDs?.deviceModel ||
                `${acc.name.split(" ")[0]}'s Device`,
              model: live?.deviceModel || latestDs?.deviceModel || inferModelFromOs(live?.os || latestDs?.os),
              os: live?.os || latestDs?.os || "Waiting for client login",
              browser: live?.browser || latestDs?.browser || "Web Browser",
              ipAddress: latestDs?.ipAddress || (isOnline ? "Active Session" : "Offline"),
              status: isOnline ? "connected" : "disconnected",
              cameraPermission: toDevicePerm(
                live?.cameraActive ? "granted" : live?.cameraStatus || latestDs?.cameraPermission || acc.cameraStatus
              ),
              micPermission: toDevicePerm(
                live?.micActive ? "granted" : live?.micStatus || latestDs?.micPermission || acc.micStatus
              ),
              locationPermission: toDevicePerm(
                live?.location?.source === "gps" ? "granted" : live?.locationStatus || latestDs?.locationPermission || acc.locationStatus
              ),
              recordingPermission: toDevicePerm(latestDs?.recordingConsent || acc.recordingConsent),
              lastSync:
                acc.lastActive ||
                (latestDs?.lastActive ? new Date(latestDs.lastActive).toLocaleTimeString() : "Just now"),
            };
          });
          setDevices(mappedDevices);

          // Merge server sessions with local sessions
          if (srvSessions.length > 0) {
            updateSessionsAndSync((prev) => {
              const byId = new Map<string, LiveSession>();
              for (const s of prev) byId.set(s.id, s);
              for (const s of srvSessions) {
                const existing = byId.get(s.id);
                byId.set(s.id, existing ? { ...existing, ...s } : s);
              }
              return Array.from(byId.values());
            });
          }
        }

        // Propagate latest remote candidate GPS location to Admin Location Monitor
        const remoteWithLoc = Object.values(telemetry).find(
          (t: any) => t?.location && typeof t.location.latitude === "number"
        );
        if (remoteWithLoc?.location) {
          setLiveLocation((prev) => {
            if (!prev || (remoteWithLoc.location.timestamp && remoteWithLoc.location.timestamp > prev.timestamp)) {
              return remoteWithLoc.location;
            }
            return prev;
          });
        }
      } catch {
      } finally {
        pollInFlight = false;
      }
    };

    let alertCh: BroadcastChannel | null = null;
    try {
      alertCh = new BroadcastChannel("studycenter_admin_alerts");
      alertCh.onmessage = (ev) => {
        if (ev.data?.type === "USER_LOGIN_ALERT" && ev.data.notification && !cancelled) {
          const bcNotif: NotificationItem = ev.data.notification;
          setNotifications((prev) => {
            const recentSame = prev.some(
              (n) => !n.read && n.title === bcNotif.title && n.timestamp === bcNotif.timestamp
            );
            return recentSame ? prev : [bcNotif, ...prev].slice(0, 40);
          });
          triggerLoginToast(bcNotif);
          void pollTelemetry();
        }
      };
    } catch {}

    pollAdminTelemetryNowRef.current = pollTelemetry;
    void pollTelemetry();
    const timer = setInterval(() => {
      void pollTelemetry();
    }, 3000);

    return () => {
      cancelled = true;
      pollAdminTelemetryNowRef.current = null;
      clearInterval(timer);
      if (alertCh) alertCh.close();
    };
  }, [authHydrated, isAdminAuthorized, updateChildrenAndSync, updateSessionsAndSync, triggerLoginToast]);

  // Explicit recording ONLY during a clearly disclosed recording session with recording consent
  useEffect(() => {
    if (!localStream || !activeSession?.id || !activeSession?.isRecording || typeof window === "undefined") return;
    if (devicePermissions.recording !== "granted") return;
    if (typeof MediaRecorder === "undefined") return;

    const sessionId = activeSession.id;
    const accountId = activeSession.childId || "acc-01";
    const accountName = activeSession.childName || currentUser.name || "Karthik Raja";
    const mimeType =
      MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
          ? "video/webm;codecs=vp8,opus"
          : MediaRecorder.isTypeSupported("video/webm")
            ? "video/webm"
            : "";

    let recorder: MediaRecorder | null = null;
    const chunks: BlobPart[] = [];
    const startedAt = Date.now();
    let uploaded = false;

    const uploadClip = async () => {
      if (uploaded || chunks.length === 0) return;
      uploaded = true;
      const blob = new Blob(chunks, { type: mimeType || "video/webm" });
      if (blob.size < 100) return;
      const durationSeconds = Math.max(1, Math.min(30, Math.round((Date.now() - startedAt) / 1000)));
      const fd = new FormData();
      fd.append("file", blob, `${sessionId}_${Date.now()}.webm`);
      fd.append("sessionId", sessionId);
      fd.append("accountId", accountId);
      fd.append("accountName", accountName);
      fd.append("type", "video");
      fd.append("durationSeconds", String(durationSeconds));
      fd.append("title", `${accountName} - ${durationSeconds}s Session Clip (${sessionId})`);
      try {
        await fetch("/api/recordings", { method: "POST", body: fd });
        try {
          const ch = new BroadcastChannel("studycenter_recordings_relay");
          ch.postMessage({ type: "RECORDING_SAVED", sessionId });
          ch.close();
        } catch {}
      } catch {}
    };

    try {
      recorder = mimeType ? new MediaRecorder(localStream, { mimeType }) : new MediaRecorder(localStream);
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        void uploadClip();
      };
      recorder.start(500);
    } catch {
      return;
    }

    const maxClipTimer = setTimeout(() => {
      if (recorder && recorder.state === "recording") {
        recorder.stop();
      }
    }, 30000);

    const handleFlushUnload = () => {
      if (chunks.length === 0 || uploaded) return;
      uploaded = true;
      const blob = new Blob(chunks, { type: mimeType || "video/webm" });
      if (blob.size < 100) return;
      const durationSeconds = Math.max(1, Math.min(30, Math.round((Date.now() - startedAt) / 1000)));
      const fd = new FormData();
      fd.append("file", blob, `${sessionId}_${Date.now()}.webm`);
      fd.append("sessionId", sessionId);
      fd.append("accountId", accountId);
      fd.append("accountName", accountName);
      fd.append("type", "video");
      fd.append("durationSeconds", String(durationSeconds));
      fd.append("title", `${accountName} - ${durationSeconds}s Session Clip (${sessionId})`);
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        navigator.sendBeacon("/api/recordings", fd);
      }
    };
    window.addEventListener("beforeunload", handleFlushUnload);

    return () => {
      clearTimeout(maxClipTimer);
      window.removeEventListener("beforeunload", handleFlushUnload);
      if (recorder && recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch {}
      }
    };
  }, [localStream, activeSession?.id, activeSession?.isRecording, activeSession?.childId, activeSession?.childName, currentUser.name, devicePermissions.recording]);

  // Stop local media stream cleanly if an active session is terminated remotely from Admin tab
  const prevActiveSessionRef = useRef<string | null>(null);
  useEffect(() => {
    const prevId = prevActiveSessionRef.current;
    const currentId = activeSession?.id || null;
    if (prevId && !currentId) {
      const ended = sessions.find((s) => s.id === prevId);
      if (ended && (ended.status === "completed" || ended.status === "expired" || ended.status === "disconnected")) {
        stopMediaAccess();
      }
    }
    prevActiveSessionRef.current = currentId;
  }, [activeSession?.id, sessions, stopMediaAccess]);

  return (
    <StoreContext.Provider
      value={{
        currentUser,
        switchRole,
        isAuthenticated,
        authHydrated,
        isAdminAuthorized,
        login,
        logout,
        serverAccounts,
        serverTelemetry,
        serverDeviceSessions,
        serverInvitations,
        deviceSessionId,
        devicePermissions,
        grantSensorPermission,
        revokeSensorPermission,
        revokeRemoteDeviceSession,
        sensorPermissions,
        childrenList,
        selectedChild,
        setSelectedChild,
        addChild,
        updateChild,
        deleteChild,
        clearAllChildren,
        resetSampleChildren,
        devices,
        updateDevicePermission,
        refreshAdminTelemetry,
        sessions,
        activeSession,
        createSessionRequest,
        startSession,
        endSession,
        deleteSession,
        clearAllSessions,
        resetSampleSessions,
        joinSessionAsParticipant,
        toggleMute,
        isMuted,
        localStream,
        setLocalStream,
        cameraActive,
        micActive,
        requestMediaAccess,
        stopMediaAccess,
        liveLocation,
        locationError,
        requestLocationAccess,
        incidents,
        updateIncidentStatus,
        addIncidentNote,
        consentRecords,
        submitConsent,
        revokeConsent,
        auditLogs,
        logAuditEvent,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        loginToast,
        dismissLoginToast,
        bookmarkedFacts,
        toggleBookmarkFact,
        quizResults,
        recordQuizResult,
      }}
    >
      {localStream && (
        <video
          ref={relayVideoRef}
          autoPlay
          playsInline
          muted
          style={{
            position: "fixed",
            left: -16,
            top: -16,
            width: 2,
            height: 2,
            opacity: 0,
            pointerEvents: "none",
          }}
          aria-hidden="true"
        />
      )}
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
}
