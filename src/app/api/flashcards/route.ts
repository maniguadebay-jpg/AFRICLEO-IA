import { NextRequest } from "next/server";
import { and, eq, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { flashcards } from "@/db/schema";
import { getCurrentUser, awardXp } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const now = new Date();
  const [due, totals] = await Promise.all([
    db
      .select()
      .from(flashcards)
      .where(and(eq(flashcards.userId, user.id), lte(flashcards.dueAt, now)))
      .orderBy(flashcards.dueAt)
      .limit(30),
    db
      .select({
        total: sql<number>`count(*)::int`,
        learned: sql<number>`count(*) filter (where repetitions > 0)::int`,
        due: sql<number>`count(*) filter (where due_at <= now())::int`,
      })
      .from(flashcards)
      .where(eq(flashcards.userId, user.id)),
  ]);
  return Response.json({
    due: due.map((c) => ({ id: c.id, front: c.front, back: c.back, repetitions: c.repetitions })),
    stats: totals[0] ?? { total: 0, learned: 0, due: 0 },
  });
}

/** Révision SM-2 : quality 0 = à revoir, 1 = difficile, 2 = facile */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const body = (await req.json()) as { cardId?: string; quality?: number };
  const quality = Math.max(0, Math.min(2, Math.round(body.quality ?? 0)));
  const rows = await db
    .select()
    .from(flashcards)
    .where(and(eq(flashcards.id, body.cardId ?? ""), eq(flashcards.userId, user.id)))
    .limit(1);
  const card = rows[0];
  if (!card) return Response.json({ error: "Fiche introuvable." }, { status: 404 });

  let { ease, intervalDays, repetitions } = card;
  let dueAt: Date;
  if (quality === 0) {
    repetitions = 0;
    intervalDays = 0;
    ease = Math.max(1.3, ease - 0.2);
    dueAt = new Date(Date.now() + 10 * 60 * 1000);
  } else {
    repetitions += 1;
    if (quality === 1) {
      ease = Math.max(1.3, ease - 0.15);
      intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
    } else {
      ease = Math.min(3.2, ease + 0.1);
      intervalDays = repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.max(4, Math.round(intervalDays * ease));
    }
    dueAt = new Date(Date.now() + intervalDays * 24 * 60 * 60 * 1000);
  }
  await db
    .update(flashcards)
    .set({ ease, intervalDays, repetitions, dueAt, lastReviewedAt: new Date() })
    .where(eq(flashcards.id, card.id));
  await awardXp(user.id, "review", quality === 0 ? 1 : 2);
  const remaining = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(flashcards)
    .where(and(eq(flashcards.userId, user.id), lte(flashcards.dueAt, new Date())));
  return Response.json({ ok: true, dueAt, remaining: remaining[0]?.n ?? 0 });
}