import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { initiatePayment, hasCinetPay } from "@/lib/payments";
import { PLANS, type PlanId } from "@/lib/plans";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const rl = rateLimit(`pay:${user.id}`, 10, 60_000);
  if (!rl.ok) return Response.json({ error: "Trop de paiements initiés. Patiente une minute." }, { status: 429 });
  const body = (await req.json()) as {
    kind?: string;
    plan?: string;
    amount?: number;
    provider?: string;
    phone?: string;
  };
  const kind = body.kind === "topup" ? "topup" : body.kind === "subscription" ? "subscription" : null;
  if (!kind) return Response.json({ error: "Type de paiement inconnu." }, { status: 400 });

  let plan = "credits";
  let amount = 0;
  if (kind === "subscription") {
    const planId = body.plan as PlanId;
    if (!["starter", "premium", "teacher"].includes(planId)) {
      return Response.json({ error: "Plan payant invalide (Starter, Premium ou Enseignant Pro)." }, { status: 400 });
    }
    plan = planId;
    amount = PLANS[planId].price ?? 0;
  } else {
    amount = Math.round(body.amount ?? 0);
    if (amount < 500 || amount > 100000) {
      return Response.json({ error: "Montant de recharge entre 500 et 100 000 FCFA." }, { status: 400 });
    }
  }

  const provider = body.provider ?? "";
  if (!["orange", "mtn", "wave", "card"].includes(provider)) {
    return Response.json({ error: "Choisis Orange Money, MTN MoMo, Wave ou carte bancaire." }, { status: 400 });
  }
  const phone = (body.phone ?? "").replace(/[^\d+]/g, "");
  if (provider !== "card" && phone.replace(/\D/g, "").length < 8) {
    return Response.json({ error: "Entre le numéro lié à ton compte Mobile Money (8 chiffres minimum)." }, { status: 400 });
  }

  const result = await initiatePayment({
    user,
    kind,
    plan,
    amount,
    provider,
    phone: provider === "card" ? null : phone,
    origin: req.nextUrl.origin,
  });
  if (!result.ok) return Response.json({ error: result.error }, { status: 502 });
  return Response.json({
    ...result,
    pending: true,
    live: hasCinetPay(),
    amount,
    provider,
  });
}