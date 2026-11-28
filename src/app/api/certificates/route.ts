import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { db } from "@/db";
import { examAttempts, exams, generations } from "@/db/schema";
import { getCurrentUser, awardXp } from "@/lib/auth";
import { certificateSVG } from "@/lib/certificate";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const body = (await req.json()) as { attemptId?: string };
  const rows = await db
    .select({ attempt: examAttempts, exam: exams })
    .from(examAttempts)
    .innerJoin(exams, eq(exams.id, examAttempts.examId))
    .where(and(eq(examAttempts.id, body.attemptId ?? ""), eq(examAttempts.userId, user.id)))
    .limit(1);
  const row = rows[0];
  if (!row) return Response.json({ error: "Résultat d'examen introuvable." }, { status: 404 });
  const ratio = row.attempt.total ? row.attempt.score / row.attempt.total : 0;
  if (ratio < 0.8) {
    return Response.json({ error: "Le certificat se débloque à partir de 80 % de réussite. Retente l'examen !" }, { status: 400 });
  }
  const reference = "CERT-" + randomBytes(4).toString("hex").toUpperCase();
  const svg = certificateSVG({
    name: user.name,
    examTitle: row.exam.title,
    score: row.attempt.score,
    total: row.attempt.total,
    date: row.attempt.completedAt,
    reference,
  });
  const title = `Certificat — ${row.exam.title.replace(/^Examen blanc — /, "")}`;
  await db.insert(generations).values({
    userId: user.id,
    tool: "certificate",
    title,
    output: svg,
    meta: { reference, score: `${row.attempt.score}/${row.attempt.total}` },
  });
  await awardXp(user.id, "exam", 5);
  return Response.json({ ok: true, svg, title, reference });
}