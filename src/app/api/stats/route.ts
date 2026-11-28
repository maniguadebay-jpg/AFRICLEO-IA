import { NextRequest } from "next/server";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { users, activities, courses, generations, posts, examAttempts, exams, flashcards, type User } from "@/db/schema";
import { getCurrentUser, dayKey } from "@/lib/auth";
import { xpTitle } from "@/lib/plans";

async function buildStats(target: User) {
  const since = new Date(Date.now() - 13 * 24 * 60 * 60 * 1000);
  since.setUTCHours(0, 0, 0, 0);
  const [byDay, byKind, attemptRows, counts, dueRows] = await Promise.all([
    db
      .select({ day: activities.day, n: sql<number>`count(*)::int`, xp: sql<number>`coalesce(sum(${activities.xp}),0)::int` })
      .from(activities)
      .where(and(eq(activities.userId, target.id), gte(activities.createdAt, since)))
      .groupBy(activities.day),
    db
      .select({ kind: activities.kind, n: sql<number>`count(*)::int` })
      .from(activities)
      .where(eq(activities.userId, target.id))
      .groupBy(activities.kind),
    db
      .select({ score: examAttempts.score, total: examAttempts.total, subject: exams.subject, completedAt: examAttempts.completedAt })
      .from(examAttempts)
      .innerJoin(exams, eq(exams.id, examAttempts.examId))
      .where(eq(examAttempts.userId, target.id))
      .orderBy(desc(examAttempts.completedAt))
      .limit(60),
    Promise.all([
      db.select({ n: sql<number>`count(*)::int` }).from(courses).where(eq(courses.userId, target.id)),
      db.select({ n: sql<number>`count(*)::int` }).from(generations).where(eq(generations.userId, target.id)),
      db.select({ n: sql<number>`count(*)::int` }).from(posts).where(eq(posts.userId, target.id)),
      db.select({ n: sql<number>`count(*)::int` }).from(flashcards).where(eq(flashcards.userId, target.id)),
    ]),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(flashcards)
      .where(and(eq(flashcards.userId, target.id), lte(flashcards.dueAt, new Date()))),
  ]);

  const days: { day: string; label: string; n: number; xp: number }[] = [];
  const map = new Map(byDay.map((d) => [d.day, d]));
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = dayKey(d);
    const row = map.get(key);
    days.push({ day: key, label: d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" }), n: row?.n ?? 0, xp: row?.xp ?? 0 });
  }

  const kinds = Object.fromEntries(byKind.map((k) => [k.kind, k.n]));
  const nCourses = counts[0][0]?.n ?? 0;
  const nGens = counts[1][0]?.n ?? 0;
  const nPosts = counts[2][0]?.n ?? 0;
  const nCards = counts[3][0]?.n ?? 0;
  const reviews = kinds["review"] ?? 0;
  const bestRatio = attemptRows.reduce((m, a) => Math.max(m, a.total ? a.score / a.total : 0), 0);

  const subjects = new Map<string, { sum: number; n: number }>();
  for (const a of attemptRows) {
    const cur = subjects.get(a.subject) ?? { sum: 0, n: 0 };
    cur.sum += a.total ? a.score / a.total : 0;
    cur.n += 1;
    subjects.set(a.subject, cur);
  }

  const badges = [
    { id: "course1", icon: "📚", name: "Premier cours", desc: "Importer un cours", earned: nCourses >= 1 },
    { id: "course5", icon: "🎓", name: "Bibliothèque", desc: "5 cours importés", earned: nCourses >= 5 },
    { id: "exam1", icon: "📝", name: "Premier examen", desc: "Passer un examen blanc", earned: attemptRows.length >= 1 },
    { id: "excel", icon: "🏆", name: "Excellence", desc: "Score ≥ 80 % à un examen", earned: bestRatio >= 0.8 },
    { id: "streak3", icon: "🔥", name: "Régularité", desc: "3 jours d'affilée", earned: target.streak >= 3 },
    { id: "streak7", icon: "⚡", name: "Semaine parfaite", desc: "7 jours d'affilée", earned: target.streak >= 7 },
    { id: "memo", icon: "🧠", name: "Mémoire d'éléphant", desc: "50 fiches révisées", earned: reviews >= 50 },
    { id: "creator", icon: "🎨", name: "Créateur", desc: "5 créations Studio", earned: nGens >= 5 },
    { id: "social", icon: "💬", name: "Moteur social", desc: "3 posts communauté", earned: nPosts >= 3 },
  ];

  return {
    name: target.name,
    xp: target.xp,
    streak: target.streak,
    title: xpTitle(target.xp),
    days,
    kinds,
    totals: { courses: nCourses, generations: nGens, posts: nPosts, cards: nCards, reviews, attempts: attemptRows.length, due: dueRows[0]?.n ?? 0 },
    mastery: [...subjects.entries()].map(([subject, v]) => ({ subject, ratio: v.sum / v.n, attempts: v.n })).sort((a, b) => b.attempts - a.attempts).slice(0, 6),
    recentAttempts: attemptRows.slice(0, 8),
    badges,
    parentCode: target.parentCode,
  };
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const code = req.nextUrl.searchParams.get("code");
  if (code) {
    if (!["parent", "admin"].includes(user.role)) {
      return Response.json({ error: "Seuls les comptes Parent ou Admin peuvent consulter le suivi d'un apprenant." }, { status: 403 });
    }
    const rows = await db.select().from(users).where(eq(users.parentCode, code.trim().toUpperCase())).limit(1);
    const child = rows[0];
    if (!child) return Response.json({ error: "Code apprenant introuvable. Vérifie le code (format AF-XXXXXX)." }, { status: 404 });
    return Response.json({ child: await buildStats(child) });
  }
  return Response.json({ stats: await buildStats(user) });
}