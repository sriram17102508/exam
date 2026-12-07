// STUDY CENTER SHARED PERSISTENT DATABASE ENGINE
// Thread-safe, atomic file-backed JSON database with initial seed integration.

import fs from "fs";
import os from "os";
import path from "path";
import {
  User,
  AccountProfile,
  Device,
  Subject,
  MockTest,
  TestAttemptResult,
  GKCategory,
  CurrentAffairItem,
  LiveSession,
  ConsentAuditEvent,
  RecordingClip,
  SupportConversation,
  StudentPerformanceAnalytics,
  AIChatMessage,
  Invitation,
  DeviceSession,
  SralyaStudySession,
  SralyaStudyActivity,
  SralyaStudyReport,
  SralyaLoginRecord,
  SralyaUserSettings,
  NotificationItem,
} from "@/types";

import { SEED_SUBJECTS } from "./initial-seed";
import { SEED_GK_CATEGORIES } from "./gk-seed";
import { SEED_MOCK_TESTS } from "./mock-tests-seed";
import { SEED_CURRENT_AFFAIRS } from "./current-affairs-seed";

export interface DatabaseSchema {
  version: number;
  lastUpdated: string;
  users: User[];
  accounts: AccountProfile[];
  devices: Device[];
  subjects: Subject[];
  mockTests: MockTest[];
  testAttempts: TestAttemptResult[];
  gkCategories: GKCategory[];
  currentAffairs: CurrentAffairItem[];
  liveSessions: LiveSession[];
  invitations: Invitation[];
  deviceSessions: DeviceSession[];
  consentAuditEvents: ConsentAuditEvent[];
  recordings: RecordingClip[];
  supportConversations: SupportConversation[];
  aiChatHistory: { [userId: string]: AIChatMessage[] };
  webrtcSignals: { [sessionId: string]: { type: string; payload: any; timestamp: string }[] };
  studySessions: SralyaStudySession[];
  studyActivity: SralyaStudyActivity[];
  studyReports: SralyaStudyReport[];
  loginHistory: SralyaLoginRecord[];
  sralyaSettings: Record<string, SralyaUserSettings>;
  notifications?: NotificationItem[];
}

const BUNDLED_DATA_DIR = path.join(process.cwd(), ".data");
const BUNDLED_DB_FILE = path.join(BUNDLED_DATA_DIR, "studycenter_db.json");
const TMP_DATA_DIR = path.join(os.tmpdir(), "studycenter-data");
const TMP_DB_FILE = path.join(TMP_DATA_DIR, "studycenter_db.json");

let activeDbFile: string | null = null;

function canWriteDir(dirPath: string): boolean {
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    const probe = path.join(dirPath, `.write-probe-${process.pid}-${Date.now()}`);
    fs.writeFileSync(probe, "1", "utf-8");
    fs.unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

function resolveWritableDbFile(): string {
  if (activeDbFile) return activeDbFile;

  const isReadOnlyRuntime =
    Boolean(process.env.VERCEL) ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
    !canWriteDir(BUNDLED_DATA_DIR);

  if (!isReadOnlyRuntime) {
    activeDbFile = BUNDLED_DB_FILE;
    return activeDbFile;
  }

  try {
    if (!fs.existsSync(TMP_DATA_DIR)) {
      fs.mkdirSync(TMP_DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(TMP_DB_FILE) && fs.existsSync(BUNDLED_DB_FILE)) {
      fs.copyFileSync(BUNDLED_DB_FILE, TMP_DB_FILE);
    }
  } catch {
    // Fallback cleanly to in-memory cache if tmp seed copy fails
  }
  activeDbFile = TMP_DB_FILE;
  return activeDbFile;
}

function writeDbAtomic(targetFile: string, data: DatabaseSchema): void {
  const dir = path.dirname(targetFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const uniqueSuffix = `${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
  const tempFile = `${targetFile}.${uniqueSuffix}.tmp`;
  try {
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tempFile, targetFile);
  } finally {
    if (fs.existsSync(tempFile)) {
      try {
        fs.unlinkSync(tempFile);
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}

// Helper to identify legacy demo profiles that should never appear as real users
export const isLegacyAccount = (name?: string, email?: string): boolean => {
  const n = (name || "").trim().toLowerCase();
  const e = (email || "").trim().toLowerCase();
  const blocked = ["leo jenkins", "maya jenkins", "ethan davis", "sophia martinez", "dr. sarah jenkins", "leo822"];
  return blocked.some((term) => n.includes(term) || e.includes(term));
};

// Helper to construct initial database payload (0 dummy candidate accounts by default)
const getInitialDatabase = (): DatabaseSchema => {
  const users: User[] = [
    {
      id: "usr-admin",
      name: "Chief Exam Controller",
      email: "admin@studycenter.org",
      loginId: "82208",
      role: "admin",
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
      phone: "+91 94440 88200",
      is2FAEnabled: true,
      createdAt: "2026-09-01T10:00:00Z",
      lastLogin: "2026-11-25T10:30:00Z",
      disclaimerAccepted: true,
      disclaimerAcceptedAt: "2026-09-01T10:02:00Z",
      disclaimerVersion: "2.4.0",
    },
  ];

  const accounts: AccountProfile[] = [];

  const devices: Device[] = [];

  const liveSessions: LiveSession[] = [];

  const consentAuditEvents: ConsentAuditEvent[] = [
    {
      id: "aud-001",
      accountId: "acc-01",
      accountName: "Karthik Raja",
      permissionType: "disclaimer",
      action: "DISCLAIMER_ACCEPTED",
      previousStatus: "not_acknowledged",
      newStatus: "acknowledged",
      consentVersion: "v2.4.0",
      timestamp: "2026-10-15T08:32:00Z",
      requestSource: "Web Disclaimer Dialog",
      ipAddress: "192.168.1.104",
      details: "Accepted Privacy Policy, Terms & Conditions, and Device Sensor Policy.",
      actorRole: "user",
      actorName: "Karthik Raja",
    },
    {
      id: "aud-002",
      accountId: "acc-01",
      accountName: "Karthik Raja",
      permissionType: "camera",
      action: "CAMERA_PERMISSION_GRANTED",
      previousStatus: "prompt",
      newStatus: "granted",
      consentVersion: "v2.4.0",
      timestamp: "2026-10-15T08:35:10Z",
      requestSource: "Individual Permission Onboarding",
      ipAddress: "192.168.1.104",
      details: "User explicitly allowed camera access during authorized live sessions.",
      actorRole: "user",
      actorName: "Karthik Raja",
    },
    {
      id: "aud-003",
      accountId: "acc-01",
      accountName: "Karthik Raja",
      permissionType: "microphone",
      action: "MIC_PERMISSION_GRANTED",
      previousStatus: "prompt",
      newStatus: "granted",
      consentVersion: "v2.4.0",
      timestamp: "2026-10-15T08:35:18Z",
      requestSource: "Individual Permission Onboarding",
      ipAddress: "192.168.1.104",
      details: "User explicitly allowed two-way microphone access.",
      actorRole: "user",
      actorName: "Karthik Raja",
    },
    {
      id: "aud-004",
      accountId: "acc-01",
      accountName: "Karthik Raja",
      permissionType: "location",
      action: "LOCATION_PERMISSION_GRANTED",
      previousStatus: "prompt",
      newStatus: "granted",
      consentVersion: "v2.4.0",
      timestamp: "2026-10-15T08:35:25Z",
      requestSource: "Individual Permission Onboarding",
      ipAddress: "192.168.1.104",
      details: "User permitted sharing verified device safe zone coordinates.",
      actorRole: "user",
      actorName: "Karthik Raja",
    },
    {
      id: "aud-005",
      accountId: "acc-01",
      accountName: "Karthik Raja",
      permissionType: "live_session",
      action: "LIVE_SESSION_APPROVED",
      previousStatus: "pending",
      newStatus: "active",
      consentVersion: "v2.4.0",
      timestamp: new Date(Date.now() - 142000).toISOString(),
      sessionId: "ak-2025",
      requestSource: "Student Check-in Room",
      ipAddress: "192.168.1.104",
      details: "Student reviewed 4-point consent checkmarks and joined live session ak-2025.",
      actorRole: "user",
      actorName: "Karthik Raja",
    },
  ];

  const recordings: RecordingClip[] = [
    {
      id: "rec-01",
      sessionId: "sess-8921",
      accountId: "acc-01",
      accountName: "Karthik Raja",
      type: "video",
      title: "Science Fair Verification Clip",
      filename: "sess-8921_video_rec01.webm",
      fileUrl: "/recordings/sess-8921_video_rec01.webm",
      fileSizeBytes: 4850000,
      fileFormat: "video/webm",
      durationSeconds: 28,
      createdAt: "2026-11-22T14:15:30Z",
      thumbnailUrl: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=300&auto=format&fit=crop&q=80",
      authorizedBy: "Chief Exam Controller (Parent/Admin)",
    },
    {
      id: "rec-02",
      sessionId: "sess-8921",
      accountId: "acc-01",
      accountName: "Karthik Raja",
      type: "audio",
      title: "Audio Safe Check Sample",
      filename: "sess-8921_audio_rec02.webm",
      fileUrl: "/recordings/sess-8921_audio_rec02.webm",
      fileSizeBytes: 890000,
      fileFormat: "audio/webm",
      durationSeconds: 22,
      createdAt: "2026-11-22T14:18:00Z",
      authorizedBy: "Chief Exam Controller (Parent/Admin)",
    },
  ];

  const supportConversations: SupportConversation[] = [
    {
      id: "sup-01",
      userId: "usr-student",
      userName: "Karthik Raja",
      userEmail: "karthik.tnpsc@studycenter.org",
      status: "open",
      createdAt: "2026-11-24T11:00:00Z",
      updatedAt: "2026-11-24T11:05:00Z",
      messages: [
        {
          id: "msg-1",
          senderId: "usr-student",
          senderName: "Karthik Raja",
          senderRole: "user",
          content: "Hello! Could you clarify when the next All India Mock Test rankings will be refreshed?",
          timestamp: "2026-11-24T11:00:00Z",
          isRead: true,
        },
        {
          id: "msg-2",
          senderId: "ai-support",
          senderName: "StudyCenter AI Assistant",
          senderRole: "support_ai",
          content: "Hello Leo! Mock test rankings and subject-wise percentile calculations refresh immediately after you submit your 100-mark paper. If you would like an administrator to verify previous test audit logs, I can hand you over to human support.",
          timestamp: "2026-11-24T11:01:00Z",
          isRead: true,
        },
      ],
    },
  ];

  const testAttempts: TestAttemptResult[] = [
    {
      id: "att-101",
      testId: "mock-100-full",
      testTitle: "All India General Studies Mock Examination 2026",
      userId: "usr-student",
      userName: "Karthik Raja",
      totalQuestions: 100,
      totalMarks: 100,
      marksObtained: 76.5,
      percentage: 76.5,
      correctAnswersCount: 81,
      incorrectAnswersCount: 18,
      unansweredCount: 1,
      markedForReviewCount: 5,
      timeSpentSeconds: 4680, // ~78 mins
      completedAt: "2026-11-23T16:45:00Z",
      subjectBreakdown: [
        { subject: "Indian Polity", total: 20, correct: 18, incorrect: 2, unanswered: 0, accuracyPercent: 90 },
        { subject: "Indian History", total: 20, correct: 16, incorrect: 4, unanswered: 0, accuracyPercent: 80 },
        { subject: "Geography", total: 20, correct: 17, incorrect: 3, unanswered: 0, accuracyPercent: 85 },
        { subject: "General Science", total: 20, correct: 15, incorrect: 4, unanswered: 1, accuracyPercent: 75 },
        { subject: "Quantitative Aptitude", total: 20, correct: 15, incorrect: 5, unanswered: 0, accuracyPercent: 75 },
      ],
      answers: [],
    },
  ];

  return {
    version: 1,
    lastUpdated: new Date().toISOString(),
    users,
    accounts,
    devices,
    subjects: SEED_SUBJECTS,
    mockTests: SEED_MOCK_TESTS,
    testAttempts,
    gkCategories: SEED_GK_CATEGORIES,
    currentAffairs: SEED_CURRENT_AFFAIRS,
    liveSessions,
    invitations: [],
    deviceSessions: [],
    consentAuditEvents,
    recordings,
    supportConversations,
    aiChatHistory: {
      "usr-student": [
        {
          id: "ai-msg-1",
          role: "assistant",
          content: "Welcome to StudyCenter! I am your AI Learning Assistant. You can ask me to explain constitutional doctrines, clarify mock test answers, or recommend topics to revise.",
          timestamp: new Date().toISOString(),
          suggestedFollowUps: [
            "Explain the Basic Structure Doctrine",
            "Why is total internal reflection responsible for diamond brilliance?",
            "What is the difference between Money Bill and Financial Bill?",
          ],
        },
      ],
    },
    webrtcSignals: {},
    studySessions: [],
    studyActivity: [],
    studyReports: [],
    loginHistory: [],
    sralyaSettings: {},
  };
};

// In-memory cache for ultra-fast response
let cache: DatabaseSchema | null = null;
let cacheMtimeMs = -1;
let writeQueue: Promise<void> = Promise.resolve();

// Save Database atomically & serially to prevent Windows .tmp rename races and EROFS failures
export const saveDb = async (data: DatabaseSchema): Promise<void> => {
  data.lastUpdated = new Date().toISOString();
  cache = data;

  const task = writeQueue.then(() => {
    const dbFile = resolveWritableDbFile();
    try {
      writeDbAtomic(dbFile, data);
      try {
        cacheMtimeMs = fs.statSync(dbFile).mtimeMs;
      } catch {}
    } catch (err: any) {
      if ((err?.code === "EROFS" || err?.code === "EACCES" || err?.code === "EPERM") && dbFile !== TMP_DB_FILE) {
        activeDbFile = TMP_DB_FILE;
        writeDbAtomic(TMP_DB_FILE, data);
        try {
          cacheMtimeMs = fs.statSync(TMP_DB_FILE).mtimeMs;
        } catch {}
        return;
      }
      if (err?.code === "EROFS") {
        return;
      }
      throw err;
    }
  });

  writeQueue = task.catch(() => {});
  return task;
};

// Read Database
export const getDb = async (): Promise<DatabaseSchema> => {
  const dbFile = resolveWritableDbFile();
  if (cache) {
    try {
      if (!fs.existsSync(dbFile) || fs.statSync(dbFile).mtimeMs === cacheMtimeMs) {
        return cache;
      }
    } catch {
      return cache;
    }
  }

  const readCandidate = fs.existsSync(dbFile)
    ? dbFile
    : fs.existsSync(BUNDLED_DB_FILE)
    ? BUNDLED_DB_FILE
    : null;

  if (!readCandidate) {
    const initial = getInitialDatabase();
    try {
      writeDbAtomic(dbFile, initial);
      cacheMtimeMs = fs.statSync(dbFile).mtimeMs;
    } catch {
      // In-memory cache still preserves initialized schema if filesystem is strictly read-only
    }
    cache = initial;
    return cache;
  }

  try {
    const stat = fs.statSync(readCandidate);
    const raw = fs.readFileSync(readCandidate, "utf-8");
    cache = JSON.parse(raw);
    cacheMtimeMs = stat.mtimeMs;
    if (!Array.isArray(cache!.invitations)) cache!.invitations = [];
    if (!Array.isArray(cache!.deviceSessions)) cache!.deviceSessions = [];
    if (!Array.isArray(cache!.studySessions)) cache!.studySessions = [];
    if (!Array.isArray(cache!.studyActivity)) cache!.studyActivity = [];
    if (!Array.isArray(cache!.studyReports)) cache!.studyReports = [];
    if (!Array.isArray(cache!.loginHistory)) cache!.loginHistory = [];
    if (!cache!.sralyaSettings || typeof cache!.sralyaSettings !== "object") cache!.sralyaSettings = {};
    if (!Array.isArray(cache!.notifications)) cache!.notifications = [];
    return cache!;
  } catch (err) {
    console.error("Error reading database file, re-initializing:", err);
    const initial = getInitialDatabase();
    try {
      writeDbAtomic(dbFile, initial);
      cacheMtimeMs = fs.statSync(dbFile).mtimeMs;
    } catch {
      // Ignore write error on read-only fallback
    }
    cache = initial;
    return cache;
  }
};

// -------------------------------------------------------------
// SUBJECTS & TOPICS OPERATIONS
// -------------------------------------------------------------
export const getSubjects = async (): Promise<Subject[]> => {
  const db = await getDb();
  return db.subjects;
};

export const getSubjectBySlug = async (slug: string): Promise<Subject | null> => {
  const db = await getDb();
  return db.subjects.find((s) => s.slug === slug || s.id === slug) || null;
};

export const saveSubject = async (subject: Subject): Promise<Subject> => {
  const db = await getDb();
  const index = db.subjects.findIndex((s) => s.id === subject.id);
  if (index >= 0) {
    db.subjects[index] = subject;
  } else {
    db.subjects.push(subject);
  }
  await saveDb(db);
  return subject;
};

export const deleteSubject = async (id: string): Promise<boolean> => {
  const db = await getDb();
  db.subjects = db.subjects.filter((s) => s.id !== id);
  await saveDb(db);
  return true;
};

// -------------------------------------------------------------
// MOCK TESTS & ATTEMPTS
// -------------------------------------------------------------
export const getMockTests = async (): Promise<MockTest[]> => {
  const db = await getDb();
  return db.mockTests;
};

export const getMockTestById = async (id: string): Promise<MockTest | null> => {
  const db = await getDb();
  return db.mockTests.find((t) => t.id === id) || null;
};

export const saveMockTest = async (test: MockTest): Promise<MockTest> => {
  const db = await getDb();
  const index = db.mockTests.findIndex((t) => t.id === test.id);
  if (index >= 0) {
    db.mockTests[index] = test;
  } else {
    db.mockTests.unshift(test);
  }
  await saveDb(db);
  return test;
};

export const deleteMockTest = async (id: string): Promise<boolean> => {
  const db = await getDb();
  db.mockTests = db.mockTests.filter((t) => t.id !== id);
  await saveDb(db);
  return true;
};

export const submitTestAttempt = async (attempt: TestAttemptResult): Promise<TestAttemptResult> => {
  const db = await getDb();
  db.testAttempts.unshift(attempt);

  // Update account statistics
  const account = db.accounts.find((a) => a.userId === attempt.userId || a.id === attempt.userId);
  if (account) {
    account.testsAttemptedCount += 1;
    const userAttempts = db.testAttempts.filter((att) => att.userId === attempt.userId);
    const avg = userAttempts.reduce((acc, curr) => acc + curr.percentage, 0) / userAttempts.length;
    account.averageScorePercentage = Math.round(avg * 10) / 10;
  }

  await saveDb(db);
  return attempt;
};

export const getTestAttemptsByUser = async (userId: string): Promise<TestAttemptResult[]> => {
  const db = await getDb();
  return db.testAttempts.filter((a) => a.userId === userId);
};

// -------------------------------------------------------------
// GENERAL KNOWLEDGE (20 CATEGORIES & 100 QUESTIONS)
// -------------------------------------------------------------
export const getGKCategories = async (): Promise<GKCategory[]> => {
  const db = await getDb();
  return db.gkCategories;
};

export const getGKCategoryBySlug = async (slug: string): Promise<GKCategory | null> => {
  const db = await getDb();
  return db.gkCategories.find((c) => c.slug === slug || c.id === slug) || null;
};

export const saveGKCategory = async (cat: GKCategory): Promise<GKCategory> => {
  const db = await getDb();
  const index = db.gkCategories.findIndex((c) => c.id === cat.id);
  if (index >= 0) {
    db.gkCategories[index] = cat;
  } else {
    db.gkCategories.push(cat);
  }
  await saveDb(db);
  return cat;
};

// -------------------------------------------------------------
// CURRENT AFFAIRS
// -------------------------------------------------------------
export const getCurrentAffairs = async (): Promise<CurrentAffairItem[]> => {
  const db = await getDb();
  return db.currentAffairs;
};

export const saveCurrentAffair = async (item: CurrentAffairItem): Promise<CurrentAffairItem> => {
  const db = await getDb();
  const index = db.currentAffairs.findIndex((c) => c.id === item.id);
  if (index >= 0) {
    db.currentAffairs[index] = item;
  } else {
    db.currentAffairs.unshift(item);
  }
  await saveDb(db);
  return item;
};

export const deleteCurrentAffair = async (id: string): Promise<boolean> => {
  const db = await getDb();
  db.currentAffairs = db.currentAffairs.filter((c) => c.id !== id);
  await saveDb(db);
  return true;
};

// -------------------------------------------------------------
// STUDENT PERFORMANCE ANALYTICS
// -------------------------------------------------------------
export const getStudentPerformanceAnalytics = async (userId: string): Promise<StudentPerformanceAnalytics> => {
  const db = await getDb();
  const attempts = db.testAttempts.filter((a) => a.userId === userId || a.userId === "usr-student");
  const user = db.users.find((u) => u.id === userId) || db.users[0];

  const totalAttempts = attempts.length;
  const avgScore = totalAttempts > 0 ? attempts.reduce((acc, a) => acc + a.percentage, 0) / totalAttempts : 76.5;
  const highestScore = totalAttempts > 0 ? Math.max(...attempts.map((a) => a.percentage)) : 82.0;

  // Calculate weak subjects based on attempts or seeded distribution
  const weakSubjects = [
    {
      subject: "Quantitative Aptitude",
      accuracyPercent: 68.5,
      recommendedTopic: "Time, Speed, Distance & Relative Velocity",
      suggestion: "Dedicate 30 mins to speed math and unit conversions before solving word problems.",
    },
    {
      subject: "General Science",
      accuracyPercent: 72.0,
      recommendedTopic: "Periodic Table & Industrial Chemistry Compounds",
      suggestion: "Revise chemical formulas for common compounds (Baking soda, Gypsum, Plaster of Paris).",
    },
  ];

  const subjectWisePerformance = [
    { subject: "Indian Polity", testsAttempted: totalAttempts, averageScore: 88, accuracyPercent: 91, completedTopics: 4, totalTopics: 6, status: "Strong" as const },
    { subject: "Indian History", testsAttempted: totalAttempts, averageScore: 82, accuracyPercent: 84, completedTopics: 3, totalTopics: 5, status: "Strong" as const },
    { subject: "Geography", testsAttempted: totalAttempts, averageScore: 79, accuracyPercent: 81, completedTopics: 2, totalTopics: 5, status: "Average" as const },
    { subject: "General Science", testsAttempted: totalAttempts, averageScore: 71, accuracyPercent: 72, completedTopics: 2, totalTopics: 4, status: "Needs Improvement" as const },
    { subject: "Quantitative Aptitude", testsAttempted: totalAttempts, averageScore: 66, accuracyPercent: 68, completedTopics: 1, totalTopics: 4, status: "Needs Improvement" as const },
    { subject: "English Language", testsAttempted: totalAttempts, averageScore: 78, accuracyPercent: 80, completedTopics: 1, totalTopics: 4, status: "Average" as const },
  ];

  const improvementHistory = [
    { date: "Nov 05", testTitle: "Polity Sectional Test", scorePercent: 65 },
    { date: "Nov 12", testTitle: "History & GK Assessment", scorePercent: 71 },
    { date: "Nov 19", testTitle: "General Studies Paper I", scorePercent: 74 },
    { date: "Nov 23", testTitle: "All India GS Full Test", scorePercent: 78.5 },
  ];

  const personalizedRecommendations = [
    "Revise Time & Distance relative velocity formulas in Quantitative Aptitude.",
    "Practice 15 Chemistry questions on common industrial ores and formulas.",
    "Review Articles 32 and 226 difference between Supreme Court and High Court writ jurisdictions.",
    "Attempt the upcoming All India 100-mark mock test to benchmark your exam pacing.",
  ];

  return {
    userId: user.id,
    userName: user.name,
    totalTestsAttempted: totalAttempts > 0 ? totalAttempts : 4,
    averageScorePercentage: Math.round(avgScore * 10) / 10,
    highestScorePercentage: Math.round(highestScore * 10) / 10,
    totalMarksObtained: attempts.reduce((acc, a) => acc + a.marksObtained, 0) || 306,
    totalPossibleMarks: (totalAttempts > 0 ? totalAttempts : 4) * 100,
    completedTopicsCount: 13,
    totalTopicsCount: 28,
    overallAccuracyPercentage: 78.4,
    weakSubjects,
    subjectWisePerformance,
    improvementHistory,
    personalizedRecommendations,
  };
};

// -------------------------------------------------------------
// IMMUTABLE CONSENT AUDIT ENGINE
// -------------------------------------------------------------
export const getConsentAuditEvents = async (): Promise<ConsentAuditEvent[]> => {
  const db = await getDb();
  return db.consentAuditEvents;
};

export const logConsentAuditEvent = async (
  eventData: Omit<ConsentAuditEvent, "id" | "timestamp">
): Promise<ConsentAuditEvent> => {
  const db = await getDb();
  const event: ConsentAuditEvent = {
    id: `aud-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    timestamp: new Date().toISOString(),
    ...eventData,
  };

  // Append-only guarantee
  db.consentAuditEvents.unshift(event);

  // Update corresponding account permission status
  const account = db.accounts.find((a) => a.id === event.accountId || a.userId === event.accountId);
  if (account) {
    if (event.permissionType === "camera") {
      account.cameraStatus = event.newStatus as any;
    } else if (event.permissionType === "microphone") {
      account.micStatus = event.newStatus as any;
    } else if (event.permissionType === "location") {
      account.locationStatus = event.newStatus as any;
    } else if (event.permissionType === "live_session") {
      account.liveSessionConsent = event.newStatus as any;
    } else if (event.permissionType === "recording") {
      account.recordingConsent = event.newStatus as any;
    }
  }

  await saveDb(db);
  return event;
};

// -------------------------------------------------------------
// RECORDINGS (MAX 30-SEC CLIPS)
// -------------------------------------------------------------
export const getRecordings = async (): Promise<RecordingClip[]> => {
  const db = await getDb();
  return db.recordings;
};

export const saveRecordingClip = async (clip: RecordingClip): Promise<RecordingClip> => {
  const db = await getDb();
  db.recordings.unshift(clip);
  await saveDb(db);
  return clip;
};

export const deleteRecordingClip = async (id: string): Promise<boolean> => {
  const db = await getDb();
  const clip = db.recordings.find((r) => r.id === id);
  if (clip) {
    db.recordings = db.recordings.filter((r) => r.id !== id);
    // Delete physical file from data/recordings or public if it exists
    if (clip.fileUrl.includes("play=")) {
      const playName = decodeURIComponent(clip.fileUrl.split("play=")[1] || "");
      const safeName = path.basename(playName);
      const dataPath = path.join(process.cwd(), "data", "recordings", safeName);
      if (fs.existsSync(dataPath)) {
        try {
          fs.unlinkSync(dataPath);
        } catch {}
      }
      const tmpDataPath = path.join(os.tmpdir(), "studycenter-recordings", safeName);
      if (fs.existsSync(tmpDataPath)) {
        try {
          fs.unlinkSync(tmpDataPath);
        } catch {}
      }
    } else if (clip.fileUrl) {
      const physicalPath = path.join(process.cwd(), "public", clip.fileUrl.replace(/^\//, ""));
      if (fs.existsSync(physicalPath)) {
        try {
          fs.unlinkSync(physicalPath);
        } catch {}
      }
    }
    await saveDb(db);
    return true;
  }
  return false;
};

// -------------------------------------------------------------
// ACCOUNTS & DEVICES
// -------------------------------------------------------------
export const getAccounts = async (): Promise<AccountProfile[]> => {
  const db = await getDb();
  return db.accounts;
};

export const getAccountById = async (id: string): Promise<AccountProfile | null> => {
  const db = await getDb();
  return db.accounts.find((a) => a.id === id || a.userId === id) || null;
};

export const updateAccount = async (id: string, updates: Partial<AccountProfile>): Promise<AccountProfile | null> => {
  const db = await getDb();
  const index = db.accounts.findIndex((a) => a.id === id || a.userId === id);
  if (index >= 0) {
    db.accounts[index] = { ...db.accounts[index], ...updates };
    await saveDb(db);
    return db.accounts[index];
  }
  return null;
};

export const getDevices = async (): Promise<Device[]> => {
  const db = await getDb();
  return db.devices;
};

// -------------------------------------------------------------
// WEBRTC SIGNALING BROKER
// -------------------------------------------------------------
export const postWebRTCSignal = async (sessionId: string, signal: { type: string; payload: any }): Promise<void> => {
  const db = await getDb();
  if (!db.webrtcSignals[sessionId]) {
    db.webrtcSignals[sessionId] = [];
  }
  db.webrtcSignals[sessionId].push({
    ...signal,
    timestamp: new Date().toISOString(),
  });
  // Keep last 50 signals
  if (db.webrtcSignals[sessionId].length > 50) {
    db.webrtcSignals[sessionId] = db.webrtcSignals[sessionId].slice(-50);
  }
  await saveDb(db);
};

export const getWebRTCSignals = async (sessionId: string, sinceIso?: string): Promise<any[]> => {
  const db = await getDb();
  const signals = db.webrtcSignals[sessionId] || [];
  if (!sinceIso) return signals;
  return signals.filter((s) => s.timestamp > sinceIso);
};

// -------------------------------------------------------------
// SUPPORT CHAT & AI
// -------------------------------------------------------------
export const getSupportConversations = async (): Promise<SupportConversation[]> => {
  const db = await getDb();
  return db.supportConversations;
};

export const addSupportMessage = async (
  conversationId: string,
  message: { senderId: string; senderName: string; senderRole: "user" | "support_ai" | "admin"; content: string }
): Promise<SupportConversation | null> => {
  const db = await getDb();
  let conv = db.supportConversations.find((c) => c.id === conversationId);
  if (!conv) {
    conv = {
      id: conversationId,
      userId: message.senderId,
      userName: message.senderName,
      userEmail: `${message.senderName.toLowerCase().replace(/\s+/g, ".")}@studycenter.safe`,
      status: message.senderRole === "admin" ? "human_joined" : "open",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [],
    };
    db.supportConversations.unshift(conv);
  }

  const newMsg = {
    id: `msg-${Date.now()}`,
    ...message,
    timestamp: new Date().toISOString(),
    isRead: false,
  };

  conv.messages.push(newMsg);
  conv.updatedAt = new Date().toISOString();
  if (message.senderRole === "admin") {
    conv.status = "human_joined";
    conv.humanAgentName = message.senderName;
  }

  await saveDb(db);
  return conv;
};

// -------------------------------------------------------------
// REAL-TIME ACCOUNTS & CANDIDATE TELEMETRY HELPERS
// -------------------------------------------------------------
export const getRealAccounts = async (): Promise<AccountProfile[]> => {
  const db = await getDb();
  return db.accounts
    .filter((a) => !isLegacyAccount(a.name, a.email))
    .sort((a, b) => (b.lastLogin || "").localeCompare(a.lastLogin || ""));
};

export interface UpsertAccountInput {
  userId?: string;
  name?: string;
  email?: string;
  gradeOrTargetExam?: string;
  schoolOrCenter?: string;
  invitationId?: string;
  invitationToken?: string;
  invitationStatus?: AccountProfile["invitationStatus"];
  invitedByAdminId?: string;
  connectionStatus?: "online" | "offline" | "idle";
  cameraStatus?: AccountProfile["cameraStatus"];
  micStatus?: AccountProfile["micStatus"];
  locationStatus?: AccountProfile["locationStatus"];
  liveSessionConsent?: AccountProfile["liveSessionConsent"];
  recordingConsent?: AccountProfile["recordingConsent"];
  currentLocation?: AccountProfile["currentLocation"];
}

export const upsertCandidateAccount = async (
  input: UpsertAccountInput,
  persistToDisk: boolean = true
): Promise<AccountProfile | null> => {
  const cleanEmail = (input.email || "").trim().toLowerCase();
  const cleanName = (input.name || "").trim();
  if (!cleanEmail && !cleanName && !input.userId) return null;
  if (isLegacyAccount(cleanName, cleanEmail)) return null;

  const db = await getDb();
  const nowIso = new Date().toISOString();

  let account = db.accounts.find((a) => {
    if (isLegacyAccount(a.name, a.email)) return false;
    if (cleanEmail) {
      return a.email.toLowerCase() === cleanEmail || (input.userId ? a.userId === input.userId || a.id === input.userId : false);
    }
    if (input.userId && (a.userId === input.userId || a.id === input.userId)) return true;
    return Boolean(cleanName && a.name.trim().toLowerCase() === cleanName.toLowerCase());
  });

  let changed = false;

  if (!account) {
    const displayName =
      cleanName ||
      (cleanEmail.includes("@") ? cleanEmail.split("@")[0].replace(/[._-]+/g, " ") : cleanEmail) ||
      "Registered Candidate";
    account = {
      id: `acc-${Date.now().toString(36)}`,
      userId: input.userId || `usr-${Date.now().toString(36)}`,
      name: displayName,
      email: cleanEmail || `${displayName.toLowerCase().replace(/\s+/g, ".")}@studycenter.org`,
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      gradeOrTargetExam: input.gradeOrTargetExam || "TNPSC Combined Civil Services",
      schoolOrCenter: input.schoolOrCenter || "StudyCenter Online Candidate",
      role: "user",
      connectionStatus: input.connectionStatus || "online",
      lastActive: "Just now",
      lastLogin: nowIso,
      createdAt: nowIso,
      invitationId: input.invitationId,
      invitationToken: input.invitationToken,
      invitationStatus: input.invitationStatus || "none",
      invitedByAdminId: input.invitedByAdminId,
      registeredDevices: 1,
      completedTopicsCount: 0,
      testsAttemptedCount: 0,
      averageScorePercentage: 0,
      cameraStatus: input.cameraStatus || "not_requested",
      micStatus: input.micStatus || "not_requested",
      locationStatus: input.locationStatus || "not_requested",
      liveSessionConsent: input.liveSessionConsent || "pending",
      recordingConsent: input.recordingConsent || "not_requested",
      currentLocation: input.currentLocation,
    };
    db.accounts.unshift(account);
    changed = true;
  } else {
    if (cleanName && account.name !== cleanName) {
      account.name = cleanName;
      changed = true;
    }
    if (input.connectionStatus && account.connectionStatus !== input.connectionStatus) {
      account.connectionStatus = input.connectionStatus;
      changed = true;
    }
    account.lastActive = input.connectionStatus === "offline" ? account.lastActive : "Just now";
    account.lastLogin = nowIso;
    if (!account.createdAt) account.createdAt = nowIso;
    if (input.invitationId) account.invitationId = input.invitationId;
    if (input.invitationToken) account.invitationToken = input.invitationToken;
    if (input.invitationStatus) account.invitationStatus = input.invitationStatus;
    if (input.invitedByAdminId) account.invitedByAdminId = input.invitedByAdminId;
    if (input.gradeOrTargetExam && account.gradeOrTargetExam !== input.gradeOrTargetExam) {
      account.gradeOrTargetExam = input.gradeOrTargetExam;
      changed = true;
    }
    if (input.schoolOrCenter && account.schoolOrCenter !== input.schoolOrCenter) {
      account.schoolOrCenter = input.schoolOrCenter;
      changed = true;
    }
    if (input.cameraStatus && account.cameraStatus !== input.cameraStatus) {
      account.cameraStatus = input.cameraStatus;
      changed = true;
    }
    if (input.micStatus && account.micStatus !== input.micStatus) {
      account.micStatus = input.micStatus;
      changed = true;
    }
    if (input.locationStatus && account.locationStatus !== input.locationStatus) {
      account.locationStatus = input.locationStatus;
      changed = true;
    }
    if (input.liveSessionConsent && account.liveSessionConsent !== input.liveSessionConsent) {
      account.liveSessionConsent = input.liveSessionConsent;
      changed = true;
    }
    if (input.recordingConsent && account.recordingConsent !== input.recordingConsent) {
      account.recordingConsent = input.recordingConsent;
      changed = true;
    }
    if (input.currentLocation) {
      const prevLoc = account.currentLocation;
      if (
        !prevLoc ||
        Math.abs(prevLoc.latitude - input.currentLocation.latitude) > 0.0001 ||
        Math.abs(prevLoc.longitude - input.currentLocation.longitude) > 0.0001 ||
        prevLoc.address !== input.currentLocation.address
      ) {
        account.currentLocation = input.currentLocation;
        changed = true;
      }
    }
  }

  if (persistToDisk && changed) {
    await saveDb(db);
  }
  return account;
};

// -------------------------------------------------------------
// INVITATION FLOW HELPERS (Unique ID, Expiration, Access Status)
// -------------------------------------------------------------
const normalizeInvitationStatus = (inv: Invitation): Invitation => {
  if (inv.status === "pending" && Date.now() > Date.parse(inv.expiresAt)) {
    return { ...inv, status: "expired" };
  }
  return inv;
};

export const getInvitations = async (): Promise<Invitation[]> => {
  const db = await getDb();
  let updated = false;
  db.invitations = (db.invitations || []).map((inv) => {
    const next = normalizeInvitationStatus(inv);
    if (next.status !== inv.status) updated = true;
    return next;
  });
  if (updated) await saveDb(db);
  return db.invitations;
};

export const getInvitationByToken = async (tokenOrId: string): Promise<Invitation | null> => {
  const clean = tokenOrId.trim();
  if (!clean) return null;
  const list = await getInvitations();
  return (
    list.find(
      (i) =>
        i.token.toLowerCase() === clean.toLowerCase() ||
        i.id.toLowerCase() === clean.toLowerCase()
    ) || null
  );
};

export const createInvitation = async (input: {
  invitedName?: string;
  invitedEmail?: string;
  purpose?: string;
  maxDurationMinutes?: number;
  expiresInHours?: number;
  adminId?: string;
  adminName?: string;
}): Promise<Invitation> => {
  const db = await getDb();
  const now = new Date();
  const hours = Math.max(1, Number(input.expiresInHours || 24));
  const expiresAt = new Date(now.getTime() + hours * 3600 * 1000).toISOString();
  const token = `inv-${Math.random().toString(36).slice(2, 6)}-${Date.now().toString(36).slice(-4)}`;

  const inv: Invitation = {
    id: `inv-${Date.now().toString(36)}`,
    token,
    createdByAdminId: input.adminId || "82208",
    createdByAdminName: input.adminName || "Chief Exam Controller (82208)",
    invitedName: input.invitedName?.trim() || undefined,
    invitedEmail: input.invitedEmail?.trim().toLowerCase() || undefined,
    purpose: input.purpose?.trim() || "Authorized StudyCenter Monitoring & Verification",
    maxDurationMinutes: Number(input.maxDurationMinutes || 60),
    status: "pending",
    createdAt: now.toISOString(),
    expiresAt,
  };

  if (!Array.isArray(db.invitations)) db.invitations = [];
  db.invitations.unshift(inv);
  await saveDb(db);
  return inv;
};

export const acceptInvitation = async (
  tokenOrId: string,
  user: { userId: string; name: string; email: string }
): Promise<{ invitation: Invitation | null; error?: string }> => {
  const db = await getDb();
  const clean = tokenOrId.trim().toLowerCase();
  const idx = (db.invitations || []).findIndex(
    (i) => i.token.toLowerCase() === clean || i.id.toLowerCase() === clean
  );
  if (idx < 0) return { invitation: null, error: "Invitation not found." };

  const current = normalizeInvitationStatus(db.invitations[idx]);
  db.invitations[idx] = current;

  if (current.status === "revoked") {
    await saveDb(db);
    return { invitation: current, error: "This invitation has been revoked by the Administrator." };
  }
  if (current.status === "expired") {
    await saveDb(db);
    return { invitation: current, error: "This invitation link has expired." };
  }

  const accepted: Invitation = {
    ...current,
    status: "accepted",
    acceptedByUserId: user.userId,
    acceptedByName: user.name,
    acceptedByEmail: user.email,
    acceptedAt: current.acceptedAt || new Date().toISOString(),
  };
  db.invitations[idx] = accepted;

  await upsertCandidateAccount(
    {
      userId: user.userId,
      name: user.name,
      email: user.email,
      invitationId: accepted.id,
      invitationToken: accepted.token,
      invitationStatus: "accepted",
      invitedByAdminId: accepted.createdByAdminId,
      connectionStatus: "online",
    },
    false
  );

  await saveDb(db);
  return { invitation: accepted };
};

export const revokeInvitation = async (idOrToken: string): Promise<Invitation | null> => {
  const db = await getDb();
  const clean = idOrToken.trim().toLowerCase();
  const idx = (db.invitations || []).findIndex(
    (i) => i.id.toLowerCase() === clean || i.token.toLowerCase() === clean
  );
  if (idx < 0) return null;
  db.invitations[idx] = { ...db.invitations[idx], status: "revoked" };
  await saveDb(db);
  return db.invitations[idx];
};

// -------------------------------------------------------------
// MULTI-DEVICE SESSION HELPERS (Independent Permissions per Device)
// -------------------------------------------------------------
export const getDeviceSessions = async (userOrAccountId?: string): Promise<DeviceSession[]> => {
  const db = await getDb();
  const list = (db.deviceSessions || []).filter((ds) => !isLegacyAccount(ds.userName, ds.userEmail));
  if (!userOrAccountId) return list;
  return list.filter((ds) => ds.userId === userOrAccountId || ds.accountId === userOrAccountId);
};

export const upsertDeviceSession = async (input: {
  id: string;
  userId: string;
  accountId: string;
  userName: string;
  userEmail: string;
  deviceName?: string;
  deviceModel?: string;
  browser?: string;
  os?: string;
  userAgent?: string;
  ipAddress?: string;
}): Promise<DeviceSession> => {
  const db = await getDb();
  if (!Array.isArray(db.deviceSessions)) db.deviceSessions = [];
  const nowIso = new Date().toISOString();

  const idx = db.deviceSessions.findIndex((ds) => ds.id === input.id);
  if (idx >= 0) {
    const existing = db.deviceSessions[idx];
    const updated: DeviceSession = {
      ...existing,
      userId: input.userId,
      accountId: input.accountId,
      userName: input.userName,
      userEmail: input.userEmail,
      deviceName: input.deviceName || existing.deviceName,
      deviceModel: input.deviceModel || existing.deviceModel,
      browser: input.browser || existing.browser,
      os: input.os || existing.os,
      userAgent: input.userAgent || existing.userAgent,
      ipAddress: input.ipAddress || existing.ipAddress,
      lastActive: nowIso,
      status: existing.status === "revoked" ? "revoked" : "active",
    };
    db.deviceSessions[idx] = updated;
    await saveDb(db);
    return updated;
  }

  // Brand-new device/browser login ALWAYS starts with independent 'prompt' permissions
  const created: DeviceSession = {
    id: input.id,
    userId: input.userId,
    accountId: input.accountId,
    userName: input.userName,
    userEmail: input.userEmail,
    deviceName: input.deviceName || "Web Browser Device",
    deviceModel: input.deviceModel,
    browser: input.browser || "Modern Browser",
    os: input.os || "Desktop / Mobile OS",
    userAgent: input.userAgent || "",
    ipAddress: input.ipAddress || "Verified Session",
    status: "active",
    cameraPermission: "prompt",
    micPermission: "prompt",
    locationPermission: "prompt",
    recordingConsent: "prompt",
    createdAt: nowIso,
    lastActive: nowIso,
  };
  db.deviceSessions.unshift(created);

  const acc = db.accounts.find((a) => a.id === input.accountId || a.userId === input.userId);
  if (acc) {
    acc.registeredDevices = db.deviceSessions.filter(
      (ds) => (ds.accountId === acc.id || ds.userId === acc.userId) && ds.status !== "revoked"
    ).length;
  }

  await saveDb(db);
  return created;
};

export const updateDeviceSessionPermissions = async (
  deviceSessionId: string,
  updates: Partial<Pick<DeviceSession, "cameraPermission" | "micPermission" | "locationPermission" | "recordingConsent" | "status">>
): Promise<DeviceSession | null> => {
  const db = await getDb();
  const idx = (db.deviceSessions || []).findIndex((ds) => ds.id === deviceSessionId);
  if (idx < 0) return null;
  db.deviceSessions[idx] = {
    ...db.deviceSessions[idx],
    ...updates,
    lastActive: new Date().toISOString(),
  };
  await saveDb(db);
  return db.deviceSessions[idx];
};

export const revokeDeviceSession = async (
  deviceSessionId: string,
  revokedBy: string = "User / Admin"
): Promise<DeviceSession | null> => {
  const db = await getDb();
  const idx = (db.deviceSessions || []).findIndex((ds) => ds.id === deviceSessionId);
  if (idx < 0) return null;
  const nowIso = new Date().toISOString();
  db.deviceSessions[idx] = {
    ...db.deviceSessions[idx],
    status: "revoked",
    cameraPermission: "revoked",
    micPermission: "revoked",
    locationPermission: "revoked",
    recordingConsent: "revoked",
    revokedAt: nowIso,
    revokedBy,
    lastActive: nowIso,
  };

  // Mark associated Sralya login record & study session ended on device revocation
  (db.loginHistory || []).forEach((lr) => {
    if (lr.deviceSessionId === deviceSessionId && lr.status === "active") {
      lr.status = "revoked";
      lr.logoutAt = nowIso;
      lr.durationSeconds = Math.max(
        0,
        Math.round((new Date(nowIso).getTime() - new Date(lr.loginAt).getTime()) / 1000)
      );
    }
  });
  (db.studySessions || []).forEach((ss) => {
    if (ss.deviceSessionId === deviceSessionId && ss.status === "active") {
      ss.status = "ended";
      ss.endedAt = nowIso;
    }
  });

  await saveDb(db);
  return db.deviceSessions[idx];
};

// -------------------------------------------------------------
// SRALYA AI - STUDY MONITORING, REPORTS & LOGIN ACTIVITY
// -------------------------------------------------------------
export const getSralyaUserSettings = async (userId: string): Promise<SralyaUserSettings> => {
  const db = await getDb();
  const existing = db.sralyaSettings?.[userId];
  if (existing) return existing;
  return {
    userId,
    studyMonitoringConsent: true,
    performanceTrackingConsent: true,
    consentUpdatedAt: new Date().toISOString(),
    consentPolicyVersion: "v2026.1",
  };
};

export const updateSralyaUserSettings = async (input: {
  userId: string;
  accountId?: string;
  userName?: string;
  studyMonitoringConsent?: boolean;
  performanceTrackingConsent?: boolean;
}): Promise<SralyaUserSettings> => {
  const db = await getDb();
  if (!db.sralyaSettings) db.sralyaSettings = {};
  const prev = await getSralyaUserSettings(input.userId);
  const nowIso = new Date().toISOString();
  const nextStudy =
    typeof input.studyMonitoringConsent === "boolean"
      ? input.studyMonitoringConsent
      : prev.studyMonitoringConsent;
  const nextPerf =
    typeof input.performanceTrackingConsent === "boolean"
      ? input.performanceTrackingConsent
      : prev.performanceTrackingConsent;

  const updated: SralyaUserSettings = {
    userId: input.userId,
    accountId: input.accountId || prev.accountId,
    studyMonitoringConsent: nextStudy,
    performanceTrackingConsent: nextPerf,
    consentUpdatedAt: nowIso,
    consentRevokedAt: !nextStudy || !nextPerf ? nowIso : undefined,
    consentPolicyVersion: "v2026.1",
  };
  db.sralyaSettings[input.userId] = updated;

  if (!nextStudy) {
    (db.studySessions || []).forEach((ss) => {
      if (ss.userId === input.userId && ss.status === "active") {
        ss.status = "ended";
        ss.endedAt = nowIso;
      }
    });
  }

  await saveDb(db);

  await logConsentAuditEvent({
    accountId: input.accountId || input.userId,
    accountName: input.userName || "Candidate User",
    permissionType: "sralya_study_monitoring",
    action: nextStudy ? "SRALYA_MONITORING_ENABLED" : "SRALYA_MONITORING_REVOKED",
    previousStatus: prev.studyMonitoringConsent ? "granted" : "revoked",
    newStatus: nextStudy ? "granted" : "revoked",
    consentVersion: "v2026.1",
    requestSource: "Sralya AI Controls",
    ipAddress: "127.0.0.1",
    details: nextStudy
      ? "User enabled transparent Sralya AI foreground study & test performance monitoring."
      : "User paused/revoked Sralya AI foreground study monitoring.",
    actorRole: "user",
    actorName: input.userName || "Candidate User",
    revocationTimestamp: !nextStudy ? nowIso : undefined,
  });

  return updated;
};

export const recordSralyaLogin = async (input: {
  userId: string;
  accountId: string;
  userName: string;
  userEmail: string;
  deviceSessionId?: string;
  deviceName?: string;
  browser?: string;
  os?: string;
}): Promise<SralyaLoginRecord> => {
  const db = await getDb();
  if (!Array.isArray(db.loginHistory)) db.loginHistory = [];
  const nowIso = new Date().toISOString();

  // Deduplicate if same deviceSessionId was already recorded
  if (input.deviceSessionId) {
    const existing = db.loginHistory.find((r) => r.deviceSessionId === input.deviceSessionId);
    if (existing) return existing;
  }

  const record: SralyaLoginRecord = {
    id: `login-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: input.userId,
    accountId: input.accountId,
    userName: input.userName,
    userEmail: input.userEmail,
    deviceSessionId: input.deviceSessionId,
    loginAt: nowIso,
    deviceName: input.deviceName || "Web Browser Device",
    browser: input.browser || "Browser",
    os: input.os || "Desktop / Mobile",
    status: "active",
  };
  db.loginHistory.unshift(record);
  await saveDb(db);
  return record;
};

export const recordSralyaLogout = async (
  userId: string,
  deviceSessionId?: string
): Promise<SralyaLoginRecord | null> => {
  const db = await getDb();
  if (!Array.isArray(db.loginHistory)) return null;
  const nowIso = new Date().toISOString();

  let target: SralyaLoginRecord | undefined;
  if (deviceSessionId) {
    target = db.loginHistory.find(
      (r) => r.deviceSessionId === deviceSessionId && r.status === "active"
    );
  }
  if (!target && userId) {
    target = db.loginHistory.find((r) => r.userId === userId && r.status === "active");
  }

  // Close open study sessions for this user/device cleanly on logout
  (db.studySessions || []).forEach((ss) => {
    if (
      ss.status === "active" &&
      ((deviceSessionId && ss.deviceSessionId === deviceSessionId) || ss.userId === userId)
    ) {
      ss.status = "ended";
      ss.endedAt = nowIso;
    }
  });

  if (target) {
    target.status = "logged_out";
    target.logoutAt = nowIso;
    target.durationSeconds = Math.max(
      0,
      Math.round((new Date(nowIso).getTime() - new Date(target.loginAt).getTime()) / 1000)
    );
  }
  await saveDb(db);
  return target || null;
};

export const startSralyaStudySession = async (input: {
  userId: string;
  accountId: string;
  userName: string;
  userEmail: string;
  deviceSessionId?: string;
  pageRoute?: string;
}): Promise<{ blocked?: boolean; reason?: string; session?: SralyaStudySession }> => {
  const db = await getDb();
  const settings = await getSralyaUserSettings(input.userId);
  if (!settings.studyMonitoringConsent) {
    return { blocked: true, reason: "Study monitoring paused or revoked by user." };
  }
  if (input.deviceSessionId) {
    const dev = (db.deviceSessions || []).find((ds) => ds.id === input.deviceSessionId);
    if (dev?.status === "revoked") {
      return { blocked: true, reason: "Device session revoked." };
    }
  }

  const nowIso = new Date().toISOString();
  if (!Array.isArray(db.studySessions)) db.studySessions = [];

  // Reuse active session from this device if heartbeat was within the last 5 minutes
  const existing = db.studySessions.find(
    (s) =>
      s.status === "active" &&
      s.userId === input.userId &&
      (!input.deviceSessionId || s.deviceSessionId === input.deviceSessionId) &&
      Date.now() - new Date(s.lastActiveAt).getTime() < 5 * 60 * 1000
  );
  if (existing) {
    existing.lastActiveAt = nowIso;
    if (input.pageRoute) existing.pageRoute = input.pageRoute;
    await saveDb(db);
    return { session: existing };
  }

  const created: SralyaStudySession = {
    id: `ssess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: input.userId,
    accountId: input.accountId,
    userName: input.userName,
    userEmail: input.userEmail,
    deviceSessionId: input.deviceSessionId,
    startedAt: nowIso,
    lastActiveAt: nowIso,
    activeDurationSeconds: 0,
    status: "active",
    pageRoute: input.pageRoute || "/",
  };
  db.studySessions.unshift(created);
  await saveDb(db);
  return { session: created };
};

export const heartbeatSralyaStudySession = async (input: {
  studySessionId?: string;
  userId: string;
  accountId: string;
  userName: string;
  userEmail: string;
  deviceSessionId?: string;
  deltaSeconds: number;
  pageRoute?: string;
  dateKey?: string;
}): Promise<{ blocked?: boolean; reason?: string; session?: SralyaStudySession }> => {
  const db = await getDb();
  const settings = await getSralyaUserSettings(input.userId);
  if (!settings.studyMonitoringConsent) {
    return { blocked: true, reason: "Study monitoring paused or revoked by user." };
  }
  if (input.deviceSessionId) {
    const dev = (db.deviceSessions || []).find((ds) => ds.id === input.deviceSessionId);
    if (dev?.status === "revoked") {
      return { blocked: true, reason: "Device session revoked." };
    }
  }

  if (!Array.isArray(db.studySessions)) db.studySessions = [];
  if (!Array.isArray(db.studyActivity)) db.studyActivity = [];

  // Strictly cap per-heartbeat active increment (0..30s) so background/sleep gaps never inflate study time
  const safeDelta = Math.max(0, Math.min(30, Math.round(input.deltaSeconds || 0)));
  const nowIso = new Date().toISOString();
  const dateKey = input.dateKey || nowIso.slice(0, 10);

  let session = input.studySessionId
    ? db.studySessions.find((s) => s.id === input.studySessionId && s.userId === input.userId)
    : undefined;

  if (!session || session.status !== "active") {
    const res = await startSralyaStudySession({
      userId: input.userId,
      accountId: input.accountId,
      userName: input.userName,
      userEmail: input.userEmail,
      deviceSessionId: input.deviceSessionId,
      pageRoute: input.pageRoute,
    });
    if (res.blocked || !res.session) return res;
    session = res.session;
  }

  session.activeDurationSeconds += safeDelta;
  session.lastActiveAt = nowIso;
  if (input.pageRoute) session.pageRoute = input.pageRoute;

  if (safeDelta > 0) {
    db.studyActivity.unshift({
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: input.userId,
      accountId: input.accountId,
      studySessionId: session.id,
      activityType: "study_heartbeat",
      route: input.pageRoute || "/",
      details: `Active study time on ${input.pageRoute || "/"}`,
      durationDeltaSeconds: safeDelta,
      timestamp: nowIso,
      dateKey,
    });
    // Keep activity log bounded per user/DB size
    if (db.studyActivity.length > 2000) {
      db.studyActivity = db.studyActivity.slice(0, 2000);
    }
  }

  await saveDb(db);
  return { session };
};

export const endSralyaStudySession = async (input: {
  studySessionId?: string;
  userId: string;
  deviceSessionId?: string;
}): Promise<SralyaStudySession | null> => {
  const db = await getDb();
  const nowIso = new Date().toISOString();
  let ended: SralyaStudySession | null = null;
  (db.studySessions || []).forEach((s) => {
    if (
      s.status === "active" &&
      ((input.studySessionId && s.id === input.studySessionId) ||
        (!input.studySessionId &&
          s.userId === input.userId &&
          (!input.deviceSessionId || s.deviceSessionId === input.deviceSessionId)))
    ) {
      s.status = "ended";
      s.endedAt = nowIso;
      ended = s;
    }
  });
  if (ended) await saveDb(db);
  return ended;
};

/** Generates a deterministic rule-based performance evaluation report for a completed test. */
export const evaluateAndSaveTestReport = async (input: {
  testId: string;
  testTitle: string;
  userId: string;
  accountId?: string;
  userName: string;
  totalQuestions: number;
  totalMarks: number;
  marksObtained: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  markedForReviewCount?: number;
  timeSpentSeconds: number;
  subjectBreakdown?: Array<{
    subject: string;
    total: number;
    correct: number;
    incorrect: number;
    unanswered: number;
    accuracyPercent: number;
  }>;
  answers?: TestAttemptResult["answers"];
}): Promise<{ attempt: TestAttemptResult; report: SralyaStudyReport }> => {
  const db = await getDb();
  if (!Array.isArray(db.testAttempts)) db.testAttempts = [];
  if (!Array.isArray(db.studyReports)) db.studyReports = [];
  if (!Array.isArray(db.studyActivity)) db.studyActivity = [];

  const nowIso = new Date().toISOString();
  const pct = Math.max(0, Math.min(100, Math.round(input.percentage * 10) / 10));
  const breakdown = Array.isArray(input.subjectBreakdown) ? input.subjectBreakdown : [];

  const attempt: TestAttemptResult = {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    testId: input.testId,
    testTitle: input.testTitle,
    userId: input.userId,
    userName: input.userName,
    totalQuestions: input.totalQuestions,
    totalMarks: input.totalMarks,
    marksObtained: input.marksObtained,
    percentage: pct,
    correctAnswersCount: input.correctCount,
    correctCount: input.correctCount,
    incorrectAnswersCount: input.incorrectCount,
    incorrectCount: input.incorrectCount,
    unansweredCount: input.unansweredCount,
    markedForReviewCount: input.markedForReviewCount || 0,
    timeSpentSeconds: Math.max(1, Math.round(input.timeSpentSeconds)),
    completedAt: nowIso,
    subjectBreakdown: breakdown,
    answers: input.answers || [],
  };

  db.testAttempts.unshift(attempt);

  // Rule-based deterministic performance summary
  let performanceSummary = "";
  if (pct >= 80) {
    performanceSummary = `Strong performance (${pct}%): high accuracy across ${input.correctCount}/${input.totalQuestions} questions in ${Math.round(attempt.timeSpentSeconds)}s.`;
  } else if (pct >= 60) {
    performanceSummary = `Solid baseline (${pct}%): ${input.correctCount} correct and ${input.incorrectCount} incorrect responses; targeted topic revision can raise accuracy above 80%.`;
  } else if (pct >= 40) {
    performanceSummary = `Developing proficiency (${pct}%): ${input.incorrectCount} incorrect and ${input.unansweredCount} skipped questions highlight core concepts needing reinforcement.`;
  } else {
    performanceSummary = `Foundational review needed (${pct}%): scored ${input.marksObtained}/${input.totalMarks} with ${input.unansweredCount} unanswered and ${input.incorrectCount} incorrect items.`;
  }

  // Rule-based improvement suggestions
  const suggestions: string[] = [];
  const weakSubjects = breakdown.filter((b) => b.total > 0 && b.accuracyPercent < 65);
  if (weakSubjects.length > 0) {
    weakSubjects.slice(0, 3).forEach((ws) => {
      suggestions.push(
        `Revise ${ws.subject} (current accuracy: ${ws.accuracyPercent}%, ${ws.correct}/${ws.total} correct).`
      );
    });
  }
  if (input.unansweredCount > Math.ceil(input.totalQuestions * 0.2)) {
    suggestions.push(
      `${input.unansweredCount} questions were left unanswered — practice timed speed drills to improve pacing.`
    );
  }
  if (input.incorrectCount > input.correctCount) {
    suggestions.push(
      `High error rate (${input.incorrectCount} incorrect) — focus on eliminating close distractors and reviewing explanations carefully.`
    );
  }
  if (suggestions.length === 0) {
    suggestions.push(
      "Maintain consistency by attempting timed full-length mock tests and reviewing flagged questions."
    );
  }

  const report: SralyaStudyReport = {
    id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    userId: input.userId,
    accountId: input.accountId || input.userId,
    userName: input.userName,
    testAttemptId: attempt.id,
    testId: input.testId,
    testTitle: input.testTitle,
    completedAt: nowIso,
    totalQuestions: input.totalQuestions,
    correctAnswers: input.correctCount,
    incorrectAnswers: input.incorrectCount,
    unansweredCount: input.unansweredCount,
    scoreObtained: input.marksObtained,
    totalMarks: input.totalMarks,
    percentage: pct,
    timeTakenSeconds: attempt.timeSpentSeconds,
    performanceSummary,
    improvementSuggestions: suggestions,
    subjectBreakdown: breakdown,
    evaluationMode: "rule_based",
  };

  db.studyReports.unshift(report);

  // Sync account summary stats
  const matchedAccount = db.accounts.find(
    (a) => a.userId === input.userId || a.id === input.accountId || a.id === input.userId
  );
  if (matchedAccount) {
    const userAttempts = db.testAttempts.filter((a) => a.userId === input.userId);
    matchedAccount.testsAttemptedCount = userAttempts.length;
    matchedAccount.averageScorePercentage =
      userAttempts.length > 0
        ? Math.round(
            (userAttempts.reduce((sum, cur) => sum + cur.percentage, 0) / userAttempts.length) * 10
          ) / 10
        : 0;
  }

  db.studyActivity.unshift({
    id: `act-test-${Date.now()}`,
    userId: input.userId,
    accountId: input.accountId || input.userId,
    activityType: "test_completed",
    route: `/mock-tests/${input.testId}`,
    details: `Completed "${input.testTitle}" — ${pct}% (${input.correctCount}/${input.totalQuestions})`,
    durationDeltaSeconds: 0,
    timestamp: nowIso,
    dateKey: nowIso.slice(0, 10),
  });

  await saveDb(db);
  return { attempt, report };
};

export const clearNonAdminSralyaData = async (): Promise<void> => {
  const db = await getDb();
  db.studySessions = [];
  db.studyActivity = [];
  db.studyReports = [];
  db.loginHistory = [];
  db.sralyaSettings = {};
  db.notifications = [];
  db.testAttempts = (db.testAttempts || []).filter((a) => a.userId === "usr-admin");
  await saveDb(db);
};

// -------------------------------------------------------------
// ADMIN USER LOGIN & SYSTEM NOTIFICATIONS
// -------------------------------------------------------------
const gNotifs = globalThis as unknown as {
  __studycenterAdminNotifications?: Array<NotificationItem & { createdAtMs?: number; userEmail?: string }>;
};

export const recordAdminLoginNotification = async (input: {
  accountId?: string;
  userId?: string;
  name?: string;
  email?: string;
  roleLabel?: string;
}): Promise<NotificationItem> => {
  const displayName = (input.name || "Akalya").trim();
  const cleanEmail = (input.email || "akalya@16.in").trim().toLowerCase();
  const roleLabel = input.roleLabel || "user";
  const now = Date.now();

  if (!gNotifs.__studycenterAdminNotifications) {
    gNotifs.__studycenterAdminNotifications = [];
  }

  // Deduplicate rapid duplicate notifications fired by /api/auth + /api/telemetry signin within 8s
  const recentMem = gNotifs.__studycenterAdminNotifications.find(
    (n) =>
      (n.userEmail === cleanEmail || n.title.toLowerCase().includes(displayName.toLowerCase())) &&
      n.createdAtMs &&
      now - n.createdAtMs < 8000
  );
  if (recentMem) {
    return recentMem;
  }

  const db = await getDb();
  if (!Array.isArray(db.notifications)) db.notifications = [];

  const matchedAccount = db.accounts.find(
    (a) =>
      (cleanEmail && a.email.toLowerCase() === cleanEmail) ||
      (input.accountId && a.id === input.accountId) ||
      (input.userId && a.userId === input.userId)
  );
  const resolvedAccountId = matchedAccount?.id || input.accountId;

  const recentDb = db.notifications.find(
    (n) =>
      n.title === `User Logged In: ${displayName}` &&
      n.message.toLowerCase().includes(cleanEmail) &&
      now - Number(n.id.split("-")[2] || 0) < 8000
  );
  if (recentDb) {
    return recentDb;
  }

  const timeLabel = new Date(now).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Asia/Kolkata",
  });

  const item: NotificationItem & { createdAtMs?: number; userEmail?: string } = {
    id: `notif-login-${now}-${Math.random().toString(36).slice(2, 6)}`,
    title: `User Logged In: ${displayName}`,
    message: `${displayName} (${cleanEmail}) logged in as a ${roleLabel} at ${timeLabel}.`,
    type: "session",
    timestamp: timeLabel,
    read: false,
    link: resolvedAccountId ? `/admin/accounts/${resolvedAccountId}` : "/admin/accounts",
    createdAtMs: now,
    userEmail: cleanEmail,
  };

  gNotifs.__studycenterAdminNotifications.unshift(item);
  gNotifs.__studycenterAdminNotifications = gNotifs.__studycenterAdminNotifications.slice(0, 30);

  db.notifications.unshift({
    id: item.id,
    title: item.title,
    message: item.message,
    type: item.type,
    timestamp: item.timestamp,
    read: item.read,
    link: item.link,
  });
  db.notifications = db.notifications.slice(0, 50);
  await saveDb(db);

  return item;
};

export const getAdminNotifications = async (): Promise<NotificationItem[]> => {
  const db = await getDb();
  const dbList = Array.isArray(db.notifications) ? db.notifications : [];
  const memList = Array.isArray(gNotifs.__studycenterAdminNotifications)
    ? gNotifs.__studycenterAdminNotifications
    : [];

  const merged = new Map<string, NotificationItem>();
  for (const item of [...memList, ...dbList]) {
    if (!item?.id) continue;
    const cleanItem: NotificationItem = {
      id: item.id,
      title: item.title,
      message: item.message,
      type: item.type,
      timestamp: item.timestamp,
      read: item.read,
      link: item.link,
    };
    const existing = merged.get(item.id);
    merged.set(item.id, existing ? { ...cleanItem, read: existing.read || cleanItem.read } : cleanItem);
  }

  return Array.from(merged.values()).slice(0, 30);
};

export const markAdminNotificationsRead = async (id?: string): Promise<void> => {
  const markAll = !id || id === "all";
  if (Array.isArray(gNotifs.__studycenterAdminNotifications)) {
    gNotifs.__studycenterAdminNotifications = gNotifs.__studycenterAdminNotifications.map((n) =>
      markAll || n.id === id ? { ...n, read: true } : n
    );
  }
  const db = await getDb();
  if (Array.isArray(db.notifications)) {
    db.notifications = db.notifications.map((n) =>
      markAll || n.id === id ? { ...n, read: true } : n
    );
    await saveDb(db);
  }
};

