import { NextRequest, NextResponse } from "next/server";
import { getGKCategoryBySlug, saveGKCategory } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const category = await getGKCategoryBySlug(params.slug);
    if (!category) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }
    return NextResponse.json({ category });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const body = await req.json();
    const existing = await getGKCategoryBySlug(params.slug);
    if (!existing) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }
    const updated = { ...existing, ...body, questionCount: (body.questions || existing.questions).length };
    const saved = await saveGKCategory(updated);
    return NextResponse.json({ success: true, category: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
