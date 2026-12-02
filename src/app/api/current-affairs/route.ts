import { NextRequest, NextResponse } from "next/server";
import { getCurrentAffairs, saveCurrentAffair, deleteCurrentAffair } from "@/lib/db";
import { CurrentAffairItem } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get("period"); // daily, weekly, monthly
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    let items = await getCurrentAffairs();

    if (period && period !== "all") {
      items = items.filter((item) => item.period === period);
    }

    if (category && category !== "all") {
      items = items.filter((item) => item.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({ currentAffairs: items });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const item: CurrentAffairItem = {
      id: body.id || `ca-${Date.now()}`,
      title: body.title,
      summary: body.summary || "",
      content: body.content || "",
      period: body.period || "daily",
      category: body.category || "National",
      publishedDate: body.publishedDate || new Date().toISOString().split("T")[0],
      sourceName: body.sourceName || "StudyCenter Editorial Board",
      sourceUrl: body.sourceUrl || "",
      importantHighlights: body.importantHighlights || [],
      isBookmarked: false,
      isPublished: body.isPublished !== undefined ? body.isPublished : true,
      quiz: body.quiz || undefined,
    };

    const saved = await saveCurrentAffair(item);
    return NextResponse.json({ success: true, item: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await deleteCurrentAffair(id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
