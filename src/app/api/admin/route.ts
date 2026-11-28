import { NextRequest } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { users, courses, generations, examAttempts, messages, payments, posts, listings, purchases } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { hasCinetPay } from "@/lib/payments";
import { hasGemini } from "@/lib/ai";
import { PLANS, type PlanId } from "@/lib/plans";

async function requireAdminApi() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return null;
  return user;
}

export async function GET(req: NextRequest) {
  const admin = await requireAdminApi();
  if (!admin) return Response.json({ error: "Accès réservé à l'administration." }, { status: 403 });

  const [allUsers, courseCounts, genCounts, attemptCounts, msgCounts, recentPayments, totals, marketListings, marketSales] = await Promise.all([
    db.select().from(users).orderBy(desc(users.createdAt)).limit(200),
    db.select({ userId: courses.userId, n: sql<number>`count(*)::int` }).from(courses).groupBy(courses.userId),
    db.select({ userId: generations.userId, n: sql<number>`count(*)::int` }).from(generations).groupBy(generations.userId),
    db.select({ userId: examAttempts.userId, n: sql<number>`count(*)::int` }).from(examAttempts).groupBy(examAttempts.userId),
    db.select({ userId: messages.userId, n: sql<number>`count(*)::int` }).from(messages).groupBy(messages.userId),
    db
      .select({
        id: payments.id,
        amount: payments.amount,
        provider: payments.provider,
        plan: payments.plan,
        status: payments.status,
        mode: payments.mode,
        reference: payments.reference,
        createdAt: payments.createdAt,
        userName: users.name,
      })
      .from(payments)
      .innerJoin(users, eq(users.id, payments.userId))
      .orderBy(desc(payments.createdAt))
      .limit(12),
    Promise.all([
      db.select({ n: sql<number>`count(*)::int` }).from(users),
      db.select({ n: sql<number>`count(*)::int` }).from(generations),
      db.select({ n: sql<number>`count(*)::int` }).from(examAttempts),
      db.select({ n: sql<number>`count(*)::int` }).from(posts),
    ]),
    db.select({ n: sql<number>`count(*)::int` }).from(listings).where(eq(listings.status, "active")),
    db.select({ n: sql<number>`count(*)::int`, gmv: sql<number>`coalesce(sum(${purchases.amount}), 0)::int` }).from(purchases),
  ]);

  const mapOf = (rows: { userId: string; n: number }[]) => new Map(rows.map((r) => [r.userId, r.n]));
  const cm = mapOf(courseCounts), gm = mapOf(genCounts), am = mapOf(attemptCounts), mm = mapOf(msgCounts);
  const mrr = allUsers.reduce((sum, u) => sum + (PLANS[u.plan as PlanId]?.price ?? 0), 0);

  return Response.json({
    users: allUsers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      plan: u.plan,
      level: u.level,
      xp: u.xp,
      streak: u.streak,
      createdAt: u.createdAt,
      courses: cm.get(u.id) ?? 0,
      generations: gm.get(u.id) ?? 0,
      attempts: am.get(u.id) ?? 0,
      messages: mm.get(u.id) ?? 0,
    })),
    payments: recentPayments,
    totals: {
      users: totals[0][0]?.n ?? 0,
      generations: totals[1][0]?.n ?? 0,
      attempts: totals[2][0]?.n ?? 0,
      posts: totals[3][0]?.n ?? 0,
      mrr,
      marketplace: { listings: marketListings[0]?.n ?? 0, sales: marketSales[0]?.n ?? 0, gmv: marketSales[0]?.gmv ?? 0 },
    },
    paymentsConfig: {
      live: hasCinetPay(),
      gateway: "CinetPay",
      providers: ["Orange Money", "MTN MoMo", "Wave", "Carte bancaire"],
      envKeys: ["CINETPAY_API_KEY", "CINETPAY_SITE_ID"],
      webhook: "/api/payments/webhook",
    },
    deployment: (() => {
      const fwdHost = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
      const fwdProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? "http";
      const detectedUrl = process.env.SITE_URL || (fwdHost ? `${fwdProto}://${fwdHost}` : req.nextUrl.origin);
      return {
        node: process.version,
        siteUrl: detectedUrl,
        env: [
          { key: "DATABASE_URL", set: Boolean(process.env.DATABASE_URL), required: true, desc: "PostgreSQL (Neon, Supabase, RDS…)" },
          { key: "SITE_URL", set: Boolean(process.env.SITE_URL) || !detectedUrl.includes("localhost"), required: false, desc: `Domaine public actif : ${detectedUrl}` },
          { key: "GEMINI_API_KEY", set: hasGemini(), required: false, desc: "IA générative complète + photo vers cours (moteur local actif par défaut)" },
          { key: "CINETPAY_API_KEY", set: Boolean(process.env.CINETPAY_API_KEY), required: false, desc: "Encaissement réel OM / MTN / Wave / carte (sandbox actif par défaut)" },
          { key: "CINETPAY_SITE_ID", set: Boolean(process.env.CINETPAY_SITE_ID), required: false, desc: "Identifiant service CinetPay" },
        ],
      };
    })(),
  });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdminApi();
  if (!admin) return Response.json({ error: "Accès réservé à l'administration." }, { status: 403 });
  const body = (await req.json()) as { userId?: string; plan?: string; role?: string };
  if (!body.userId) return Response.json({ error: "Utilisateur manquant." }, { status: 400 });
  const updates: { plan?: string; role?: string; planExpiresAt?: Date | null } = {};
  if (body.plan && body.plan in PLANS) {
    updates.plan = body.plan;
    updates.planExpiresAt = body.plan === "free" ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }
  if (body.role && ["student", "teacher", "parent", "admin"].includes(body.role)) {
    if (body.userId === admin.id && body.role !== "admin") {
      return Response.json({ error: "Tu ne peux pas retirer ton propre rôle admin." }, { status: 400 });
    }
    updates.role = body.role;
  }
  if (!Object.keys(updates).length) return Response.json({ error: "Rien à modifier." }, { status: 400 });
  await db.update(users).set(updates).where(eq(users.id, body.userId));
  return Response.json({ ok: true });
}