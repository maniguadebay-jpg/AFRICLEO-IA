import { NextRequest } from "next/server";
import { and, asc, desc, eq, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { messages, courses, flashcards } from "@/db/schema";
import { getCurrentUser, awardXp } from "@/lib/auth";
import { getUsage, checkQuota } from "@/lib/quota";
import { assistantReply, getAssistant, ASSISTANTS, hasGemini, type AssistantId, type CourseContext } from "@/lib/ai";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const assistant = getAssistant(req.nextUrl.searchParams.get("assistant") ?? "professeur").id;
  const history = await db
    .select()
    .from(messages)
    .where(and(eq(messages.userId, user.id), eq(messages.assistant, assistant)))
    .orderBy(asc(messages.createdAt))
    .limit(80);
  const usage = await getUsage(user.id);
  return Response.json({
    history: history.map((m) => ({ id: m.id, role: m.role, content: m.content, engine: m.engine })),
    assistants: ASSISTANTS.map((a) => ({ id: a.id, name: a.name, icon: a.icon, color: a.color, desc: a.desc, greeting: a.greeting, suggestions: a.suggestions })),
    usage,
    gemini: hasGemini(),
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const body = (await req.json()) as { assistant?: string; message?: string };
  const assistant = getAssistant(body.assistant ?? "professeur").id as AssistantId;
  const message = (body.message ?? "").trim().slice(0, 4000);
  if (!message) return Response.json({ error: "Écris un message." }, { status: 400 });

  const usage = await getUsage(user.id);
  const quota = checkQuota(user.plan, usage, "messages");
  if (!quota.ok) return Response.json({ error: quota.error, quota: true }, { status: 429 });

  const [courseRows, historyRows, dueRows] = await Promise.all([
    db.select().from(courses).where(eq(courses.userId, user.id)).orderBy(desc(courses.createdAt)).limit(4),
    db
      .select()
      .from(messages)
      .where(and(eq(messages.userId, user.id), eq(messages.assistant, assistant)))
      .orderBy(desc(messages.createdAt))
      .limit(6),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(flashcards)
      .where(and(eq(flashcards.userId, user.id), lte(flashcards.dueAt, new Date()))),
  ]);

  const courseCtx: CourseContext[] = courseRows.map((c) => ({ title: c.title, subject: c.subject, content: c.content }));
  const history = historyRows.reverse().map((m) => ({ role: m.role, content: m.content }));

  await db.insert(messages).values({ userId: user.id, assistant, role: "user", content: message });
  const reply = await assistantReply(assistant, {
    user,
    message,
    courses: courseCtx,
    dueCards: dueRows[0]?.n ?? 0,
    history,
  });
  const saved = await db
    .insert(messages)
    .values({ userId: user.id, assistant, role: "assistant", content: reply.content, engine: reply.engine })
    .returning({ id: messages.id });
  await awardXp(user.id, "chat", 5);

  return Response.json({
    reply: { id: saved[0]?.id, role: "assistant", content: reply.content, engine: reply.engine },
    usage: { ...usage, messagesToday: usage.messagesToday + 1 },
  });
}