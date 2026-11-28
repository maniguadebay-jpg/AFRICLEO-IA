import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { refreshPayment } from "@/lib/payments";
import { PLANS, type PlanId } from "@/lib/plans";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const ref = (req.nextUrl.searchParams.get("ref") ?? "").trim();
  const rows = await db
    .select()
    .from(payments)
    .where(and(eq(payments.reference, ref), eq(payments.userId, user.id)))
    .limit(1);
  const payment = rows[0];
  if (!payment) return Response.json({ error: "Paiement introuvable." }, { status: 404 });
  const fresh = await refreshPayment(payment);
  const message =
    fresh.status === "completed"
      ? fresh.kind === "topup"
        ? `Recharge de ${fresh.amount.toLocaleString("fr-FR")} FCFA confirmée. Réf. ${fresh.reference}.`
        : `Paiement de ${fresh.amount.toLocaleString("fr-FR")} FCFA confirmé — plan ${PLANS[fresh.plan as PlanId]?.name ?? fresh.plan} actif pour 30 jours. Réf. ${fresh.reference}.`
      : fresh.status === "failed"
        ? "Le paiement a été refusé. Vérifie ton solde Mobile Money puis réessaie."
        : fresh.status === "cancelled"
          ? "Paiement annulé."
          : null;
  return Response.json({
    status: fresh.status,
    kind: fresh.kind,
    plan: fresh.plan,
    amount: fresh.amount,
    mode: fresh.mode,
    provider: fresh.provider,
    reference: fresh.reference,
    message,
  });
}

/** Annulation d'un paiement en attente. */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const body = (await req.json()) as { action?: string; reference?: string };
  if (body.action !== "cancel") return Response.json({ error: "Action inconnue." }, { status: 400 });
  await db
    .update(payments)
    .set({ status: "cancelled" })
    .where(
      and(
        eq(payments.reference, body.reference ?? ""),
        eq(payments.userId, user.id),
        eq(payments.status, "pending")
      )
    );
  return Response.json({ ok: true });
}