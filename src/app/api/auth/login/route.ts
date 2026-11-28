import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { verifyPassword, createSession } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const rl = rateLimit(`login:${clientIp(req)}`, 12, 60_000);
    if (!rl.ok) return Response.json({ error: `Trop de tentatives. Réessaie dans ${rl.retryAfter} s.` }, { status: 429 });
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const user = rows[0];
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return Response.json({ error: "E-mail ou mot de passe incorrect." }, { status: 401 });
    }
    await createSession(user.id);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Erreur serveur, réessaie." }, { status: 500 });
  }
}