"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";
import { providerMeta } from "@/lib/providers";
import { fmtFCFA } from "@/lib/plans";

export type PendingPayment = {
  reference: string;
  mode: string; // sandbox | live
  checkoutUrl: string | null;
  provider: string;
  amount: number;
  label: string;
};

/**
 * Fenêtre de confirmation Mobile Money :
 * - LIVE : redirection vers le guichet CinetPay + vérification automatique (webhook/check).
 * - SANDBOX : simulation de la demande USSD, confirmation automatique ~8 s.
 */
export default function PaymentConfirm({
  payment,
  onSuccess,
  onClose,
}: {
  payment: PendingPayment;
  onSuccess: (message: string) => void;
  onClose: () => void;
}) {
  const meta = providerMeta(payment.provider);
  const [status, setStatus] = useState<"pending" | "completed" | "failed" | "cancelled">("pending");
  const [seconds, setSeconds] = useState(0);
  const [checking, setChecking] = useState(false);
  const doneRef = useRef(false);
  const live = payment.mode === "live";

  const check = useCallback(async () => {
    try {
      const res = await fetch(`/api/payments/status?ref=${encodeURIComponent(payment.reference)}`);
      const data = await res.json();
      if (!res.ok) return;
      setStatus(data.status);
      if (data.status === "completed" && !doneRef.current) {
        doneRef.current = true;
        setTimeout(() => onSuccess(data.message ?? `Paiement ${payment.reference} confirmé ✅`), 900);
      }
    } catch { /* réseau */ }
  }, [payment.reference, onSuccess]);

  useEffect(() => {
    const tick = setInterval(() => setSeconds((s) => s + 1), 1000);
    const poll = setInterval(() => {
      if (!doneRef.current) check();
    }, 2500);
    const stop = setTimeout(() => clearInterval(poll), 180000);
    return () => { clearInterval(tick); clearInterval(poll); clearTimeout(stop); };
  }, [check]);

  async function cancel() {
    try {
      await fetch("/api/payments/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel", reference: payment.reference }),
      });
    } catch { /* fermer quand même */ }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-night/85 backdrop-blur-sm" />
      <div className="card anim relative w-full max-w-md border-brand/30 p-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-3xl" style={{ backgroundColor: meta.color + "1e", border: `1px solid ${meta.color}55` }}>
          {meta.icon}
        </div>
        <h3 className="font-display mt-3 text-lg font-extrabold">
          {status === "completed" ? "Paiement confirmé !" : status === "failed" ? "Paiement refusé" : status === "cancelled" ? "Paiement annulé" : `Paiement ${meta.name}`}
        </h3>
        <p className="mt-1 text-xs text-mut">{payment.label} · <strong className="text-snow">{fmtFCFA(payment.amount)}</strong> · réf. {payment.reference}</p>

        {status === "pending" && (
          <>
            {live ? (
              <div className="mt-4 space-y-3">
                <a href={payment.checkoutUrl ?? "#"} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
                  🔒 Ouvrir la page de paiement sécurisée →
                </a>
                <p className="text-[11px] leading-relaxed text-mut">
                  Choisis {meta.name} sur le guichet CinetPay et valide. Cette fenêtre se mettra à jour automatiquement dès la confirmation (webhook bancaire).
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-line bg-white/[0.03] p-4 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-mut">📱 Confirme sur ton téléphone</span>
                  <span className="chip !border-cyana/40 !py-0.5 text-[9px] !text-cyana">SIMULATION</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-snow/90">{meta.ussd}</p>
                <p className="mt-2 text-[10px] text-mut">Demande envoyée au numéro indiqué · en production, cette étape est un vrai push {meta.name}.</p>
              </div>
            )}
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-brand">
              <Spinner /> En attente de confirmation… <span className="tabular-nums text-mut">{seconds}s</span>
            </div>
            <div className="mt-1 flex items-center justify-center gap-1.5">
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-brand" />
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-brand" style={{ animationDelay: "0.2s" }} />
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-brand" style={{ animationDelay: "0.4s" }} />
            </div>
            {seconds > 30 && (
              <button onClick={async () => { setChecking(true); await check(); setChecking(false); }} className="btn-ghost mt-3 w-full !py-2 text-xs">
                {checking ? <Spinner /> : "🔄 Vérifier maintenant"}
              </button>
            )}
          </>
        )}

        {status === "completed" && (
          <div className="mt-4 rounded-xl border border-mint/40 bg-mint/10 p-4">
            <div className="text-3xl">✅</div>
            <p className="mt-1 text-sm font-semibold text-mint">{fmtFCFA(payment.amount)} encaissés — activation en cours…</p>
          </div>
        )}
        {(status === "failed" || status === "cancelled") && (
          <div className="mt-4 rounded-xl border border-rosea/40 bg-rosea/10 p-4 text-sm text-rose-300">
            {status === "failed" ? "Le paiement a été refusé (solde insuffisant ou délai dépassé). Réessaie." : "Tu as annulé ce paiement. Aucun montant n'a été débité."}
          </div>
        )}

        <div className="mt-5 flex gap-2">
          {status === "pending" ? (
            <button onClick={cancel} className="btn-ghost w-full !py-2.5 text-xs">Annuler le paiement</button>
          ) : status === "completed" ? null : (
            <button onClick={onClose} className="btn-primary w-full !py-2.5 text-xs">Fermer</button>
          )}
        </div>
        <p className={cn("mt-3 text-[9px] text-mut/70")}>
          {live ? "Guichet sécurisé CinetPay · Orange Money · MTN MoMo · Wave · Carte" : "Mode sandbox : aucun débit réel — le flux reproduit le parcours de production."}
        </p>
      </div>
    </div>
  );
}