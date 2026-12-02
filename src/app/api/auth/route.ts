import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb, logConsentAuditEvent, upsertCandidateAccount } from "@/lib/db";
import { User } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, email, password, name, role = "user" } = body;

    const db = await getDb();

    if (action === "register") {
      const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        return NextResponse.json({ error: "An account with this email already exists." }, { status: 400 });
      }

      const newUser: User = {
        id: `usr-${Date.now()}`,
        name: name || "Student Participant",
        email: email.toLowerCase(),
        role: (role === "admin" ? "admin" : "user") as any,
        is2FAEnabled: true,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        disclaimerAccepted: true,
        disclaimerAcceptedAt: new Date().toISOString(),
        disclaimerVersion: "2.4.0",
      };

      db.users.push(newUser);

      // Create corresponding account profile
      db.accounts.push({
        id: `acc-${Date.now()}`,
        userId: newUser.id,
        name: newUser.name,
        email: newUser.email,
        avatarUrl: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150&auto=format&fit=crop&q=80",
        gradeOrTargetExam: "General Competitive Examination Prep",
        schoolOrCenter: "StudyCenter Learning Platform",
        role: newUser.role,
        connectionStatus: "online",
        lastActive: "Just now",
        lastLogin: new Date().toISOString(),
        registeredDevices: 1,
        completedTopicsCount: 0,
        testsAttemptedCount: 0,
        averageScorePercentage: 0,
        cameraStatus: "not_requested",
        micStatus: "not_requested",
        locationStatus: "not_requested",
        liveSessionConsent: "pending",
        recordingConsent: "not_requested",
      });

      await saveDb(db);

      // Log consent audit event for disclaimer acceptance
      await logConsentAuditEvent({
        accountId: newUser.id,
        accountName: newUser.name,
        permissionType: "disclaimer",
        action: "DISCLAIMER_ACCEPTED",
        previousStatus: "none",
        newStatus: "acknowledged",
        consentVersion: "v2.4.0",
        requestSource: "Registration Flow",
        ipAddress: "127.0.0.1",
        details: "User registered and acknowledged terms, privacy, and sensor policies.",
        actorRole: newUser.role,
        actorName: newUser.name,
      });

      return NextResponse.json({ success: true, user: newUser });
    }

    if (action === "login") {
      const cleanEmail = (email || "").trim().toLowerCase();
      const rawPassword = String(password || "").trim();

      if (role === "admin" || role === "super_admin" || role === "operator" || cleanEmail === "82208") {
        if (cleanEmail !== "82208" || rawPassword !== "93903") {
          return NextResponse.json({ error: "Invalid Admin Login ID or password." }, { status: 401 });
        }
        const adminUser = db.users.find((u) => u.role === "admin");
        if (!adminUser) {
          return NextResponse.json({ error: "Admin account not configured." }, { status: 401 });
        }
        adminUser.lastLogin = new Date().toISOString();
        await saveDb(db);
        return NextResponse.json({ success: true, user: adminUser });
      }

      const user = db.users.find(
        (u) =>
          u.role !== "admin" &&
          (u.email.toLowerCase() === cleanEmail || u.loginId?.toLowerCase() === cleanEmail)
      );

      let activeUser = user;
      if (!activeUser) {
        const cleanDisplay =
          (name || "").trim() ||
          (cleanEmail.includes("@") ? cleanEmail.split("@")[0].replace(/[._-]+/g, " ") : email.trim()) ||
          "Registered Candidate";
        activeUser = {
          id: `usr-${Date.now()}`,
          name: cleanDisplay,
          email: cleanEmail.includes("@") ? cleanEmail : `${cleanEmail.replace(/\s+/g, ".")}@studycenter.org`,
          loginId: cleanEmail,
          role: "user",
          is2FAEnabled: false,
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
          disclaimerAccepted: true,
          disclaimerAcceptedAt: new Date().toISOString(),
          disclaimerVersion: "2.4.0",
        };
        db.users.push(activeUser);
      } else {
        activeUser.lastLogin = new Date().toISOString();
      }

      await saveDb(db);
      const account = await upsertCandidateAccount(
        {
          userId: activeUser.id,
          name: activeUser.name,
          email: activeUser.email,
          connectionStatus: "online",
        },
        true
      );

      return NextResponse.json({ success: true, user: activeUser, account });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Authentication error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const db = await getDb();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (userId) {
      const user = db.users.find((u) => u.id === userId);
      return NextResponse.json({ user: user || null });
    }

    return NextResponse.json({ users: db.users });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
