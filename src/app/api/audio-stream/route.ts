import { NextRequest, NextResponse } from "next/server";
import { getLiveAudioChunks, pushLiveAudioChunk } from "@/lib/live-camera-store";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const accountId = searchParams.get("accountId") || undefined;
  const sessionId = searchParams.get("sessionId") || undefined;
  const name = searchParams.get("name") || undefined;
  const sinceSeq = Number(searchParams.get("sinceSeq") || "0");

  const payload = getLiveAudioChunks({ accountId, sessionId, name, sinceSeq });
  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const seq = pushLiveAudioChunk({
      accountId: body.accountId,
      userId: body.userId,
      sessionId: body.sessionId,
      name: body.name,
      pcmBase64: body.pcmBase64,
      sampleRate: body.sampleRate,
      audioLevel: body.audioLevel,
      micActive: body.micActive,
    });

    return NextResponse.json(
      { success: true, seq },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Invalid audio packet" },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const accountId = searchParams.get("accountId") || undefined;
  pushLiveAudioChunk({ accountId, micActive: false });
  return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
}
