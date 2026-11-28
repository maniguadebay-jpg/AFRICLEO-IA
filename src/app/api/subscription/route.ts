import { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { db } from "@/db";
import { payments, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { PLANS, type PlanId } from "@/lib/plans";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const rows = await db
    .select()
    .from(payments)
    .where(eq(payments.userId, user.id))
    .orderBy(desc(payments.createdAt))
    .limit(30);
  return Response.json({ payments: rows, plan: user.plan, planExpiresAt: user.planExpiresAt });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const body = (await req.json()) as { plan?: string; provider?: string; phone?: string };
  const planId = body.plan as PlanId;
  if (!(planId in PLANS)) return Response.json({ error: "Plan inconnu." }, { status: 400 });
  const reference = "AF-" + randomBytes(4).toString("hex").toUpperCase();

  // Retour au plan gratuit : immédiat, sans paiement.
  if (planId === "free") {
    await db.update(users).set({ plan: "free", planExpiresAt: null }).where(eq(users.id, user.id));
    return Response.json({ ok: true, plan: "free", message: "Tu es repassé au plan Gratuit." });
  }

  // Établissement : demande de devis enregistrée.
  if (planId === "school") {
    await db.insert(payments).values({
      userId: user.id,
      provider: "quote",
      phone: (body.phone ?? "").slice(0, 30) || null,
      amount: 0,
      plan: "school",
      status: "quote",
      reference,
    });
    return Response.json({
      ok: true,
      plan: user.plan,
      quote: true,
      reference,
      message: `Demande de devis ${reference} enregistrée. Notre équipe Établissements te recontacte sous 24 h (démo).`,
    });
  }

  // Les plans payants passent désormais par le flux sécurisé /api/payments/initiate
  // (CinetPay live : Orange Money / MTN MoMo / Wave / carte, ou sandbox avec confirmation).
  return Response.json(
    { error: "Paiement requis : utilise le parcours Mobile Money sécurisé (initiation + confirmation).", usePayments: true },
    { status: 400 }
  );
}