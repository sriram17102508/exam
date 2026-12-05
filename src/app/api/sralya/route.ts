import { NextRequest, NextResponse } from "next/server";
import {
  getDb,
  getRealAccounts,
  getSralyaUserSettings,
  updateSralyaUserSettings,
  recordSralyaLogin,
  recordSralyaLogout,
  startSralyaStudySession,
  heartbeatSralyaStudySession,
  endSralyaStudySession,
  evaluateAndSaveTestReport,
  isLegacyAccount,
} from "@/lib/db";

function buildUserIds(
  targetId: string,
  users: Awaited<ReturnType<typeof getDb>>["users"],
  accounts: Awaited<ReturnType<typeof getRealAccounts>>
) {
  const acc = accounts.find((a) => a.id === targetId || a.userId === targetId);
  const usr = users.find(
    (u) =>
      u.role !== "admin" &&
      (u.id === targetId ||
        (acc && (u.id === acc.userId || u.email.toLowerCase() === acc.email.toLowerCase())))
  );
  const ids = new Set<string>(
    [targetId, acc?.id, acc?.userId, usr?.id].filter((v): v is string => Boolean(v))
  );
  return { acc, usr, ids };
}

async function buildSralyaUserDashboard(
  targetId: string,
  todayKeyParam?: string
) {
  const db = await getDb();
  const accounts = await getRealAccounts();
  const { acc, usr, ids } = buildUserIds(targetId, db.users, accounts);

  const primaryUserId = usr?.id || acc?.userId || targetId;
  const primaryAccountId = acc?.id || targetId;
  const registeredName = usr?.name || acc?.name || "Registered Candidate";
  const registeredEmail = usr?.email || acc?.email || "";

  const settings = await getSralyaUserSettings(primaryUserId);
  const studySessions = (db.studySessions || [])
    .filter((s) => ids.has(s.userId) || ids.has(s.accountId))
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

  const studyActivity = (db.studyActivity || [])
    .filter((a) => ids.has(a.userId) || ids.has(a.accountId))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const attempts = (db.testAttempts || [])
    .filter((t) => ids.has(t.userId))
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

  const reports = (db.studyReports || [])
    .filter((r) => ids.has(r.userId) || ids.has(r.accountId))
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

  const loginRecords = (db.loginHistory || [])
    .filter((l) => ids.has(l.userId) || ids.has(l.accountId))
    .sort((a, b) => new Date(b.loginAt).getTime() - new Date(a.loginAt).getTime());

  const devSessions = (db.deviceSessions || []).filter(
    (d) => ids.has(d.userId) || ids.has(d.accountId)
  );
  const activeDevSession = devSessions.find((d) => d.status === "active") || devSessions[0];

  const totalStudySeconds = studySessions.reduce(
    (sum, s) => sum + (s.activeDurationSeconds || 0),
    0
  );

  const testsCompleted = attempts.length;
  const avgPercentage =
    testsCompleted > 0
      ? Math.round(
          (attempts.reduce((sum, a) => sum + (a.percentage || 0), 0) / testsCompleted) * 10
        ) / 10
      : 0;
  const avgScore =
    testsCompleted > 0
      ? Math.round(
          (attempts.reduce((sum, a) => sum + (a.marksObtained || 0), 0) / testsCompleted) * 10
        ) / 10
      : 0;
  const highestScore =
    testsCompleted > 0 ? Math.max(...attempts.map((a) => a.percentage || 0)) : 0;
  const lowestScore =
    testsCompleted > 0 ? Math.min(...attempts.map((a) => a.percentage || 0)) : 0;
  const totalCorrect = attempts.reduce(
    (sum, a) => sum + (a.correctAnswersCount ?? a.correctCount ?? 0),
    0
  );
  const totalIncorrect = attempts.reduce(
    (sum, a) => sum + (a.incorrectAnswersCount ?? a.incorrectCount ?? 0),
    0
  );
  const totalTimeTakenSeconds = attempts.reduce(
    (sum, a) => sum + (a.timeSpentSeconds || 0),
    0
  );

  // Build daily study activity map across last 7 days + activity dates
  const todayKey = todayKeyParam || new Date().toISOString().slice(0, 10);
  const dailyMap = new Map<
    string,
    { dateKey: string; totalSeconds: number; sessionIds: Set<string>; testsCompletedCount: number }
  >();

  // Seed last 7 calendar days so weekly charts always align accurately
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    dailyMap.set(key, {
      dateKey: key,
      totalSeconds: 0,
      sessionIds: new Set(),
      testsCompletedCount: 0,
    });
  }

  for (const act of studyActivity) {
    const key = act.dateKey || act.timestamp.slice(0, 10);
    if (!dailyMap.has(key)) {
      dailyMap.set(key, {
        dateKey: key,
        totalSeconds: 0,
        sessionIds: new Set(),
        testsCompletedCount: 0,
      });
    }
    const bucket = dailyMap.get(key)!;
    bucket.totalSeconds += act.durationDeltaSeconds || 0;
    if (act.studySessionId) bucket.sessionIds.add(act.studySessionId);
    if (act.activityType === "test_completed") bucket.testsCompletedCount += 1;
  }

  // Ensure study sessions without heartbeat rows still reflect session count
  for (const ss of studySessions) {
    const key = ss.startedAt.slice(0, 10);
    if (dailyMap.has(key)) {
      dailyMap.get(key)!.sessionIds.add(ss.id);
    }
  }

  const dailyActivity = Array.from(dailyMap.values())
    .map((b) => ({
      dateKey: b.dateKey,
      totalSeconds: b.totalSeconds,
      sessionCount: b.sessionIds.size,
      testsCompletedCount: b.testsCompletedCount,
    }))
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  const todayBucket = dailyActivity.find((d) => d.dateKey === todayKey) || {
    dateKey: todayKey,
    totalSeconds: 0,
    sessionCount: 0,
    testsCompletedCount: 0,
  };

  const last7Days = dailyActivity.slice(-7);
  const weeklyStudySeconds = last7Days.reduce((sum, d) => sum + d.totalSeconds, 0);
  const weeklyStudyDaysActive = last7Days.filter(
    (d) => d.totalSeconds > 0 || d.sessionCount > 0 || d.testsCompletedCount > 0
  ).length;
  const weeklyCutoff = Date.now() - 7 * 86400000;
  const weeklyAttempts = attempts.filter(
    (a) => new Date(a.completedAt).getTime() >= weeklyCutoff
  );
  const weeklyAvgScore =
    weeklyAttempts.length > 0
      ? Math.round(
          (weeklyAttempts.reduce((s, a) => s + a.percentage, 0) / weeklyAttempts.length) * 10
        ) / 10
      : 0;

  // Subject-level weak area aggregation from real test attempts
  const subjectAgg: Record<
    string,
    { subject: string; total: number; correct: number; incorrect: number }
  > = {};
  for (const att of attempts) {
    if (Array.isArray(att.subjectBreakdown)) {
      for (const sb of att.subjectBreakdown) {
        if (!sb?.subject) continue;
        if (!subjectAgg[sb.subject]) {
          subjectAgg[sb.subject] = { subject: sb.subject, total: 0, correct: 0, incorrect: 0 };
        }
        subjectAgg[sb.subject].total += sb.total || 0;
        subjectAgg[sb.subject].correct += sb.correct || 0;
        subjectAgg[sb.subject].incorrect += sb.incorrect || 0;
      }
    }
  }
  const weakAreas = Object.values(subjectAgg)
    .map((s) => ({
      ...s,
      accuracyPercent: s.total > 0 ? Math.round((s.correct / s.total) * 1000) / 10 : 0,
    }))
    .filter((s) => s.total > 0 && s.accuracyPercent < 65)
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent);

  const activeStudySession = studySessions.find((s) => s.status === "active") || null;
  const currentStudyStatus = !settings.studyMonitoringConsent
    ? "Monitoring Paused (Revoked)"
    : activeDevSession?.status === "revoked"
    ? "Device Session Revoked"
    : activeStudySession
    ? "Active Study Session"
    : loginRecords.some((l) => l.status === "active")
    ? "Signed In (Idle)"
    : "Offline";

  const lastLoginAt =
    loginRecords[0]?.loginAt || acc?.lastLogin || usr?.lastLogin || null;
  const currentLoginAt =
    loginRecords.find((l) => l.status === "active")?.loginAt || lastLoginAt;
  const lastLogoutAt =
    loginRecords.find((l) => Boolean(l.logoutAt))?.logoutAt || null;
  const lastActiveTimestamp =
    activeStudySession?.lastActiveAt ||
    studySessions[0]?.lastActiveAt ||
    activeDevSession?.lastActive ||
    null;

  return {
    overview: {
      userId: primaryUserId,
      accountId: primaryAccountId,
      registeredName,
      email: registeredEmail,
      currentStudyStatus,
      totalStudySeconds,
      todayStudySeconds: todayBucket.totalSeconds,
      testsCompleted,
      averagePerformancePercentage: avgPercentage,
      lastLoginAt,
      currentLoginAt,
      lastLogoutAt,
    },
    studyMonitoring: {
      currentSession: activeStudySession || studySessions[0] || null,
      totalActiveStudySeconds: totalStudySeconds,
      lastActiveTimestamp,
      sessionsHistory: studySessions,
      dailyActivity,
      recentActivity: studyActivity.slice(0, 25),
    },
    testPerformance: {
      totalAttempted: testsCompleted,
      testsCompleted,
      averageScore: avgScore,
      averagePercentage: avgPercentage,
      highestScore,
      lowestScore,
      totalCorrect,
      totalIncorrect,
      totalTimeTakenSeconds,
      attempts,
    },
    studyReports: {
      reports,
      dailyReport: {
        dateKey: todayKey,
        studySeconds: todayBucket.totalSeconds,
        sessionsCount: todayBucket.sessionCount,
        testsCompleted: todayBucket.testsCompletedCount,
        summary:
          todayBucket.totalSeconds > 0 || todayBucket.testsCompletedCount > 0
            ? `Logged ${Math.round(todayBucket.totalSeconds / 60)}m active study and ${todayBucket.testsCompletedCount} completed test(s) today.`
            : "No active study activity logged yet for today.",
      },
      weeklyReport: {
        studySeconds: weeklyStudySeconds,
        studyDaysActive: weeklyStudyDaysActive,
        testsCompleted: weeklyAttempts.length,
        avgScorePercentage: weeklyAvgScore,
        dailyBreakdown: last7Days,
      },
      overallSummary: {
        totalStudySeconds,
        testsCompleted,
        avgScorePercentage: avgPercentage,
        highestScore,
        latestSummary: reports[0]?.performanceSummary || "Complete a mock test to generate an automated Sralya performance evaluation.",
      },
      weakAreas,
    },
    loginActivity: {
      records: loginRecords.map((lr) => ({
        ...lr,
        durationSeconds:
          lr.logoutAt && lr.durationSeconds !== undefined
            ? lr.durationSeconds
            : lr.status === "active"
            ? Math.max(
                0,
                Math.round(
                  ((lastActiveTimestamp
                    ? Math.max(new Date(lastActiveTimestamp).getTime(), Date.now())
                    : Date.now()) -
                    new Date(lr.loginAt).getTime()) /
                    1000
                )
              )
            : lr.durationSeconds || 0,
      })),
    },
    settings,
    consentStatus: {
      studyMonitoringConsent: settings.studyMonitoringConsent,
      performanceTrackingConsent: settings.performanceTrackingConsent,
      camera: activeDevSession?.cameraPermission || acc?.cameraStatus || "not_requested",
      microphone: activeDevSession?.micPermission || acc?.micStatus || "not_requested",
      location: activeDevSession?.locationPermission || acc?.locationStatus || "not_requested",
      deviceSessionStatus: activeDevSession?.status || "none",
      activeDevicesCount: devSessions.filter((d) => d.status === "active").length,
      revokedDevicesCount: devSessions.filter((d) => d.status === "revoked").length,
    },
  };
}

export async function GET(req: NextRequest) {
  try {
    const mode = req.nextUrl.searchParams.get("mode");
    const userId = req.nextUrl.searchParams.get("userId") || req.nextUrl.searchParams.get("accountId");
    const todayKey = req.nextUrl.searchParams.get("dateKey") || undefined;

    if (mode === "admin") {
      const db = await getDb();
      const accounts = await getRealAccounts();

      // Build unique candidate list keyed by userId / email, preferring real registered user name
      const seenUserIds = new Set<string>();
      const targetUserIds: string[] = [];

      for (const acc of accounts) {
        const uid = acc.userId || acc.id;
        if (!seenUserIds.has(uid) && !isLegacyAccount(acc.name, acc.email)) {
          seenUserIds.add(uid);
          targetUserIds.push(uid);
        }
      }
      for (const u of db.users) {
        if (
          u.role !== "admin" &&
          u.loginId !== "82208" &&
          !seenUserIds.has(u.id) &&
          !isLegacyAccount(u.name, u.email)
        ) {
          seenUserIds.add(u.id);
          targetUserIds.push(u.id);
        }
      }

      const users = await Promise.all(
        targetUserIds.map((uid) => buildSralyaUserDashboard(uid, todayKey))
      );

      if (userId) {
        const selected = await buildSralyaUserDashboard(userId, todayKey);
        return NextResponse.json({ users, selected });
      }

      return NextResponse.json({ users });
    }

    if (!userId) {
      return NextResponse.json({ error: "userId or mode=admin is required" }, { status: 400 });
    }

    const dashboard = await buildSralyaUserDashboard(userId, todayKey);
    return NextResponse.json({ dashboard });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to load Sralya data" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === "login_record") {
      if (!body.userId || !body.userEmail) {
        return NextResponse.json({ error: "userId and userEmail are required" }, { status: 400 });
      }
      const record = await recordSralyaLogin({
        userId: body.userId,
        accountId: body.accountId || body.userId,
        userName: body.userName || "Registered Candidate",
        userEmail: body.userEmail,
        deviceSessionId: body.deviceSessionId,
        deviceName: body.deviceName,
        browser: body.browser,
        os: body.os,
      });
      return NextResponse.json({ success: true, record });
    }

    if (action === "logout_record") {
      const record = await recordSralyaLogout(body.userId || "", body.deviceSessionId);
      return NextResponse.json({ success: true, record });
    }

    if (action === "session_start") {
      if (!body.userId) {
        return NextResponse.json({ error: "userId is required" }, { status: 400 });
      }
      const res = await startSralyaStudySession({
        userId: body.userId,
        accountId: body.accountId || body.userId,
        userName: body.userName || "Registered Candidate",
        userEmail: body.userEmail || "",
        deviceSessionId: body.deviceSessionId,
        pageRoute: body.pageRoute,
      });
      if (res.blocked) {
        return NextResponse.json({ error: res.reason, blocked: true }, { status: 403 });
      }
      return NextResponse.json({ success: true, session: res.session });
    }

    if (action === "heartbeat") {
      if (!body.userId) {
        return NextResponse.json({ error: "userId is required" }, { status: 400 });
      }
      const res = await heartbeatSralyaStudySession({
        studySessionId: body.studySessionId,
        userId: body.userId,
        accountId: body.accountId || body.userId,
        userName: body.userName || "Registered Candidate",
        userEmail: body.userEmail || "",
        deviceSessionId: body.deviceSessionId,
        deltaSeconds: Number(body.deltaSeconds || 0),
        pageRoute: body.pageRoute,
        dateKey: body.dateKey,
      });
      if (res.blocked) {
        return NextResponse.json({ error: res.reason, blocked: true }, { status: 403 });
      }
      return NextResponse.json({ success: true, session: res.session });
    }

    if (action === "session_end") {
      const ended = await endSralyaStudySession({
        studySessionId: body.studySessionId,
        userId: body.userId || "",
        deviceSessionId: body.deviceSessionId,
      });
      return NextResponse.json({ success: true, session: ended });
    }

    if (action === "update_settings") {
      if (!body.userId) {
        return NextResponse.json({ error: "userId is required" }, { status: 400 });
      }
      const settings = await updateSralyaUserSettings({
        userId: body.userId,
        accountId: body.accountId,
        userName: body.userName,
        studyMonitoringConsent: body.studyMonitoringConsent,
        performanceTrackingConsent: body.performanceTrackingConsent,
      });
      return NextResponse.json({ success: true, settings });
    }

    if (action === "evaluate_test") {
      if (!body.userId || !body.testId) {
        return NextResponse.json({ error: "userId and testId are required" }, { status: 400 });
      }
      const res = await evaluateAndSaveTestReport({
        testId: body.testId,
        testTitle: body.testTitle || "Mock Examination",
        userId: body.userId,
        accountId: body.accountId,
        userName: body.userName || "Registered Candidate",
        totalQuestions: Number(body.totalQuestions || 0),
        totalMarks: Number(body.totalMarks || body.totalQuestions || 100),
        marksObtained: Number(body.marksObtained || 0),
        percentage: Number(body.percentage || 0),
        correctCount: Number(body.correctCount || 0),
        incorrectCount: Number(body.incorrectCount || 0),
        unansweredCount: Number(body.unansweredCount || 0),
        markedForReviewCount: Number(body.markedForReviewCount || 0),
        timeSpentSeconds: Number(body.timeSpentSeconds || 1),
        subjectBreakdown: body.subjectBreakdown || [],
        answers: body.answers || [],
      });
      return NextResponse.json({ success: true, attempt: res.attempt, report: res.report });
    }

    return NextResponse.json({ error: "Unsupported Sralya action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Sralya API error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  return POST(req);
}
