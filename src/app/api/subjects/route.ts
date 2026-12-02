import { NextRequest, NextResponse } from "next/server";
import { getSubjects, saveSubject } from "@/lib/db";
import { Subject } from "@/types";

export async function GET() {
  try {
    const subjects = await getSubjects();
    return NextResponse.json({ subjects });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const newSubject: Subject = {
      id: body.id || `sub-${Date.now()}`,
      slug: body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: body.name,
      code: body.code || "SUB-001",
      iconName: body.iconName || "BookOpen",
      color: body.color || "#2563EB",
      description: body.description || "",
      topicsCount: (body.topics || []).length,
      materialsCount: (body.topics || []).reduce((acc: number, t: any) => acc + (t.materials || []).length, 0),
      targetExam: body.targetExam || "All Competitive Exams",
      isPublished: body.isPublished !== undefined ? body.isPublished : true,
      topics: body.topics || [],
      relatedMockTestIds: body.relatedMockTestIds || ["mock-100-full"],
    };

    const saved = await saveSubject(newSubject);
    return NextResponse.json({ success: true, subject: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
