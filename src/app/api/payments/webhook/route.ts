import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { refreshPayment } from "@/lib/payments";

/**
 * Webhook CinetPay (notify_url).
 * CinetPay ping l'URL en GET puis notifie en POST x-www-form-urlencoded (cpm_trans_id).
 * Sécurité : on ne fait jamais confiance au POST — on revérifie via l'API /payment/check.
 * Idempotent : finalizePayment ne s'applique qu'aux paiements encore "pending".
 */

export async function GET() {
  return new Response("OK", { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    let transId = "";
    const type = req.headers.get("content-type") ?? "";
    if (type.includes("application/json")) {
      const body = (await req.json()) as { cpm_trans_id?: string };
      transId = body.cpm_trans_id ?? "";
    } else {
      const form = await req.formData();
      transId = String(form.get("cpm_trans_id") ?? "");
    }
    if (transId) {
      const rows = await db.select().from(payments).where(eq(payments.reference, transId)).limit(1);
      const payment = rows[0];
      if (payment && payment.status === "pending") {
        await refreshPayment(payment); // vérification serveur via /payment/check
      }
    }
  } catch {
    /* on répond toujours 200 pour éviter les retries inutiles */
  }
  return Response.json({ ok: true });
}