import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb, logConsentAuditEvent, upsertCandidateAccount } from "@/lib/db";
import { User } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, email, password, name, phone, targetExam, role = "user" } = body;

    const db = await getDb();

    if (action === "register") {
      const cleanEmail = String(email || "").trim().toLowerCase();
      const cleanName = String(name || "").trim() || "Student Participant";
      if (!cleanEmail || !cleanEmail.includes("@")) {
        return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
      }

      const nowIso = new Date().toISOString();
      const existing = db.users.find(
        (u) => (u.email || "").trim().toLowerCase() === cleanEmail || (u.loginId || "").trim().toLowerCase() === cleanEmail
      );

      if (existing && (existing.role === "admin" || existing.loginId === "82208")) {
        return NextResponse.json({ error: "This account is reserved for administrator access." }, { status: 400 });
      }

      let activeUser: User;
      if (existing) {
        existing.name = cleanName || existing.name;
        existing.email = cleanEmail;
        if (phone && String(phone).trim()) existing.phone = String(phone).trim();
        existing.lastLogin = nowIso;
        existing.disclaimerAccepted = true;
        existing.disclaimerAcceptedAt = nowIso;
        existing.disclaimerVersion = "2.4.0";
        activeUser = existing;
      } else {
        activeUser = {
          id: `usr-${Date.now()}`,
          name: cleanName,
          email: cleanEmail,
          loginId: cleanEmail,
          phone: phone ? String(phone).trim() : undefined,
          role: "user",
          is2FAEnabled: false,
          createdAt: nowIso,
          lastLogin: nowIso,
          disclaimerAccepted: true,
          disclaimerAcceptedAt: nowIso,
          disclaimerVersion: "2.4.0",
        };
        db.users.push(activeUser);
      }

      await saveDb(db);

      const account = await upsertCandidateAccount(
        {
          userId: activeUser.id,
          name: activeUser.name,
          email: activeUser.email,
          gradeOrTargetExam: String(targetExam || "").trim() || "TNPSC Combined Civil Services",
          schoolOrCenter: "StudyCenter Online Candidate",
          connectionStatus: "online",
        },
        true
      );

      // Log consent audit event for disclaimer acceptance
      await logConsentAuditEvent({
        accountId: account?.id || activeUser.id,
        accountName: activeUser.name,
        permissionType: "disclaimer",
        action: "DISCLAIMER_ACCEPTED",
        previousStatus: "none",
        newStatus: "acknowledged",
        consentVersion: "v2.4.0",
        requestSource: "Registration Flow",
        ipAddress: "127.0.0.1",
        details: "User registered and acknowledged terms, privacy, and sensor policies.",
        actorRole: activeUser.role,
        actorName: activeUser.name,
      });

      return NextResponse.json({ success: true, user: activeUser, account });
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
          ((u.email || "").toLowerCase() === cleanEmail || u.loginId?.toLowerCase() === cleanEmail)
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
