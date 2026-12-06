import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb, logConsentAuditEvent, upsertCandidateAccount, recordAdminLoginNotification } from "@/lib/db";
import { User } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, email, password, name, role = "user" } = body;

    const db = await getDb();

    if (action === "register") {
      return NextResponse.json(
        { error: "Self-registration is disabled. Please sign in with authorized credentials." },
        { status: 403 }
      );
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

      if (cleanEmail !== "akalya@16.in" || rawPassword !== "Akalya16") {
        return NextResponse.json(
          { error: "Invalid credentials. Access is limited to authorized sign-in only." },
          { status: 401 }
        );
      }

      const nowIso = new Date().toISOString();
      const user = db.users.find(
        (u) =>
          u.role !== "admin" &&
          ((u.email || "").toLowerCase() === cleanEmail || u.loginId?.toLowerCase() === cleanEmail)
      );

      let activeUser = user;
      if (!activeUser) {
        activeUser = {
          id: "usr-akalya-16",
          name: (name || "").trim() || "Akalya",
          email: "akalya@16.in",
          loginId: "akalya@16.in",
          role: "user",
          is2FAEnabled: false,
          createdAt: nowIso,
          lastLogin: nowIso,
          disclaimerAccepted: true,
          disclaimerAcceptedAt: nowIso,
          disclaimerVersion: "2.4.0",
        };
        db.users.push(activeUser);
      } else {
        activeUser.lastLogin = nowIso;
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

      const loginNotification = await recordAdminLoginNotification({
        accountId: account?.id,
        userId: activeUser.id,
        name: activeUser.name,
        email: activeUser.email,
        roleLabel: "user",
      });

      return NextResponse.json({ success: true, user: activeUser, account, loginNotification });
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
