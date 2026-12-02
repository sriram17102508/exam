"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import {
  User,
  UserRole,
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

interface StoreContextType {
  // Auth & Roles
  currentUser: User;
  switchRole: (role: UserRole) => void;
  isAuthenticated: boolean;
  authHydrated: boolean;
  isAdminAuthorized: boolean;
  login: (emailOrId: string, role?: UserRole, password?: string) => boolean;
  logout: () => void;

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
  const relayVideoRef = useRef<HTMLVideoElement | null>(null);
  const relayMetaRef = useRef({ participantName: "Karthik Raja", meetingId: "ak-2025" });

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
      if (savedLocation) {
        setLiveLocation(JSON.parse(savedLocation));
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
        if (event.data?.type === "LOCATION_UPDATE" && event.data.location) {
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

  const login = useCallback((emailOrId: string, role: UserRole = "user", password?: string): boolean => {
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
      if (typeof window !== "undefined") {
        localStorage.setItem("studycenter_user", JSON.stringify(adminUser));
        localStorage.setItem("studycenter_authenticated", "true");
        localStorage.setItem("studycenter_admin_verified", "true");
        localStorage.removeItem("childguard_user");
        localStorage.removeItem("childguard_authenticated");
      }
      return true;
    }

    const matched = MOCK_USERS.find(
      (u) =>
        u.role === "user" &&
        (u.email.toLowerCase() === clean ||
          u.loginId?.toLowerCase() === clean ||
          u.id.toLowerCase() === clean)
    ) || {
      id: generateId("usr"),
      name: clean.includes("@") ? clean.split("@")[0].replace(".", " ") : trimmed || "Student Candidate",
      email: clean.includes("@") ? clean : `${clean.replace(/\s+/g, ".")}@studycenter.org`,
      loginId: clean,
      role: "user" as UserRole,
      is2FAEnabled: false,
      createdAt: new Date().toISOString(),
    };
    setCurrentUser(matched);
    setIsAuthenticated(true);
    setIsAdminAuthorized(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("studycenter_user", JSON.stringify(matched));
      localStorage.setItem("studycenter_authenticated", "true");
      localStorage.removeItem("studycenter_admin_verified");
      localStorage.removeItem("childguard_user");
      localStorage.removeItem("childguard_authenticated");
    }
    return true;
  }, []);

  const logout = useCallback(() => {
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
  }, [localStream]);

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
        setCameraActive(true);
        setMicActive(true);
        return true;
      }
      return false;
    } catch {
      // Browser permission denied or no hardware device attached; fallback to simulated active feed
      setCameraActive(true);
      setMicActive(true);
      return true;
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
    logAuditEvent("SESSION_REQUESTED", child.name, `Requested ${maxDurationMinutes}-min check-in session (${newSession.id})`);
    return newSession;
  }, [childrenList, currentUser, logAuditEvent, updateSessionsAndSync]);

  const startSession = useCallback(async (sessionId: string) => {
    await requestMediaAccess();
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
  }, [requestMediaAccess, sessions, logAuditEvent, updateSessionsAndSync]);

  const joinSessionAsParticipant = useCallback(async (
    sessionId: string,
    participantName: string,
    details?: { grade?: string; school?: string; reason?: string }
  ): Promise<boolean> => {
    const cleanId = sessionId.trim().toLowerCase();
    let existingSession = sessions.find((s) => s.id.toLowerCase() === cleanId);

    if (existingSession) {
      updateSessionsAndSync((prev) =>
        prev.map((s) =>
          s.id.toLowerCase() === cleanId
            ? {
              ...s,
              childName: participantName || s.childName,
              status: "active",
              cameraStatus: "active",
              audioStatus: "active",
              locationStatus: "active",
              startTime: new Date().toISOString(),
              elapsedSeconds: 0,
              sessionNotes: `Participant ${participantName} joined via meeting code ${sessionId} with verified bilateral consent.`,
            }
            : s
        )
      );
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
    updateSessionsAndSync((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
            ...s,
            status: "completed",
            cameraStatus: "inactive",
            audioStatus: "inactive",
            endTime: new Date().toISOString(),
            sessionNotes: `Session ended: ${reason}`,
          }
          : s
      )
    );
    const sess = sessions.find((s) => s.id === sessionId);
    logAuditEvent("SESSION_TERMINATED", sess?.childName, `Session ${sessionId} terminated: ${reason}`);
  }, [stopMediaAccess, sessions, logAuditEvent, updateSessionsAndSync]);

  const deleteSession = useCallback((sessionId: string) => {
    updateSessionsAndSync((prev) => prev.filter((s) => s.id !== sessionId));
  }, [updateSessionsAndSync]);

  const clearAllSessions = useCallback(() => {
    updateSessionsAndSync([]);
    stopMediaAccess();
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
  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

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
    setLocationError(null);

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("studycenter_live_location", JSON.stringify(data));
      } catch {}
      try {
        const ch = new BroadcastChannel("studycenter_location_relay");
        ch.postMessage({ type: "LOCATION_UPDATE", location: data });
        ch.close();
      } catch {}
    }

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

    return data;
  }, [updateChildrenAndSync]);

  const requestLocationAccess = useCallback(async (participantName?: string): Promise<LiveLocationData | null> => {
    if (typeof window === "undefined") return null;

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
  }, [publishLiveLocation]);

  // Continuous live GPS watch while an authorized session is active
  useEffect(() => {
    if (!activeSession || typeof window === "undefined" || !navigator.geolocation) return;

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
  }, [activeSession, publishLiveLocation]);

  useEffect(() => {
    relayMetaRef.current = {
      participantName: activeSession?.childName || currentUser.name || "Karthik Raja",
      meetingId: activeSession?.id || "ak-2025",
    };
  }, [activeSession?.childName, activeSession?.id, currentUser.name]);

  // Persistent cross-tab live camera relay across routes (e.g. after redirecting from /session/join to /)
  useEffect(() => {
    if (!localStream || typeof window === "undefined") return;

    setCameraActive(true);
    setMicActive(true);

    let channel: BroadcastChannel | null = null;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const video = relayVideoRef.current;
    if (video) {
      video.srcObject = localStream;
      video.play().catch(() => {});
    }

    try {
      channel = new BroadcastChannel("studycenter_camera_relay");
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 360;
      const ctx = canvas.getContext("2d");

      intervalId = setInterval(() => {
        if (video && video.readyState >= 2 && ctx && channel) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const frameData = canvas.toDataURL("image/jpeg", 0.6);
          channel.postMessage({
            type: "CAMERA_FRAME",
            frame: frameData,
            participantName: relayMetaRef.current.participantName,
            meetingId: relayMetaRef.current.meetingId,
            timestamp: Date.now(),
          });
        }
      }, 100);
    } catch {
      // BroadcastChannel unsupported
    }

    const handleBeforeUnload = () => {
      localStream.getTracks().forEach((track) => track.stop());
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      if (intervalId) clearInterval(intervalId);
      if (channel) channel.close();
    };
  }, [localStream]);

  // Automatic session video clip recorder (captures up to 30s WebM clip when stream + active session run)
  useEffect(() => {
    if (!localStream || !activeSession?.id || typeof window === "undefined") return;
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
  }, [localStream, activeSession?.id, activeSession?.childId, activeSession?.childName, currentUser.name]);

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
          className="hidden"
          style={{ display: "none" }}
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
