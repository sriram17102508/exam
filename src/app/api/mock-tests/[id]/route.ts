import { NextRequest, NextResponse } from "next/server";
import { getMockTestById, saveMockTest, deleteMockTest } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const test = await getMockTestById(params.id);
    if (!test) {
      return NextResponse.json({ error: "Mock test not found." }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const forAdmin = searchParams.get("role") === "admin";

    // If student is attempting the test, strip correct answers and explanations!
    if (!forAdmin) {
      const sanitizedTest = {
        ...test,
        questions: test.questions.map((q) => ({
          id: q.id,
          questionNumber: q.questionNumber,
          questionText: q.questionText,
          options: q.options,
          marks: q.marks,
          negativeMarks: q.negativeMarks,
          subject: q.subject,
          topic: q.topic,
          // Intentionally omitting correctIndex and explanation during active exam
        })),
      };
      return NextResponse.json({ test: sanitizedTest });
    }

    // Admins get the complete test with answer keys and explanations
    return NextResponse.json({ test });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const existing = await getMockTestById(params.id);
    if (!existing) {
      return NextResponse.json({ error: "Mock test not found." }, { status: 404 });
    }
    const updated = { ...existing, ...body };
    const saved = await saveMockTest(updated);
    return NextResponse.json({ success: true, test: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await deleteMockTest(params.id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
