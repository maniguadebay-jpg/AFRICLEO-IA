import { NextRequest } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { exams, examAttempts, courses, flashcards } from "@/db/schema";
import { getCurrentUser, awardXp } from "@/lib/auth";
import { getUsage, checkQuota } from "@/lib/quota";
import { generateExam, detectSubject } from "@/lib/ai";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const [rows, attempts] = await Promise.all([
    db.select().from(exams).where(eq(exams.userId, user.id)).orderBy(desc(exams.createdAt)).limit(50),
    db
      .select({ examId: examAttempts.examId, score: examAttempts.score, total: examAttempts.total, completedAt: examAttempts.completedAt })
      .from(examAttempts)
      .where(eq(examAttempts.userId, user.id))
      .orderBy(desc(examAttempts.completedAt)),
  ]);
  const usage = await getUsage(user.id);
  return Response.json({
    exams: rows.map((e) => {
      const mine = attempts.filter((a) => a.examId === e.id);
      const best = mine.reduce((m, a) => Math.max(m, a.total ? a.score / a.total : 0), 0);
      return {
        id: e.id,
        title: e.title,
        subject: e.subject,
        questions: e.questions.length,
        durationMinutes: e.durationMinutes,
        createdAt: e.createdAt,
        attempts: mine.length,
        lastScore: mine[0] ? { score: mine[0].score, total: mine[0].total } : null,
        bestRatio: best,
      };
    }),
    usage,
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const body = (await req.json()) as { courseId?: string; title?: string; count?: number };
  const usage = await getUsage(user.id);
  const quota = checkQuota(user.plan, usage, "exams");
  if (!quota.ok) return Response.json({ error: quota.error, quota: true }, { status: 429 });

  let title = (body.title ?? "").trim().slice(0, 120);
  let subject = "Général";
  let content = "";
  let courseId: string | null = null;
  let cards: { front: string; back: string }[] = [];

  if (body.courseId) {
    const rows = await db
      .select()
      .from(courses)
      .where(and(eq(courses.id, body.courseId), eq(courses.userId, user.id)))
      .limit(1);
    const course = rows[0];
    if (!course) return Response.json({ error: "Cours introuvable." }, { status: 404 });
    courseId = course.id;
    title = `Examen blanc — ${course.title}`;
    subject = course.subject;
    content = course.content;
    const cardRows = await db.select().from(flashcards).where(eq(flashcards.courseId, course.id));
    cards = cardRows.map((c) => ({ front: c.front, back: c.back }));
  } else {
    if (title.length < 3) return Response.json({ error: "Choisis un cours ou donne un titre à l'examen." }, { status: 400 });
    subject = detectSubject(title);
    title = `Examen blanc — ${title}`;
  }

  const count = Math.max(4, Math.min(12, body.count ?? 8));
  const generated = await generateExam({ title, subject, content, cards, count });
  const inserted = await db
    .insert(exams)
    .values({
      userId: user.id,
      courseId,
      title,
      subject,
      questions: generated.questions,
      durationMinutes: Math.max(8, generated.questions.length * 2),
    })
    .returning({ id: exams.id });
  await awardXp(user.id, "exam", 10);
  return Response.json({ ok: true, id: inserted[0]!.id, engine: generated.engine, questions: generated.questions.length });
}