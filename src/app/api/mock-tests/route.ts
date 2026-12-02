import { NextRequest, NextResponse } from "next/server";
import { getMockTests, saveMockTest } from "@/lib/db";
import { MockTest } from "@/types";

export async function GET() {
  try {
    const tests = await getMockTests();
    // In test listing, hide full answer explanations to maintain exam integrity
    const sanitized = tests.map((t) => ({
      ...t,
      questionCount: t.questions.length,
      questions: t.questions.map((q) => ({
        id: q.id,
        questionNumber: q.questionNumber,
        subject: q.subject,
      })),
    }));
    return NextResponse.json({ tests: sanitized });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const newTest: MockTest = {
      id: body.id || `mock-${Date.now()}`,
      title: body.title,
      code: body.code || "MOCK-100",
      description: body.description || "",
      targetExam: body.targetExam || "All Competitive Exams",
      totalQuestions: (body.questions || []).length || 100,
      totalMarks: body.totalMarks || 100,
      durationMinutes: body.durationMinutes || 90,
      marksPerQuestion: body.marksPerQuestion || 1,
      negativeMarking: body.negativeMarking !== undefined ? body.negativeMarking : 0.25,
      isPublished: body.isPublished !== undefined ? body.isPublished : true,
      status: body.status || "published",
      createdAt: new Date().toISOString(),
      questions: body.questions || [],
    };

    const saved = await saveMockTest(newTest);
    return NextResponse.json({ success: true, test: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
