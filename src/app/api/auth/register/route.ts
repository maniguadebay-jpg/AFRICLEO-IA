import { NextRequest } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, createSession, newParentCode } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const rl = rateLimit(`register:${clientIp(req)}`, 6, 60 * 60_000);
    if (!rl.ok) return Response.json({ error: "Trop de créations de compte depuis ce réseau. Réessaie plus tard." }, { status: 429 });
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
      level?: string;
      goal?: string;
    };
    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const role = ["student", "teacher", "parent"].includes(body.role ?? "") ? body.role! : "student";
    const level = ["college", "lycee", "universite", "pro"].includes(body.level ?? "") ? body.level! : "lycee";

    if (name.length < 2) return Response.json({ error: "Ton nom doit contenir au moins 2 caractères." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Adresse e-mail invalide." }, { status: 400 });
    if (password.length < 8) return Response.json({ error: "Le mot de passe doit contenir au moins 8 caractères." }, { status: 400 });

    const rows = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash: hashPassword(password),
        role,
        level,
        credits: 2000, // crédits Marketplace de bienvenue (sandbox)
        goal: (body.goal ?? "").slice(0, 200) || null,
        parentCode: newParentCode(),
      })
      .onConflictDoNothing({ target: users.email })
      .returning({ id: users.id });

    const row = rows[0];
    if (!row) return Response.json({ error: "Un compte existe déjà avec cet e-mail. Connecte-toi." }, { status: 409 });

    await createSession(row.id);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Erreur serveur, réessaie." }, { status: 500 });
  }
}