import { NextRequest, NextResponse } from "next/server";
import { getBestLiveCameraFrame, setLiveCameraFrame } from "@/lib/live-camera-store";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const accountId = searchParams.get("accountId") || undefined;
  const sessionId = searchParams.get("sessionId") || undefined;
  const name = searchParams.get("name") || undefined;
  const sinceSeq = Number(searchParams.get("sinceSeq") || "0");

  const entry = getBestLiveCameraFrame({ accountId, sessionId, name });

  if (!entry) {
    return NextResponse.json(
      { active: false, seq: 0 },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  }

  if (sinceSeq > 0 && entry.seq === sinceSeq) {
    return NextResponse.json(
      {
        active: true,
        unchanged: true,
        seq: entry.seq,
        accountId: entry.accountId,
        sessionId: entry.sessionId,
        name: entry.name,
        audioLevel: entry.audioLevel,
        updatedAt: entry.updatedAt,
      },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  }

  return NextResponse.json(
    {
      active: true,
      unchanged: false,
      seq: entry.seq,
      accountId: entry.accountId,
      userId: entry.userId,
      sessionId: entry.sessionId,
      name: entry.name,
      frame: entry.frame,
      audioLevel: entry.audioLevel,
      updatedAt: entry.updatedAt,
    },
    { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const seq = setLiveCameraFrame({
      accountId: body.accountId,
      userId: body.userId,
      sessionId: body.sessionId,
      name: body.name,
      email: body.email,
      frame: body.frame,
      cameraActive: body.cameraActive,
      audioLevel: body.audioLevel,
    });

    return NextResponse.json(
      { success: true, seq },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Invalid frame payload" },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const accountId = searchParams.get("accountId") || undefined;
  setLiveCameraFrame({ accountId, cameraActive: false });
  return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
}
