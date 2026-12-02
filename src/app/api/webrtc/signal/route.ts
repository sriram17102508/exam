import { NextRequest, NextResponse } from "next/server";
import { getWebRTCSignals, postWebRTCSignal } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");
    const since = searchParams.get("since") || undefined;

    if (!sessionId) {
      return NextResponse.json({ error: "Missing sessionId parameter" }, { status: 400 });
    }

    const signals = await getWebRTCSignals(sessionId, since);
    return NextResponse.json({ signals });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, signal } = body;

    if (!sessionId || !signal) {
      return NextResponse.json({ error: "Missing sessionId or signal data" }, { status: 400 });
    }

    await postWebRTCSignal(sessionId, signal);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
