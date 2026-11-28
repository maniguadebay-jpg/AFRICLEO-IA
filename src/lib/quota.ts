import { and, eq, gte, notInArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { messages, courses, exams, generations } from "@/db/schema";
import { getPlan } from "@/lib/plans";
import { dayKey } from "@/lib/auth";

async function count(table: "messages" | "courses" | "exams" | "generations", userId: string, todayOnly: boolean, extra?: ReturnType<typeof eq>): Promise<number> {
  const start = new Date(dayKey() + "T00:00:00.000Z");
  const map = { messages, courses, exams, generations } as const;
  const t = map[table];
  const conds = [eq(t.userId, userId)];
  if (todayOnly) conds.push(gte(t.createdAt, start));
  if (extra) conds.push(extra);
  const rows = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(t)
    .where(and(...conds));
  return rows[0]?.n ?? 0;
}

export type Usage = {
  messagesToday: number;
  coursesTotal: number;
  examsToday: number;
  studioToday: number;
};

export async function getUsage(userId: string): Promise<Usage> {
  const [messagesToday, coursesTotal, examsToday, studioToday] = await Promise.all([
    count("messages", userId, true, eq(messages.role, "user")),
    count("courses", userId, false),
    count("exams", userId, true),
    count("generations", userId, true, notInArray(generations.tool, ["certificate", "orientation"])),
  ]);
  return { messagesToday, coursesTotal, examsToday, studioToday };
}

export function checkQuota(
  planId: string,
  usage: Usage,
  kind: "messages" | "courses" | "exams" | "studio"
): { ok: true } | { ok: false; error: string } {
  const plan = getPlan(planId);
  const rules = {
    messages: { used: usage.messagesToday, max: plan.limits.messagesPerDay, label: "messages IA aujourd'hui" },
    courses: { used: usage.coursesTotal, max: plan.limits.coursesTotal, label: "cours importés" },
    exams: { used: usage.examsToday, max: plan.limits.examsPerDay, label: "examens blancs aujourd'hui" },
    studio: { used: usage.studioToday, max: plan.limits.studioPerDay, label: "créations Studio aujourd'hui" },
  } as const;
  const r = rules[kind];
  if (r.used >= r.max) {
    return {
      ok: false,
      error: `Limite atteinte : ${r.max} ${r.label} avec le plan ${plan.name}. Passe au plan supérieur pour continuer — dès 2 500 FCFA/mois.`,
    };
  }
  return { ok: true };
}