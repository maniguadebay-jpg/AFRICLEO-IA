import { NextRequest } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { courses, flashcards } from "@/db/schema";
import { getCurrentUser, awardXp } from "@/lib/auth";
import { getUsage, checkQuota } from "@/lib/quota";
import { generateLesson, detectSubject } from "@/lib/ai";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const rows = await db
    .select({
      id: courses.id,
      title: courses.title,
      subject: courses.subject,
      level: courses.level,
      sourceKind: courses.sourceKind,
      createdAt: courses.createdAt,
      cards: sql<number>`(select count(*)::int from flashcards f where f.course_id = ${courses.id})`,
    })
    .from(courses)
    .where(eq(courses.userId, user.id))
    .orderBy(desc(courses.createdAt));
  const usage = await getUsage(user.id);
  return Response.json({ courses: rows, usage });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const body = (await req.json()) as {
    title?: string;
    subject?: string;
    level?: string;
    sourceText?: string;
    image?: { mimeType?: string; data?: string };
  };
  const title = (body.title ?? "").trim().slice(0, 120);
  if (title.length < 3) return Response.json({ error: "Donne un titre à ton cours (3 caractères minimum)." }, { status: 400 });
  const sourceText = (body.sourceText ?? "").slice(0, 20000);
  const subject = (body.subject ?? "").trim().slice(0, 60) || detectSubject(title + " " + sourceText);
  const level = ["college", "lycee", "universite", "pro"].includes(body.level ?? "") ? body.level! : user.level;

  let image: { mimeType: string; data: string } | undefined;
  if (body.image?.data && body.image.mimeType?.startsWith("image/")) {
    if (body.image.data.length > 2_800_000) {
      return Response.json({ error: "Photo trop lourde (max ~2 Mo). Réduis la résolution et réessaie." }, { status: 400 });
    }
    image = { mimeType: body.image.mimeType, data: body.image.data };
  }
  if (!sourceText.trim() && !image && title.length < 8) {
    return Response.json({ error: "Ajoute le texte de ton cours ou une photo de la page." }, { status: 400 });
  }

  const usage = await getUsage(user.id);
  const quota = checkQuota(user.plan, usage, "courses");
  if (!quota.ok) return Response.json({ error: quota.error, quota: true }, { status: 429 });

  const lesson = await generateLesson({ title, subject, level, sourceText, image });
  const inserted = await db
    .insert(courses)
    .values({
      userId: user.id,
      title,
      subject,
      level,
      content: lesson.content,
      sourceText: sourceText || null,
      sourceKind: image ? "photo" : sourceText ? "text" : "ia",
    })
    .returning({ id: courses.id });
  const courseId = inserted[0]!.id;
  if (lesson.flashcards.length) {
    await db.insert(flashcards).values(
      lesson.flashcards.map((c) => ({ courseId, userId: user.id, front: c.front.slice(0, 500), back: c.back.slice(0, 800) }))
    );
  }
  await awardXp(user.id, "course", 20);
  return Response.json({ ok: true, id: courseId, engine: lesson.engine, cards: lesson.flashcards.length });
}