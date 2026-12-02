import { NextRequest, NextResponse } from "next/server";
import { getGKCategories, saveGKCategory } from "@/lib/db";
import { GKCategory } from "@/types";

export async function GET() {
  try {
    const categories = await getGKCategories();
    return NextResponse.json({ categories });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const newCategory: GKCategory = {
      id: body.id || `gk-${Date.now()}`,
      slug: body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: body.name,
      description: body.description || "",
      iconName: body.iconName || "Sparkles",
      color: body.color || "#2563EB",
      questionCount: (body.questions || []).length,
      questions: body.questions || [],
    };
    const saved = await saveGKCategory(newCategory);
    return NextResponse.json({ success: true, category: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
