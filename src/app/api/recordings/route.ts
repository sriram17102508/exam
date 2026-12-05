import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import os from "os";
import path from "path";
import { getRecordings, saveRecordingClip, deleteRecordingClip, logConsentAuditEvent } from "@/lib/db";
import { RecordingClip } from "@/types";

const BUNDLED_RECORDINGS_DIR = path.join(process.cwd(), "data", "recordings");
const TMP_RECORDINGS_DIR = path.join(os.tmpdir(), "studycenter-recordings");

function resolveWritableRecordingsDir(): string {
  if (!process.env.VERCEL && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
    try {
      if (!fs.existsSync(BUNDLED_RECORDINGS_DIR)) {
        fs.mkdirSync(BUNDLED_RECORDINGS_DIR, { recursive: true });
      }
      const probe = path.join(BUNDLED_RECORDINGS_DIR, `.probe-${process.pid}-${Date.now()}`);
      fs.writeFileSync(probe, "1");
      fs.unlinkSync(probe);
      return BUNDLED_RECORDINGS_DIR;
    } catch {
      // Read-only filesystem: fall through to os.tmpdir()
    }
  }
  if (!fs.existsSync(TMP_RECORDINGS_DIR)) {
    fs.mkdirSync(TMP_RECORDINGS_DIR, { recursive: true });
  }
  return TMP_RECORDINGS_DIR;
}

function findRecordingFile(safeName: string): string | null {
  const candidates = [
    path.join(TMP_RECORDINGS_DIR, safeName),
    path.join(BUNDLED_RECORDINGS_DIR, safeName),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function sanitizeFilename(name: string): string {
  return path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "_");
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const playFile = searchParams.get("play");
    const sessionIdFilter = searchParams.get("sessionId");

    // Stream video/audio file with byte-range support for HTML5 <video>
    if (playFile) {
      const safeName = sanitizeFilename(playFile);
      const filePath = findRecordingFile(safeName);
      if (!filePath) {
        return NextResponse.json({ error: "Recording file not found." }, { status: 404 });
      }

      const stat = fs.statSync(filePath);
      const fileSize = stat.size;
      const ext = path.extname(safeName).toLowerCase();
      const contentType =
        ext === ".mp4"
          ? "video/mp4"
          : ext === ".ogg"
            ? "audio/ogg"
            : ext === ".wav"
              ? "audio/wav"
              : "video/webm";

      const rangeHeader = req.headers.get("range");
      if (rangeHeader) {
        const match = rangeHeader.match(/bytes=(\d+)-(\d*)/);
        if (match) {
          const start = Number(match[1]);
          const end = match[2] ? Math.min(Number(match[2]), fileSize - 1) : fileSize - 1;
          if (start >= fileSize || start > end) {
            return new NextResponse(null, {
              status: 416,
              headers: { "Content-Range": `bytes */${fileSize}` },
            });
          }
          const chunkSize = end - start + 1;
          const fileBuffer = Buffer.alloc(chunkSize);
          const fd = fs.openSync(filePath, "r");
          try {
            fs.readSync(fd, fileBuffer, 0, chunkSize, start);
          } finally {
            fs.closeSync(fd);
          }

          return new NextResponse(fileBuffer, {
            status: 206,
            headers: {
              "Content-Range": `bytes ${start}-${end}/${fileSize}`,
              "Accept-Ranges": "bytes",
              "Content-Length": String(chunkSize),
              "Content-Type": contentType,
              "Cache-Control": "no-store",
            },
          });
        }
      }

      const fullBuffer = fs.readFileSync(filePath);
      return new NextResponse(fullBuffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Content-Length": String(fileSize),
          "Accept-Ranges": "bytes",
          "Cache-Control": "no-store",
        },
      });
    }

    const recordings = await getRecordings();
    const filtered = sessionIdFilter
      ? recordings.filter(
          (r) =>
            r.sessionId === sessionIdFilter ||
            r.sessionId.toLowerCase() === sessionIdFilter.toLowerCase()
        )
      : recordings;

    return NextResponse.json({ recordings: filtered });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    let sessionId = "sess-active";
    let accountId = "acc-01";
    let accountName = "Karthik Raja";
    let type: "video" | "audio" = "video";
    let duration = 5;
    let title = "";
    let authorizedBy = "Chief Exam Controller (Admin)";
    let clipId = `rec-${Date.now()}`;
    let filename = `${clipId}.webm`;
    let fileUrl = "";
    let fileSizeBytes = 0;
    let fileFormat = "video/webm";
    let thumbnailUrl: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const uploadedFile = formData.get("file") as File | null;
      sessionId = String(formData.get("sessionId") || sessionId);
      accountId = String(formData.get("accountId") || accountId);
      accountName = String(formData.get("accountName") || accountName);
      type = formData.get("type") === "audio" ? "audio" : "video";
      duration = Math.max(1, Math.min(Number(formData.get("durationSeconds") || 5), 3600));
      title = String(
        formData.get("title") || `Session ${sessionId} (${duration}s Video Clip)`
      );
      authorizedBy = String(formData.get("authorizedBy") || authorizedBy);
      clipId = String(formData.get("id") || clipId);

      if (uploadedFile && uploadedFile.size > 0) {
        const recordingsDir = resolveWritableRecordingsDir();
        const arrayBuf = await uploadedFile.arrayBuffer();
        const buffer = Buffer.from(arrayBuf);
        const origExt = uploadedFile.type?.includes("wav") || uploadedFile.name?.endsWith(".wav")
          ? ".wav"
          : uploadedFile.type?.includes("ogg") || uploadedFile.name?.endsWith(".ogg")
            ? ".ogg"
            : uploadedFile.type?.includes("mp4")
              ? ".mp4"
              : ".webm";
        filename = sanitizeFilename(`${clipId}_${sessionId}${origExt}`);
        const destPath = path.join(recordingsDir, filename);
        fs.writeFileSync(destPath, buffer);
        fileUrl = `/api/recordings?play=${encodeURIComponent(filename)}`;
        fileSizeBytes = buffer.length;
        fileFormat = uploadedFile.type || "video/webm";
      }
    } else {
      const body = await req.json();
      duration = Math.max(1, Math.min(Number(body.durationSeconds || 5), 30));
      sessionId = body.sessionId || sessionId;
      accountId = body.accountId || accountId;
      accountName = body.accountName || accountName;
      type = body.type === "audio" ? "audio" : "video";
      title = body.title || `Session ${sessionId} (${duration}s Video Clip)`;
      authorizedBy = body.authorizedBy || authorizedBy;
      clipId = body.id || clipId;
      filename = sanitizeFilename(body.filename || `${clipId}.webm`);
      fileUrl = body.fileUrl || "";
      fileSizeBytes = Number(body.fileSizeBytes || 0);
      fileFormat = type === "audio" ? "audio/webm" : "video/webm";
      thumbnailUrl = body.thumbnailUrl;
    }

    const consentStatus = String(
      contentType.includes("multipart/form-data") ? "granted" : "granted"
    ) as "granted" | "revoked";
    const clip: RecordingClip = {
      id: clipId,
      sessionId,
      accountId,
      accountName,
      type,
      title,
      filename,
      fileUrl,
      fileSizeBytes,
      fileFormat,
      durationSeconds: duration,
      createdAt: new Date().toISOString(),
      thumbnailUrl,
      authorizedBy,
      consentStatus,
    };

    const saved = await saveRecordingClip(clip);

    // Audit log this recording creation
    await logConsentAuditEvent({
      accountId: clip.accountId,
      accountName: clip.accountName,
      permissionType: "recording",
      action: "RECORDING_STOPPED",
      previousStatus: "recording_in_progress",
      newStatus: "saved_clip",
      consentVersion: "v2.4.0",
      sessionId: clip.sessionId,
      requestSource: "Live Stream Recorder",
      ipAddress: "127.0.0.1",
      details: `Saved ${clip.type} recording clip of ${clip.durationSeconds}s (${clip.id})`,
      actorRole: "admin",
      actorName: clip.authorizedBy,
    });

    return NextResponse.json({ success: true, recording: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const retentionDays = searchParams.get("retentionDays");

    if (retentionDays !== null) {
      const days = Math.max(0, Number(retentionDays));
      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      const all = await getRecordings();
      let deletedCount = 0;
      for (const clip of all) {
        const createdMs = Date.parse(clip.createdAt || clip.recordedAt || "");
        if (days === 0 || (!Number.isNaN(createdMs) && createdMs < cutoff)) {
          await deleteRecordingClip(clip.id);
          deletedCount++;
        }
      }
      return NextResponse.json({
        success: true,
        deletedCount,
        message: `Purged ${deletedCount} recording(s) under ${days}-day retention policy.`,
      });
    }

    if (!id) return NextResponse.json({ error: "Missing recording id." }, { status: 400 });

    const deleted = await deleteRecordingClip(id);
    if (!deleted) {
      return NextResponse.json({ error: "Recording not found or could not be deleted." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Recording file and audit reference purged." });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
