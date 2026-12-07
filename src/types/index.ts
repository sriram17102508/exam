// STUDY CENTER SYSTEM TYPES & SCHEMAS
// Comprehensive Exam Preparation & Student Safety Platform

export type UserRole = 'user' | 'admin' | 'parent' | 'operator' | 'super_admin';

export interface User {
  id: string;
  name: string;
  email: string;
  loginId?: string;
  role: UserRole;
  avatarUrl?: string;
  phone?: string;
  is2FAEnabled: boolean;
  createdAt: string;
  lastLogin?: string;
  disclaimerAccepted?: boolean;
  disclaimerAcceptedAt?: string;
  disclaimerVersion?: string;
}

export interface AccountProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  avatarUrl: string;
  gradeOrTargetExam: string;
  schoolOrCenter: string;
  role: UserRole;
  connectionStatus: 'online' | 'offline' | 'idle';
  lastActive: string;
  lastLogin: string;
  createdAt?: string;
  invitationId?: string;
  invitationToken?: string;
  invitationStatus?: 'none' | 'pending' | 'accepted' | 'expired' | 'revoked';
  invitedByAdminId?: string;
  registeredDevices: number;
  completedTopicsCount: number;
  testsAttemptedCount: number;
  averageScorePercentage: number;
  cameraStatus: 'granted' | 'denied' | 'pending' | 'revoked' | 'not_requested';
  micStatus: 'granted' | 'denied' | 'pending' | 'revoked' | 'not_requested';
  locationStatus: 'granted' | 'denied' | 'pending' | 'revoked' | 'not_requested';
  liveSessionConsent: 'granted' | 'denied' | 'pending' | 'revoked' | 'not_requested';
  recordingConsent: 'granted' | 'denied' | 'pending' | 'revoked' | 'not_requested';
  currentLocation?: {
    latitude: number;
    longitude: number;
    address: string;
    isGps: boolean;
    lastUpdated: string;
  };
}

export interface Invitation {
  id: string;
  token: string;
  createdByAdminId: string;
  createdByAdminName: string;
  invitedName?: string;
  invitedEmail?: string;
  purpose: string;
  maxDurationMinutes: number;
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  createdAt: string;
  expiresAt: string;
  acceptedByUserId?: string;
  acceptedByName?: string;
  acceptedByEmail?: string;
  acceptedAt?: string;
}

export interface DeviceSession {
  id: string;
  userId: string;
  accountId: string;
  userName: string;
  userEmail: string;
  deviceName: string;
  browser: string;
  os: string;
  userAgent: string;
  ipAddress?: string;
  deviceModel?: string;
  status: 'active' | 'revoked' | 'signed_out';
  cameraPermission: 'granted' | 'denied' | 'prompt' | 'revoked';
  micPermission: 'granted' | 'denied' | 'prompt' | 'revoked';
  locationPermission: 'granted' | 'denied' | 'prompt' | 'revoked';
  recordingConsent: 'granted' | 'denied' | 'prompt' | 'revoked';
  createdAt: string;
  lastActive: string;
  revokedAt?: string;
  revokedBy?: string;
}

// Backward compatibility alias for Child
export type Child = {
  id: string;
  name: string;
  age: number;
  avatarUrl: string;
  grade: string;
  parentId: string;
  parentName: string;
  schoolName: string;
  deviceId: string;
  deviceName: string;
  connectionStatus: 'online' | 'offline' | 'idle';
  lastActive: string;
  batteryLevel: number;
  locationStatus: 'active' | 'paused' | 'denied';
  currentLocation: {
    latitude: number;
    longitude: number;
    address: string;
    lastUpdated: string;
    accuracy?: number;
    source?: 'gps' | 'ip' | 'default';
  };
  consentStatus: 'granted' | 'partial' | 'revoked' | 'pending';
};

export interface LiveLocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  address: string;
  shortAddress: string;
  lastUpdated: string;
  timestamp: number;
  source: 'gps' | 'ip';
  participantName?: string;
}

export interface Device {
  id: string;
  childId: string;
  accountId?: string;
  childName: string;
  userEmail?: string;
  deviceSessionId?: string;
  deviceName: string;
  model: string;
  os: string;
  browser: string;
  ipAddress: string;
  status: 'connected' | 'disconnected' | 'needs_update';
  cameraPermission: 'granted' | 'denied' | 'prompt' | 'revoked';
  micPermission: 'granted' | 'denied' | 'prompt' | 'revoked';
  locationPermission: 'granted' | 'denied' | 'prompt' | 'revoked';
  recordingPermission?: 'granted' | 'denied' | 'prompt' | 'revoked';
  lastSync: string;
}

export interface ConsentRecord {
  id: string;
  userId: string;
  childId: string;
  childName: string;
  cameraConsent: boolean;
  micConsent: boolean;
  locationConsent: boolean;
  transparentSessionConsent: boolean;
  policyVersion: string;
  timestamp: string;
  guardianConfirmed: boolean;
  guardianName: string;
  revocationTimestamp?: string;
  isRevoked: boolean;
}

// -------------------------------------------------------------
// IMMUTABLE CONSENT AUDIT TRAIL
// -------------------------------------------------------------
export type ConsentActionType =
  | 'DISCLAIMER_ACCEPTED'
  | 'CAMERA_PERMISSION_REQUESTED'
  | 'CAMERA_PERMISSION_GRANTED'
  | 'CAMERA_PERMISSION_DENIED'
  | 'CAMERA_PERMISSION_REVOKED'
  | 'MIC_PERMISSION_REQUESTED'
  | 'MIC_PERMISSION_GRANTED'
  | 'MIC_PERMISSION_DENIED'
  | 'MIC_PERMISSION_REVOKED'
  | 'LOCATION_PERMISSION_REQUESTED'
  | 'LOCATION_PERMISSION_GRANTED'
  | 'LOCATION_PERMISSION_DENIED'
  | 'LOCATION_PERMISSION_REVOKED'
  | 'LIVE_SESSION_REQUESTED'
  | 'LIVE_SESSION_APPROVED'
  | 'LIVE_SESSION_DECLINED'
  | 'RECORDING_CONSENT_GRANTED'
  | 'RECORDING_STARTED'
  | 'RECORDING_STOPPED'
  | 'RECORDING_DELETED'
  | 'SRALYA_MONITORING_ENABLED'
  | 'SRALYA_MONITORING_REVOKED';

export interface ConsentAuditEvent {
  id: string;
  accountId: string;
  accountName: string;
  permissionType: 'disclaimer' | 'camera' | 'microphone' | 'location' | 'live_session' | 'recording' | 'sralya_study_monitoring';
  action: ConsentActionType;
  previousStatus: string;
  newStatus: string;
  consentVersion: string;
  timestamp: string;
  sessionId?: string;
  deviceId?: string;
  requestSource: string;
  ipAddress: string;
  details: string;
  revocationTimestamp?: string;
  actorRole: UserRole;
  actorName: string;
}

// -------------------------------------------------------------
// LIVE WEBRTC & SENSORS
// -------------------------------------------------------------
export type SessionState = 
  | 'pending'
  | 'awaiting_permission'
  | 'ready'
  | 'active'
  | 'paused'
  | 'completed'
  | 'declined'
  | 'expired'
  | 'disconnected';

export interface LiveSession {
  id: string;
  childId: string;
  childName: string;
  childAvatar: string;
  parentAccountId: string;
  parentName: string;
  operatorId?: string;
  operatorName?: string;
  requestedBy: string;
  cameraStatus: 'active' | 'paused' | 'denied' | 'inactive';
  audioStatus: 'active' | 'muted' | 'denied' | 'inactive';
  locationStatus: 'active' | 'denied' | 'inactive';
  connectionQuality: 'excellent' | 'good' | 'poor' | 'disconnected';
  status: SessionState;
  startTime: string;
  endTime?: string;
  maxDurationMinutes: number;
  elapsedSeconds: number;
  reason: string;
  sessionNotes?: string;
  isRecording?: boolean;
  recordingSeconds?: number;
}

export interface RecordingClip {
  id: string;
  sessionId: string;
  accountId: string;
  accountName: string;
  type: 'video' | 'audio';
  title: string;
  filename: string;
  fileUrl: string;
  fileSizeBytes: number;
  fileSizeMb?: number;
  fileFormat: string;
  format?: string;
  durationSeconds: number; // Max 30 seconds enforced
  createdAt: string;
  recordedAt?: string;
  thumbnailUrl?: string;
  authorizedBy: string;
  consentStatus?: 'granted' | 'revoked';
  deviceSessionId?: string;
}

// -------------------------------------------------------------
// EXAM PREPARATION: SUBJECTS & TOPICS
// -------------------------------------------------------------
export interface StudyMaterial {
  id: string;
  title: string;
  type: 'pdf' | 'document' | 'video' | 'link';
  fileUrl: string;
  url?: string;
  content?: string;
  description: string;
  readTimeOrDuration?: string;
  sizeOrDuration?: string;
  sizeMb?: number;
}

export interface Topic {
  id: string;
  subjectId: string;
  title: string;
  description: string;
  order: number;
  completed: boolean;
  estimatedMinutes: number;
  materials: StudyMaterial[];
  practiceQuestionCount: number;
}

export interface Subject {
  id: string;
  slug: string;
  name: string;
  code: string;
  iconName: string;
  icon?: string;
  color: string;
  description: string;
  topicsCount: number;
  materialsCount: number;
  targetExam: string;
  isPublished: boolean;
  topics: Topic[];
  relatedMockTestIds: string[];
}

// -------------------------------------------------------------
// EXAM PREPARATION: 100-MARK MOCK TEST ENGINE
// -------------------------------------------------------------
export interface MockQuestion {
  id: string;
  questionNumber: number;
  questionText: string;
  question?: string;
  options: [string, string, string, string] | string[];
  correctIndex: number;
  marks: number; // default 1
  negativeMarks?: number; // default 0 or 0.25
  subject: string;
  topic?: string;
  explanation: string;
}

export interface MockTest {
  id: string;
  title: string;
  code: string;
  description: string;
  targetExam: string; // UPSC, SSC, Banking, State PSC, NEET, JEE
  category?: string;
  totalQuestions: number; // 100
  totalMarks: number; // 100
  durationMinutes: number; // 90 or 120
  marksPerQuestion: number; // 1
  negativeMarking: number; // 0 or 0.25
  isPublished: boolean;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  questions: MockQuestion[];
}

export interface TestAttemptAnswer {
  questionId: string;
  questionNumber: number;
  selectedIndex: number | null; // null if unanswered
  isMarkedForReview: boolean;
  isCorrect?: boolean;
}

export interface TestAttemptResult {
  id: string;
  testId: string;
  testTitle: string;
  userId: string;
  userName: string;
  totalQuestions: number;
  totalMarks: number;
  marksObtained: number;
  percentage: number;
  correctAnswersCount: number;
  correctCount?: number;
  incorrectAnswersCount: number;
  incorrectCount?: number;
  unansweredCount: number;
  markedForReviewCount: number;
  timeSpentSeconds: number;
  completedAt: string;
  subjectBreakdown: any;
  answers: TestAttemptAnswer[];
}

// -------------------------------------------------------------
// GENERAL KNOWLEDGE (20 CATEGORIES, 5 QUESTIONS EACH = 100 TOTAL)
// -------------------------------------------------------------
export interface GKQuestion {
  id: string;
  categoryId: string;
  categoryName: string;
  questionNumber: number; // 1 to 5 within category
  globalNumber: number; // 1 to 100
  questionText: string;
  question?: string;
  options: [string, string, string, string] | string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | string;
}

export interface GKCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconName: string;
  color: string;
  questionCount: number; // 5
  difficulty?: string;
  questions: GKQuestion[];
}

// -------------------------------------------------------------
// CURRENT AFFAIRS
// -------------------------------------------------------------
export interface CurrentAffairItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  period: 'daily' | 'weekly' | 'monthly';
  timeframe?: 'daily' | 'weekly' | 'monthly';
  category: string;
  publishedDate: string;
  date?: string;
  sourceUrl?: string;
  sourceName?: string;
  importantHighlights: string[];
  keyHighlights?: string[];
  isBookmarked?: boolean;
  isPublished: boolean;
  quiz?: {
    question: string;
    options: [string, string, string, string] | string[];
    correctIndex: number;
    explanation: string;
  };
  quizQuestion?: {
    question: string;
    options: [string, string, string, string] | string[];
    correctIndex: number;
    explanation: string;
  };
}

// -------------------------------------------------------------
// AI ASSISTANT & SUPPORT CHAT
// -------------------------------------------------------------
export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  suggestedFollowUps?: string[];
  relatedSubject?: string;
}

export interface SupportChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'user' | 'support_ai' | 'admin';
  content: string;
  timestamp: string;
  isRead: boolean;
}

export interface SupportConversation {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: 'open' | 'with_ai' | 'human_joined' | 'resolved';
  humanAgentName?: string;
  createdAt: string;
  updatedAt: string;
  messages: SupportChatMessage[];
}

// -------------------------------------------------------------
// STUDENT PERFORMANCE ANALYTICS
// -------------------------------------------------------------
export interface StudentPerformanceAnalytics {
  userId: string;
  userName: string;
  totalTestsAttempted: number;
  averageScorePercentage: number;
  highestScorePercentage: number;
  totalMarksObtained: number;
  totalPossibleMarks: number;
  completedTopicsCount: number;
  totalTopicsCount: number;
  overallAccuracyPercentage: number;
  weakSubjects: {
    subject: string;
    accuracyPercent: number;
    recommendedTopic: string;
    suggestion: string;
  }[];
  subjectWisePerformance: {
    subject: string;
    testsAttempted: number;
    averageScore: number;
    accuracyPercent: number;
    completedTopics: number;
    totalTopics: number;
    status: 'Strong' | 'Average' | 'Needs Improvement';
  }[];
  improvementHistory: {
    date: string;
    testTitle: string;
    scorePercent: number;
  }[];
  personalizedRecommendations: string[];
}

// -------------------------------------------------------------
// LEGACY / INCIDENT & NOTIFICATION TYPES (PRESERVED)
// -------------------------------------------------------------
export type IncidentType = 
  | 'emergency' 
  | 'device_disconnected' 
  | 'permission_revoked' 
  | 'geofence_exit' 
  | 'safety_alert' 
  | 'session_completed';

export type IncidentStatus = 
  | 'new' 
  | 'acknowledged' 
  | 'under_review' 
  | 'assistance_coordinated' 
  | 'resolved' 
  | 'archived';

export interface Incident {
  id: string;
  childId: string;
  childName: string;
  childAvatar: string;
  parentAccountId: string;
  parentName: string;
  type: IncidentType;
  title: string;
  description: string;
  timestamp: string;
  location: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  status: IncidentStatus;
  assignedOperator: string;
  notes: Array<{
    id: string;
    author: string;
    time: string;
    message: string;
  }>;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: string;
  targetChildId?: string;
  targetChildName?: string;
  ipAddress: string;
  timestamp: string;
  details: string;
  status: 'success' | 'warning' | 'denied';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'alert' | 'session' | 'system';
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  category: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizResult {
  score: number;
  total: number;
  percentage: number;
  answers: { questionId: string; selectedIndex: number; isCorrect: boolean }[];
  completedAt: string;
}

export interface EducationalCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  color: string;
  iconName: string;
  articleCount: number;
  imageBg: string;
}

export interface EducationalArticle {
  id: string;
  slug: string;
  title: string;
  categoryId: string;
  categoryName: string;
  summary: string;
  content: string;
  readTime: string;
  publishedDate: string;
  author: string;
  views: number;
  likes: number;
  tags: string[];
  coverColor: string;
}

export interface DailyFact {
  id: string;
  title: string;
  fact: string;
  category: string;
  funTip?: string;
  source?: string;
  verifiedBy?: string;
  isBookmarked?: boolean;
  likes: number;
  date?: string;
}

// -------------------------------------------------------------
// SRALYA AI - STUDY MONITORING, REPORTS & LOGIN ACTIVITY
// -------------------------------------------------------------
export interface SralyaStudySession {
  id: string;
  userId: string;
  accountId: string;
  userName: string;
  userEmail: string;
  deviceSessionId?: string;
  startedAt: string;
  endedAt?: string;
  lastActiveAt: string;
  activeDurationSeconds: number;
  status: 'active' | 'ended';
  pageRoute?: string;
}

export interface SralyaStudyActivity {
  id: string;
  userId: string;
  accountId: string;
  studySessionId?: string;
  activityType: 'study_heartbeat' | 'topic_completed' | 'test_started' | 'test_completed' | 'page_view';
  route: string;
  details: string;
  durationDeltaSeconds: number;
  timestamp: string;
  dateKey: string; // YYYY-MM-DD in user's local timezone
}

export interface SralyaStudyReport {
  id: string;
  userId: string;
  accountId: string;
  userName: string;
  testAttemptId: string;
  testId: string;
  testTitle: string;
  completedAt: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredCount: number;
  scoreObtained: number;
  totalMarks: number;
  percentage: number;
  timeTakenSeconds: number;
  performanceSummary: string;
  improvementSuggestions: string[];
  subjectBreakdown: Array<{
    subject: string;
    total: number;
    correct: number;
    incorrect: number;
    unanswered: number;
    accuracyPercent: number;
  }>;
  evaluationMode: 'rule_based';
}

export interface SralyaLoginRecord {
  id: string;
  userId: string;
  accountId: string;
  userName: string;
  userEmail: string;
  deviceSessionId?: string;
  loginAt: string;
  logoutAt?: string;
  durationSeconds?: number;
  deviceName: string;
  browser: string;
  os: string;
  status: 'active' | 'logged_out' | 'revoked';
}

export interface SralyaUserSettings {
  userId: string;
  accountId?: string;
  studyMonitoringConsent: boolean;
  performanceTrackingConsent: boolean;
  consentUpdatedAt: string;
  consentRevokedAt?: string;
  consentPolicyVersion: string;
}

