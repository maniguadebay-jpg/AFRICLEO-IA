import { NextRequest } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { exams, examAttempts } from "@/db/schema";
import { getCurrentUser, awardXp } from "@/lib/auth";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const { id } = await ctx.params;
  const rows = await db.select().from(exams).where(and(eq(exams.id, id), eq(exams.userId, user.id))).limit(1);
  const exam = rows[0];
  if (!exam) return Response.json({ error: "Examen introuvable." }, { status: 404 });
  const attempts = await db
    .select()
    .from(examAttempts)
    .where(eq(examAttempts.examId, id))
    .orderBy(desc(examAttempts.completedAt))
    .limit(10);
  return Response.json({
    exam: {
      id: exam.id,
      title: exam.title,
      subject: exam.subject,
      durationMinutes: exam.durationMinutes,
      // on ne fuite jamais les réponses côté client
      questions: exam.questions.map((q) => ({ question: q.question, options: q.options })),
    },
    attempts: attempts.map((a) => ({ id: a.id, score: a.score, total: a.total, completedAt: a.completedAt })),
  });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const { id } = await ctx.params;
  const body = (await req.json()) as { answers?: number[] };
  const rows = await db.select().from(exams).where(and(eq(exams.id, id), eq(exams.userId, user.id))).limit(1);
  const exam = rows[0];
  if (!exam) return Response.json({ error: "Examen introuvable." }, { status: 404 });

  const answers = exam.questions.map((_, i) => {
    const a = body.answers?.[i];
    return typeof a === "number" && a >= 0 && a < 4 ? Math.round(a) : -1;
  });
  const details = exam.questions.map((q, i) => ({
    question: q.question,
    options: q.options,
    chosen: answers[i],
    correct: q.answer,
    ok: answers[i] === q.answer,
    explanation: q.explanation,
  }));
  const score = details.filter((d) => d.ok).length;
  const total = exam.questions.length;
  const inserted = await db
    .insert(examAttempts)
    .values({ examId: exam.id, userId: user.id, answers, score, total })
    .returning({ id: examAttempts.id });
  const ratio = total ? score / total : 0;
  await awardXp(user.id, "exam", 30 + (ratio >= 0.8 ? 20 : ratio >= 0.5 ? 10 : 0));
  return Response.json({ score, total, ratio, details, attemptId: inserted[0]?.id });
}