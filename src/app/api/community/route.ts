import { NextRequest } from "next/server";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { posts, postLikes, users, activities } from "@/db/schema";
import { getCurrentUser, awardXp } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

const DUEL_QUESTIONS = [
  {
    q: "Dans un triangle rectangle de côtés 3 cm et 4 cm, quelle est la longueur de l'hypoténuse ?",
    options: ["5 cm", "7 cm", "6 cm", "12 cm"],
    answer: 0,
  },
  {
    q: "Quel organite cellulaire capte la lumière lors de la photosynthèse ?",
    options: ["Le chloroplaste", "La mitochondrie", "Le ribosome", "L'appareil de Golgi"],
    answer: 0,
  },
  {
    q: "Quelle organisation harmonise le droit des affaires dans 17 pays africains ?",
    options: ["L'OHADA", "L'OPEP", "L'OTAN", "L'ASEAN"],
    answer: 0,
  },
  {
    q: "Quelle ville historique malienne abritait la célèbre université de Sankoré ?",
    options: ["Tombouctou", "Kano", "Zanzibar", "Axoum"],
    answer: 0,
  },
  {
    q: "Selon la science cognitive, quelle méthode double la rétention par rapport à la simple relecture ?",
    options: ["Le rappel actif espacé", "Tout relire la veille", "Surligner tout le texte", "Apprendre sans pause"],
    answer: 0,
  },
];

function weekStart(): Date {
  const d = new Date();
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const [postRows, leaders, challengeRows] = await Promise.all([
    db
      .select({
        id: posts.id,
        content: posts.content,
        likesCount: posts.likesCount,
        createdAt: posts.createdAt,
        authorId: users.id,
        authorName: users.name,
        authorLevel: users.level,
        authorXp: users.xp,
        authorRole: users.role,
        likedByMe: sql<boolean>`exists(select 1 from post_likes pl where pl.post_id = ${posts.id} and pl.user_id = ${user.id})`,
      })
      .from(posts)
      .innerJoin(users, eq(users.id, posts.userId))
      .orderBy(desc(posts.createdAt))
      .limit(40),
    db
      .select({ id: users.id, name: users.name, xp: users.xp, streak: users.streak, level: users.level, role: users.role })
      .from(users)
      .where(sql`${users.role} in ('student','teacher')`)
      .orderBy(desc(users.xp))
      .limit(8),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(activities)
      .where(and(eq(activities.userId, user.id), eq(activities.kind, "review"), gte(activities.createdAt, weekStart()))),
  ]);
  return Response.json({
    posts: postRows,
    leaderboard: leaders,
    challenge: { goal: 30, done: challengeRows[0]?.n ?? 0, label: "Révise 30 fiches cette semaine" },
    duelQuestions: DUEL_QUESTIONS.map((d) => ({ q: d.q, options: d.options })),
    me: user.id,
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const body = (await req.json()) as {
    action?: string;
    content?: string;
    postId?: string;
    answers?: number[];
    share?: boolean;
  };

  if (body.action === "duel") {
    const rl = rateLimit(`duel:${user.id}`, 4, 10 * 60_000);
    if (!rl.ok) {
      return Response.json({ error: "Reprends ton souffle ! Tu pourras relancer un duel dans quelques minutes." }, { status: 429 });
    }
    const answers = Array.isArray(body.answers) ? body.answers : [];
    let score = 0;
    DUEL_QUESTIONS.forEach((d, i) => {
      if (answers[i] === d.answer) score += 1;
    });
    const xpEarned = score * 6 + (score === DUEL_QUESTIONS.length ? 10 : 0);
    if (xpEarned > 0) await awardXp(user.id, "exam", xpEarned);
    if (body.share && score >= 3) {
      await db.insert(posts).values({
        userId: user.id,
        content: `⚔️ Défi Duel AFRILEO terminé avec **${score}/${DUEL_QUESTIONS.length}** (+${xpEarned} XP) ! Qui relève le défi aujourd'hui ? 🔥`,
      });
    }
    return Response.json({
      ok: true,
      score,
      total: DUEL_QUESTIONS.length,
      xpEarned,
      message: `Bravo ! Score ${score}/${DUEL_QUESTIONS.length} · +${xpEarned} XP ajoutés au classement !`,
    });
  }

  if (body.action === "post") {
    const content = (body.content ?? "").trim().slice(0, 1000);
    if (content.length < 3) return Response.json({ error: "Ton message est trop court." }, { status: 400 });
    await db.insert(posts).values({ userId: user.id, content });
    await awardXp(user.id, "post", 8);
    return Response.json({ ok: true });
  }

  if (body.action === "like" && body.postId) {
    const existing = await db
      .select()
      .from(postLikes)
      .where(and(eq(postLikes.postId, body.postId), eq(postLikes.userId, user.id)))
      .limit(1);
    if (existing[0]) {
      await db.delete(postLikes).where(and(eq(postLikes.postId, body.postId), eq(postLikes.userId, user.id)));
      await db.update(posts).set({ likesCount: sql`greatest(0, ${posts.likesCount} - 1)` }).where(eq(posts.id, body.postId));
      return Response.json({ ok: true, liked: false });
    }
    await db.insert(postLikes).values({ postId: body.postId, userId: user.id }).onConflictDoNothing();
    await db.update(posts).set({ likesCount: sql`${posts.likesCount} + 1` }).where(eq(posts.id, body.postId));
    return Response.json({ ok: true, liked: true });
  }

  return Response.json({ error: "Action inconnue." }, { status: 400 });
}