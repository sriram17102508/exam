import { NextRequest, NextResponse } from "next/server";
import {
  clearWebRTCSignalsFast,
  pushWebRTCSignalFast,
  readWebRTCSignalsFast,
} from "@/lib/live-camera-store";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("roomId") || searchParams.get("sessionId");
    const since = searchParams.get("since") || undefined;
    const sinceSeq = Number(searchParams.get("sinceSeq") || "0");
    const excludeSender = searchParams.get("excludeSender") || undefined;

    if (!sessionId) {
      return NextResponse.json({ error: "Missing sessionId/roomId parameter" }, { status: 400 });
    }

    const signals = readWebRTCSignalsFast(sessionId, {
      sinceSeq: sinceSeq > 0 ? sinceSeq : undefined,
      sinceIso: since,
      excludeSender,
    });

    return NextResponse.json(
      { signals },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const roomId = body.roomId || body.sessionId;
    const signal = body.signal;

    if (!roomId || !signal || !signal.type) {
      return NextResponse.json({ error: "Missing roomId/sessionId or signal data" }, { status: 400 });
    }

    const saved = pushWebRTCSignalFast(roomId, {
      type: signal.type,
      sender: signal.sender || body.sender || "unknown",
      payload: signal.payload,
    });

    return NextResponse.json(
      { success: true, signal: saved },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const roomId = searchParams.get("roomId") || searchParams.get("sessionId");
  if (roomId) {
    clearWebRTCSignalsFast(roomId);
  }
  return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
}
