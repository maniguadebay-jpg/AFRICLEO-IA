import { and, eq, sql } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { db } from "@/db";
import { payments, users, type Payment, type User } from "@/db/schema";
import { PLANS } from "@/lib/plans";

/**
 * Passerelle de paiement AFRILEO.
 * - LIVE : agrégateur CinetPay (Orange Money CI, MTN MoMo CI, Wave CI, cartes)
 *   activé dès que CINETPAY_API_KEY + CINETPAY_SITE_ID sont définis côté serveur.
 *   Docs : https://docs.cinetpay.com/api/1.0-fr/checkout/initialisation
 * - SANDBOX : simulation réaliste (demande envoyée → confirmation ~8 s → activation).
 */

const API = "https://api-checkout.cinetpay.com/v2";
const SANDBOX_CONFIRM_MS = 8000;

export function hasCinetPay(): boolean {
  return Boolean(process.env.CINETPAY_API_KEY && process.env.CINETPAY_SITE_ID);
}

/** Référence alphanumérique (compatible transaction_id CinetPay). */
export function newReference(prefix: string): string {
  return prefix + randomBytes(6).toString("hex").toUpperCase();
}

function cleanDescription(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

async function cinetpayInit(p: Payment, user: User, origin: string): Promise<string | null> {
  const parts = user.name.split(/\s+/);
  const surname = parts[0] ?? "Client";
  const givenName = parts.slice(1).join(" ") || "AFRILEO";
  const body = {
    apikey: process.env.CINETPAY_API_KEY,
    site_id: process.env.CINETPAY_SITE_ID,
    transaction_id: p.reference,
    amount: Math.max(5, Math.round(p.amount / 5) * 5), // multiple de 5 exigé
    currency: "XOF",
    description: cleanDescription(p.kind === "topup" ? "Recharge credits AFRILEO" : `Abonnement AFRILEO ${p.plan}`),
    customer_id: user.id,
    customer_name: givenName,
    customer_surname: surname,
    customer_email: user.email,
    customer_phone_number: p.phone ?? "",
    customer_address: "Abidjan",
    customer_city: "Abidjan",
    customer_country: "CI",
    customer_state: "CI",
    customer_zip_code: "00225",
    channels: p.provider === "card" ? "CREDIT_CARD" : "MOBILE_MONEY",
    notify_url: `${origin}/api/payments/webhook`,
    return_url: `${origin}${p.kind === "topup" ? "/app/marketplace" : "/app/abonnement"}?paid=${p.reference}`,
    metadata: p.reference,
    lang: "FR",
  };
  try {
    const res = await fetch(`${API}/payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
    const data = (await res.json()) as { code?: string; data?: { payment_url?: string } };
    if ((data.code === "201" || data.code === "00") && data.data?.payment_url) return data.data.payment_url;
    return null;
  } catch {
    return null;
  }
}

export async function cinetpayCheck(reference: string): Promise<"completed" | "failed" | "cancelled" | "pending"> {
  try {
    const res = await fetch(`${API}/payment/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        apikey: process.env.CINETPAY_API_KEY,
        site_id: process.env.CINETPAY_SITE_ID,
        transaction_id: reference,
      }),
      signal: AbortSignal.timeout(15000),
    });
    const data = (await res.json()) as { code?: string; data?: { status?: string } };
    if (data.code !== "00") return "pending";
    const status = (data.data?.status ?? "").toUpperCase();
    if (status === "ACCEPTED" || status === "VALIDATED") return "completed";
    if (status === "REFUSED") return "failed";
    if (status === "CANCELLED") return "cancelled";
    return "pending";
  } catch {
    return "pending";
  }
}

/** Applique les effets du paiement — idempotent (update conditionnel pending → completed). */
export async function finalizePayment(reference: string): Promise<Payment | null> {
  const rows = await db
    .update(payments)
    .set({ status: "completed", confirmedAt: new Date() })
    .where(and(eq(payments.reference, reference), eq(payments.status, "pending")))
    .returning();
  const p = rows[0];
  if (!p) return null;
  if (p.kind === "topup") {
    await db.update(users).set({ credits: sql`${users.credits} + ${p.amount}` }).where(eq(users.id, p.userId));
  } else if (p.plan in PLANS && p.plan !== "free") {
    await db
      .update(users)
      .set({ plan: p.plan, planExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) })
      .where(eq(users.id, p.userId));
  }
  return p;
}

/** Rafraîchit un paiement en attente (vérification live ou auto-confirmation sandbox). */
export async function refreshPayment(p: Payment): Promise<Payment> {
  if (p.status !== "pending") return p;
  if (p.mode === "live") {
    const st = await cinetpayCheck(p.reference);
    if (st === "completed") return (await finalizePayment(p.reference)) ?? p;
    if (st === "failed" || st === "cancelled") {
      await db
        .update(payments)
        .set({ status: st })
        .where(and(eq(payments.reference, p.reference), eq(payments.status, "pending")));
      return { ...p, status: st };
    }
    return p;
  }
  if (Date.now() - p.createdAt.getTime() >= SANDBOX_CONFIRM_MS) {
    return (await finalizePayment(p.reference)) ?? p;
  }
  return p;
}

export async function initiatePayment(opts: {
  user: User;
  kind: "subscription" | "topup";
  plan: string;
  amount: number;
  provider: string;
  phone: string | null;
  origin: string;
}): Promise<{ ok: true; reference: string; mode: string; checkoutUrl: string | null } | { ok: false; error: string }> {
  const mode = hasCinetPay() ? "live" : "sandbox";
  const reference = newReference(opts.kind === "topup" ? "RC" : "AF");
  const inserted = await db
    .insert(payments)
    .values({
      userId: opts.user.id,
      provider: opts.provider,
      phone: opts.phone,
      amount: opts.amount,
      plan: opts.plan,
      status: "pending",
      reference,
      kind: opts.kind,
      mode,
    })
    .returning();
  const p = inserted[0]!;
  if (mode === "live") {
    const url = await cinetpayInit(p, opts.user, opts.origin);
    if (!url) {
      await db.update(payments).set({ status: "failed" }).where(eq(payments.id, p.id));
      return { ok: false, error: "L'agrégateur de paiement est injoignable ou a refusé l'initialisation. Réessaie dans un instant." };
    }
    await db.update(payments).set({ checkoutUrl: url }).where(eq(payments.id, p.id));
    return { ok: true, reference, mode, checkoutUrl: url };
  }
  return { ok: true, reference, mode, checkoutUrl: null };
}