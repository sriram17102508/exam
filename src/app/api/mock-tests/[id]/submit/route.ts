import { NextRequest, NextResponse } from "next/server";
import { getMockTestById, submitTestAttempt } from "@/lib/db";
import { TestAttemptResult, TestAttemptAnswer } from "@/types";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const test = await getMockTestById(params.id);
    if (!test) {
      return NextResponse.json({ error: "Mock test not found." }, { status: 404 });
    }

    const body = await req.json();
    const { userId = "usr-student", userName = "Karthik Raja", timeSpentSeconds = 0, answers = {} } = body;

    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    let markedForReviewCount = 0;
    let marksObtained = 0;

    // Track subject-wise performance breakdown
    const subjectStats: { [sub: string]: { total: number; correct: number; incorrect: number; unanswered: number } } = {};

    const evaluatedAnswers: any[] = [];

    test.questions.forEach((q) => {
      const userSubmission = answers[q.id];
      const selectedIndex = userSubmission?.selectedIndex !== undefined ? userSubmission.selectedIndex : null;
      const isMarkedForReview = !!userSubmission?.isMarkedForReview;

      if (isMarkedForReview) markedForReviewCount++;

      const subName = q.subject || "General";
      if (!subjectStats[subName]) {
        subjectStats[subName] = { total: 0, correct: 0, incorrect: 0, unanswered: 0 };
      }
      subjectStats[subName].total += 1;

      let isCorrect = false;

      if (selectedIndex === null || selectedIndex === undefined) {
        unansweredCount++;
        subjectStats[subName].unanswered += 1;
      } else if (selectedIndex === q.correctIndex) {
        correctCount++;
        subjectStats[subName].correct += 1;
        isCorrect = true;
        marksObtained += q.marks || 1;
      } else {
        incorrectCount++;
        subjectStats[subName].incorrect += 1;
        marksObtained -= q.negativeMarks || 0;
      }

      evaluatedAnswers.push({
        questionId: q.id,
        questionNumber: q.questionNumber,
        questionText: q.questionText,
        options: q.options,
        selectedIndex,
        correctIndex: q.correctIndex, // now revealed post-submission!
        isCorrect,
        isMarkedForReview,
        explanation: q.explanation,
        marksAwarded: isCorrect ? (q.marks || 1) : selectedIndex !== null ? -(q.negativeMarks || 0) : 0,
        subject: q.subject,
      });
    });

    // Ensure non-negative total marks
    if (marksObtained < 0) marksObtained = 0;
    const percentage = Math.round((marksObtained / (test.totalMarks || 100)) * 1000) / 10;

    const subjectBreakdown = Object.entries(subjectStats).map(([subject, stats]) => ({
      subject,
      total: stats.total,
      correct: stats.correct,
      incorrect: stats.incorrect,
      unanswered: stats.unanswered,
      accuracyPercent: stats.total > 0 ? Math.round((stats.correct / stats.total) * 1000) / 10 : 0,
    }));

    const attemptResult: TestAttemptResult = {
      id: `att-${Date.now()}`,
      testId: test.id,
      testTitle: test.title,
      userId,
      userName,
      totalQuestions: test.questions.length,
      totalMarks: test.totalMarks,
      marksObtained: Math.round(marksObtained * 100) / 100,
      percentage,
      correctAnswersCount: correctCount,
      incorrectAnswersCount: incorrectCount,
      unansweredCount,
      markedForReviewCount,
      timeSpentSeconds,
      completedAt: new Date().toISOString(),
      subjectBreakdown,
      answers: evaluatedAnswers,
    };

    const saved = await submitTestAttempt(attemptResult);
    return NextResponse.json({ success: true, result: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
