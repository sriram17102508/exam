import { NextRequest, NextResponse } from "next/server";
import { getConsentAuditEvents, logConsentAuditEvent } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const accountId = searchParams.get("accountId");
    const permissionType = searchParams.get("permissionType");
    const action = searchParams.get("action");

    let events = await getConsentAuditEvents();

    if (accountId && accountId !== "all") {
      events = events.filter((e) => e.accountId === accountId);
    }

    if (permissionType && permissionType !== "all") {
      events = events.filter((e) => e.permissionType === permissionType);
    }

    if (action && action !== "all") {
      events = events.filter((e) => e.action === action);
    }

    return NextResponse.json({ events });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const event = await logConsentAuditEvent({
      accountId: body.accountId || "acc-01",
      accountName: body.accountName || "Student Account",
      permissionType: body.permissionType,
      action: body.action,
      previousStatus: body.previousStatus || "none",
      newStatus: body.newStatus || "granted",
      consentVersion: body.consentVersion || "v2.4.0",
      sessionId: body.sessionId,
      deviceId: body.deviceId,
      requestSource: body.requestSource || "User Portal Action",
      ipAddress: body.ipAddress || "127.0.0.1",
      details: body.details || "",
      revocationTimestamp: body.revocationTimestamp,
      actorRole: body.actorRole || "user",
      actorName: body.actorName || "Account Holder",
    });

    return NextResponse.json({ success: true, event });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
