import { NextRequest, NextResponse } from "next/server";
import {
  getInvitations,
  getInvitationByToken,
  createInvitation,
  acceptInvitation,
  revokeInvitation,
} from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token") || searchParams.get("id");

    if (token) {
      const invitation = await getInvitationByToken(token);
      if (!invitation) {
        return NextResponse.json({ error: "Invitation not found.", invitation: null }, { status: 404 });
      }
      return NextResponse.json({ invitation });
    }

    const invitations = await getInvitations();
    return NextResponse.json({ invitations });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to load invitations" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const invitation = await createInvitation({
      invitedName: body.invitedName,
      invitedEmail: body.invitedEmail,
      purpose: body.purpose,
      maxDurationMinutes: body.maxDurationMinutes,
      expiresInHours: body.expiresInHours,
      adminId: body.adminId || "82208",
      adminName: body.adminName || "Chief Exam Controller (82208)",
    });

    return NextResponse.json({ success: true, invitation });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to create invitation" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === "accept") {
      const token = body.token || body.id;
      if (!token || !body.userId) {
        return NextResponse.json({ error: "Missing invitation token or userId." }, { status: 400 });
      }
      const res = await acceptInvitation(token, {
        userId: body.userId,
        name: body.name || "Registered Candidate",
        email: body.email || "",
      });
      if (res.error) {
        return NextResponse.json({ error: res.error, invitation: res.invitation }, { status: 400 });
      }
      return NextResponse.json({ success: true, invitation: res.invitation });
    }

    if (action === "revoke") {
      const idOrToken = body.id || body.token;
      if (!idOrToken) {
        return NextResponse.json({ error: "Missing invitation id or token." }, { status: 400 });
      }
      const revoked = await revokeInvitation(idOrToken);
      if (!revoked) {
        return NextResponse.json({ error: "Invitation not found." }, { status: 404 });
      }
      return NextResponse.json({ success: true, invitation: revoked });
    }

    return NextResponse.json({ error: "Unsupported invitation action." }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Invitation update error" }, { status: 500 });
  }
}
