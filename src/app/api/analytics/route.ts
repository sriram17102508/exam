import { NextRequest, NextResponse } from "next/server";
import { getStudentPerformanceAnalytics, getTestAttemptsByUser, getRealAccounts } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "usr-student";

    const analytics = await getStudentPerformanceAnalytics(userId);
    const testAttempts = await getTestAttemptsByUser(userId);
    const accounts = await getRealAccounts();

    return NextResponse.json({
      analytics,
      testAttempts,
      accounts,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
