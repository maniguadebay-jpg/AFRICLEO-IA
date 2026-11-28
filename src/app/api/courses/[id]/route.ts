import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { courses, flashcards, exams } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const { id } = await ctx.params;
  const rows = await db
    .select()
    .from(courses)
    .where(and(eq(courses.id, id), eq(courses.userId, user.id)))
    .limit(1);
  const course = rows[0];
  if (!course) return Response.json({ error: "Cours introuvable." }, { status: 404 });
  const [cards, courseExams] = await Promise.all([
    db.select().from(flashcards).where(eq(flashcards.courseId, id)),
    db.select({ id: exams.id, title: exams.title, createdAt: exams.createdAt }).from(exams).where(eq(exams.courseId, id)),
  ]);
  return Response.json({ course, cards, exams: courseExams });
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const { id } = await ctx.params;
  await db.delete(courses).where(and(eq(courses.id, id), eq(courses.userId, user.id)));
  return Response.json({ ok: true });
}