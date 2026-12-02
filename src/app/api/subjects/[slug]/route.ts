import { NextRequest, NextResponse } from "next/server";
import { getSubjectBySlug, saveSubject, deleteSubject } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const subject = await getSubjectBySlug(params.slug);
    if (!subject) {
      return NextResponse.json({ error: "Subject not found." }, { status: 404 });
    }
    return NextResponse.json({ subject });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const body = await req.json();
    const existing = await getSubjectBySlug(params.slug);
    if (!existing) {
      return NextResponse.json({ error: "Subject not found." }, { status: 404 });
    }

    const updated = {
      ...existing,
      ...body,
      topicsCount: (body.topics || existing.topics).length,
      materialsCount: (body.topics || existing.topics).reduce((acc: number, t: any) => acc + (t.materials || []).length, 0),
    };

    const saved = await saveSubject(updated);
    return NextResponse.json({ success: true, subject: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const existing = await getSubjectBySlug(params.slug);
    if (!existing) {
      return NextResponse.json({ error: "Subject not found." }, { status: 404 });
    }
    await deleteSubject(existing.id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
