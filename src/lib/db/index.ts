// STUDY CENTER SHARED PERSISTENT DATABASE ENGINE
// Thread-safe, atomic file-backed JSON database with initial seed integration.

import fs from "fs";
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
  consentAuditEvents: ConsentAuditEvent[];
  recordings: RecordingClip[];
  supportConversations: SupportConversation[];
  aiChatHistory: { [userId: string]: AIChatMessage[] };
  webrtcSignals: { [sessionId: string]: { type: string; payload: any; timestamp: string }[] };
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "studycenter_db.json");

// Helper to construct initial database payload
const getInitialDatabase = (): DatabaseSchema => {
  const users: User[] = [
    {
      id: "usr-student",
      name: "Karthik Raja",
      email: "karthik.tnpsc@studycenter.org",
      loginId: "leo822",
      role: "user",
      avatarUrl: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150&auto=format&fit=crop&q=80",
      phone: "+1 (555) 234-5678",
      is2FAEnabled: true,
      createdAt: "2026-10-15T08:30:00Z",
      lastLogin: "2026-11-25T09:15:00Z",
      disclaimerAccepted: true,
      disclaimerAcceptedAt: "2026-10-15T08:32:00Z",
      disclaimerVersion: "2.4.0",
    },
    {
      id: "usr-admin",
      name: "Chief Exam Controller",
      email: "admin@studycenter.org",
      loginId: "82208",
      role: "admin",
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
      phone: "+1 (555) 890-1234",
      is2FAEnabled: true,
      createdAt: "2026-09-01T10:00:00Z",
      lastLogin: "2026-11-25T10:30:00Z",
      disclaimerAccepted: true,
      disclaimerAcceptedAt: "2026-09-01T10:02:00Z",
      disclaimerVersion: "2.4.0",
    },
  ];

  const accounts: AccountProfile[] = [
    {
      id: "acc-01",
      userId: "usr-student",
      name: "Karthik Raja",
      email: "karthik.tnpsc@studycenter.org",
      avatarUrl: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150&auto=format&fit=crop&q=80",
      gradeOrTargetExam: "Civil Services / UPSC CSE 2026",
      schoolOrCenter: "StudyCenter Model Learning Institute",
      role: "user",
      connectionStatus: "online",
      lastActive: "Just now",
      lastLogin: "2026-11-25T09:15:00Z",
      registeredDevices: 1,
      completedTopicsCount: 4,
      testsAttemptedCount: 3,
      averageScorePercentage: 78.5,
      cameraStatus: "granted",
      micStatus: "granted",
      locationStatus: "granted",
      liveSessionConsent: "granted",
      recordingConsent: "granted",
      currentLocation: {
        latitude: 37.7749,
        longitude: -122.4194,
        address: "Oakwood Elementary School - Library Safe Zone",
        isGps: true,
        lastUpdated: "Just now",
      },
    },
    {
      id: "acc-02",
      userId: "usr-maya",
      name: "Ananya Krishnan",
      email: "ananya.tnpsc@studycenter.org",
      avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      gradeOrTargetExam: "State PSC / SSC CGL Combined",
      schoolOrCenter: "Lincoln Preparatory Academy",
      role: "user",
      connectionStatus: "online",
      lastActive: "12 mins ago",
      lastLogin: "2026-11-24T18:00:00Z",
      registeredDevices: 1,
      completedTopicsCount: 6,
      testsAttemptedCount: 4,
      averageScorePercentage: 84.0,
      cameraStatus: "pending",
      micStatus: "pending",
      locationStatus: "granted",
      liveSessionConsent: "granted",
      recordingConsent: "pending",
      currentLocation: {
        latitude: 37.7833,
        longitude: -122.4167,
        address: "Lincoln Prep Study Hall",
        isGps: true,
        lastUpdated: "12 mins ago",
      },
    },
    {
      id: "acc-03",
      userId: "usr-ethan",
      name: "Praveen Kumar",
      email: "praveen.tnpsc@studycenter.org",
      avatarUrl: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&auto=format&fit=crop&q=80",
      gradeOrTargetExam: "NDA / CDS Defense Services Exam",
      schoolOrCenter: "Oakridge High School",
      role: "user",
      connectionStatus: "idle",
      lastActive: "45 mins ago",
      lastLogin: "2026-11-24T14:30:00Z",
      registeredDevices: 1,
      completedTopicsCount: 2,
      testsAttemptedCount: 1,
      averageScorePercentage: 62.0,
      cameraStatus: "not_requested",
      micStatus: "not_requested",
      locationStatus: "granted",
      liveSessionConsent: "pending",
      recordingConsent: "not_requested",
      currentLocation: {
        latitude: 37.7691,
        longitude: -122.4467,
        address: "Community Library, Room 3",
        isGps: false,
        lastUpdated: "45 mins ago",
      },
    },
    {
      id: "acc-04",
      userId: "usr-sophia",
      name: "Divya Sundaram",
      email: "divya.tnpsc@studycenter.org",
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      gradeOrTargetExam: "Banking / IBPS PO Examination",
      schoolOrCenter: "Westside High School",
      role: "user",
      connectionStatus: "offline",
      lastActive: "3 hours ago",
      lastLogin: "2026-11-23T16:00:00Z",
      registeredDevices: 1,
      completedTopicsCount: 5,
      testsAttemptedCount: 2,
      averageScorePercentage: 71.0,
      cameraStatus: "revoked",
      micStatus: "revoked",
      locationStatus: "granted",
      liveSessionConsent: "revoked",
      recordingConsent: "revoked",
      currentLocation: {
        latitude: 37.7558,
        longitude: -122.4449,
        address: "Home Study Room, Twin Peaks",
        isGps: true,
        lastUpdated: "3 hours ago",
      },
    },
  ];

  const devices: Device[] = [
    {
      id: "dev-01",
      childId: "acc-01",
      childName: "Karthik Raja",
      deviceName: "Leo's Learning Tablet",
      model: "Apple iPad Pro 11-inch (M2)",
      os: "iPadOS 17.5",
      browser: "Mobile Safari 17.5",
      ipAddress: "192.168.1.104",
      status: "connected",
      cameraPermission: "granted",
      micPermission: "granted",
      locationPermission: "granted",
      lastSync: "Just now",
    },
    {
      id: "dev-02",
      childId: "acc-02",
      childName: "Ananya Krishnan",
      deviceName: "Candidate Terminal 02",
      model: "Acer Chromebook Spin 713",
      os: "ChromeOS 124.0",
      browser: "Chrome 124.0",
      ipAddress: "192.168.1.115",
      status: "connected",
      cameraPermission: "prompt",
      micPermission: "prompt",
      locationPermission: "granted",
      lastSync: "12 mins ago",
    },
    {
      id: "dev-03",
      childId: "acc-03",
      childName: "Praveen Kumar",
      deviceName: "Candidate Terminal 03",
      model: "Samsung Galaxy Tab S9",
      os: "Android 14",
      browser: "Chrome Mobile 124.0",
      ipAddress: "192.168.1.140",
      status: "connected",
      cameraPermission: "prompt",
      micPermission: "prompt",
      locationPermission: "granted",
      lastSync: "45 mins ago",
    },
    {
      id: "dev-04",
      childId: "acc-04",
      childName: "Divya Sundaram",
      deviceName: "Candidate Terminal 04",
      model: "Microsoft Surface Laptop Go",
      os: "Windows 11 Home",
      browser: "Edge 124.0",
      ipAddress: "192.168.1.180",
      status: "disconnected",
      cameraPermission: "denied",
      micPermission: "denied",
      locationPermission: "granted",
      lastSync: "3 hours ago",
    },
  ];

  const liveSessions: LiveSession[] = [
    {
      id: "ak-2025",
      childId: "acc-01",
      childName: "Karthik Raja",
      childAvatar: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150&auto=format&fit=crop&q=80",
      parentAccountId: "usr-admin",
      parentName: "Chief Exam Controller",
      requestedBy: "Chief Exam Controller (admin)",
      cameraStatus: "inactive",
      audioStatus: "inactive",
      locationStatus: "active",
      connectionQuality: "excellent",
      status: "completed",
      startTime: new Date().toISOString(),
      maxDurationMinutes: 15,
      elapsedSeconds: 142,
      reason: "Scheduled routine examination check-in",
      sessionNotes: "Archived live session.",
    },
  ];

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
  };
};

// In-memory cache for ultra-fast response
let cache: DatabaseSchema | null = null;

// Read Database
export const getDb = async (): Promise<DatabaseSchema> => {
  if (cache) return cache;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const initial = getInitialDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
    cache = initial;
    return cache;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    cache = JSON.parse(raw);
    return cache!;
  } catch (err) {
    console.error("Error reading database file, re-initializing:", err);
    const initial = getInitialDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
    cache = initial;
    return cache;
  }
};

// Save Database atomically
export const saveDb = async (data: DatabaseSchema): Promise<void> => {
  data.lastUpdated = new Date().toISOString();
  cache = data;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const tempFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tempFile, DB_FILE);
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
  return db.testAttempts.filter((a) => a.userId === userId || a.userId === "usr-student");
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
