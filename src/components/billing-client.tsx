"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui";
import { cn, timeAgoFr } from "@/lib/utils";
import { PLANS, PLAN_ORDER, fmtFCFA, type Plan, type PlanId } from "@/lib/plans";
import { SITE_CONTACT } from "@/lib/site";
import PaymentConfirm, { type PendingPayment } from "@/components/payment-confirm";

type Payment = { id: string; provider: string; phone: string | null; amount: number; plan: string; status: string; reference: string; createdAt: string; mode: string; kind: string };

const PROVIDERS = [
  { id: "orange", name: "Orange Money", icon: "🟠", color: "#f97316" },
  { id: "mtn", name: "MTN MoMo", icon: "🟡", color: "#facc15" },
  { id: "wave", name: "Wave", icon: "🔵", color: "#38bdf8" },
  { id: "card", name: "Carte bancaire", icon: "💳", color: "#94a3b8" },
];

export default function BillingClient({ currentPlan }: { currentPlan: string }) {
  const router = useRouter();
  const [plan, setPlan] = useState(currentPlan);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [expires, setExpires] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<Plan | null>(null);
  const [provider, setProvider] = useState("orange");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, setPending] = useState<PendingPayment | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/subscription");
      const data = await res.json();
      if (res.ok) {
        setPayments(data.payments);
        setPlan(data.plan);
        setExpires(data.planExpiresAt);
      }
    } catch { /* hors ligne */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    let alive = true;
    fetch("/api/subscription")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (alive && ok) {
          setPayments(data.payments);
          setPlan(data.plan);
          setExpires(data.planExpiresAt);
        }
      })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  // Retour du guichet CinetPay (?paid=REF)
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("paid");
    if (!ref) return;
    window.history.replaceState(null, "", "/app/abonnement");
    fetch(`/api/payments/status?ref=${encodeURIComponent(ref)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.status === "completed") {
          setMessage({ ok: true, text: d.message ?? `Paiement ${ref} confirmé ✅` });
          load();
          router.refresh();
        } else if (d.status) {
          setMessage({ ok: false, text: `Paiement ${ref} : ${d.status === "pending" ? "toujours en attente de confirmation opérateur." : d.status}.` });
        }
      })
      .catch(() => {});
  }, [load, router]);

  function choose(p: Plan) {
    setMessage(null);
    if (p.id === plan) return;
    if (p.id === "free") {
      downgrade();
      return;
    }
    setModal(p);
    setProvider(p.id === "school" ? "quote" : "orange");
    setPhone("");
  }

  async function downgrade() {
    setBusy(true);
    try {
      const res = await fetch("/api/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "free" }),
      });
      const data = await res.json();
      setMessage({ ok: res.ok, text: data.message ?? data.error });
      if (res.ok) { setPlan("free"); setExpires(null); router.refresh(); }
    } catch { setMessage({ ok: false, text: "Réseau indisponible." }); }
    setBusy(false);
  }

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    if (!modal) return;
    setBusy(true);
    setMessage(null);
    try {
      if (modal.id === "school") {
        const res = await fetch("/api/subscription", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan: "school", provider: "quote", phone }),
        });
        const data = await res.json();
        if (!res.ok) { setMessage({ ok: false, text: data.error ?? "Erreur." }); setBusy(false); return; }
        setMessage({ ok: true, text: data.message });
        setModal(null);
        await load();
        router.refresh();
      } else {
        const res = await fetch("/api/payments/initiate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "subscription", plan: modal.id, provider, phone }),
        });
        const data = await res.json();
        if (!res.ok) { setMessage({ ok: false, text: data.error ?? "Erreur." }); setBusy(false); return; }
        setPending({
          reference: data.reference,
          mode: data.mode,
          checkoutUrl: data.checkoutUrl,
          provider,
          amount: modal.price ?? 0,
          label: `Abonnement ${modal.name}`,
        });
        setModal(null);
      }
    } catch { setMessage({ ok: false, text: "Réseau indisponible." }); }
    setBusy(false);
  }

  const current = PLANS[plan as PlanId] ?? PLANS.free;

  return (
    <div className="anim">
      {/* Plan actuel */}
      <div className="card mb-6 flex flex-wrap items-center justify-between gap-4 border-brand/25 p-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-mut">Mon abonnement actuel</div>
          <div className="font-display mt-1 text-2xl font-extrabold" style={{ color: current.accent }}>
            {current.name} {current.price !== null && <span className="text-sm font-normal text-mut">· {fmtFCFA(current.price)}/mois</span>}
          </div>
          <div className="mt-1 text-xs text-mut">
            {plan === "free"
              ? "Sans engagement — passe au supérieur quand tu veux."
              : expires
                ? `Actif jusqu'au ${new Date(expires).toLocaleDateString("fr-FR")} · renouvellement mensuel`
                : "Actif"}
          </div>
        </div>
        <div className="text-right text-xs text-mut">
          <div>🔒 Paiement sécurisé via agrégateur</div>
          <div className="mt-1">🟠 Orange Money · 🟡 MTN MoMo · 🔵 Wave · 💳 Carte</div>
        </div>
      </div>

      {message && (
        <div className={cn("mb-5 rounded-xl border px-4 py-3 text-sm", message.ok ? "border-mint/40 bg-mint/10 text-mint" : "border-rosea/40 bg-rosea/10 text-rose-300")}>
          {message.ok ? "✅ " : "⚠️ "}{message.text}
        </div>
      )}

      {/* Offres */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {PLAN_ORDER.map((id) => {
          const p = PLANS[id];
          const isCurrent = p.id === plan;
          return (
            <div key={id} className={cn("card relative flex flex-col p-5", p.popular && "border-brand/50", isCurrent && "border-mint/50")}>
              {p.popular && !isCurrent && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-brand to-rosea px-2.5 py-0.5 text-[9px] font-extrabold uppercase text-night">Populaire</span>
              )}
              {isCurrent && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-mint px-2.5 py-0.5 text-[9px] font-extrabold uppercase text-night">Actuel</span>
              )}
              <h3 className="font-display font-extrabold" style={{ color: p.accent }}>{p.name}</h3>
              <div className="mt-2">
                {p.price === null ? (
                  <span className="font-display text-xl font-extrabold">Sur devis</span>
                ) : (
                  <>
                    <span className="font-display text-2xl font-extrabold">{p.price === 0 ? "0" : new Intl.NumberFormat("fr-FR").format(p.price)}</span>
                    <span className="text-[10px] text-mut"> FCFA/mois</span>
                  </>
                )}
              </div>
              <ul className="mt-3 flex-1 space-y-1.5 text-[11px] text-mut">
                {p.features.slice(0, 5).map((f) => <li key={f}>✓ {f}</li>)}
              </ul>
              <button
                onClick={() => choose(p)}
                disabled={isCurrent || busy}
                className={cn("mt-4 w-full !py-2.5 text-xs", isCurrent ? "btn-ghost" : p.popular ? "btn-primary" : "btn-ghost")}
              >
                {isCurrent ? "✓ Plan actuel" : p.id === "free" ? "Repasser Gratuit" : p.price === null ? "Demander un devis" : "Choisir →"}
              </button>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-mut">
        🧪 <strong className="text-snow">Mode sandbox :</strong> cette version simule l&apos;encaissement (référence + facture + activation réelle de l&apos;abonnement en base).
        Pour encaisser réellement, connecte un agrégateur Mobile Money (CinetPay, PayDunya, Flutterwave…) côté serveur — le parcours est déjà prêt.
      </p>

      {/* Support & contact */}
      <div className="card mt-4 flex flex-wrap items-center justify-between gap-4 border-mint/25 bg-mint/5 p-5">
        <div>
          <h3 className="font-display text-sm font-bold">🤝 Besoin d&apos;aide ou d&apos;un devis Établissement ?</h3>
          <p className="mt-1 text-xs text-mut">
            L&apos;équipe AFRILEO te répond directement au <strong className="text-snow">{SITE_CONTACT.phoneDisplay}</strong> — abonnements, écoles, agences, partenariats.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={SITE_CONTACT.telHref} className="btn-ghost !py-2.5 text-xs">📞 Appeler</a>
          <a href={SITE_CONTACT.whatsappHello} target="_blank" rel="noopener noreferrer" className="btn-primary !py-2.5 text-xs">💬 WhatsApp {SITE_CONTACT.phoneDisplay}</a>
        </div>
      </div>

      {/* Factures */}
      <h2 className="font-display mb-3 mt-8 text-lg font-bold">🧾 Mes factures & paiements</h2>
      {loading ? (
        <div className="card flex items-center justify-center gap-2 p-10 text-sm text-mut"><Spinner /> Chargement…</div>
      ) : payments.length ? (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-line/60 text-[11px] uppercase tracking-wider text-mut">
                <th className="px-4 py-3">Référence</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Moyen</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Montant</th>
                <th className="px-4 py-3">Statut</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-line/40 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs">{p.reference}</td>
                  <td className="px-4 py-3 text-xs text-mut">{timeAgoFr(p.createdAt)}</td>
                  <td className="px-4 py-3 text-xs">{PROVIDERS.find((x) => x.id === p.provider)?.name ?? (p.provider === "quote" ? "Devis" : p.provider)}</td>
                  <td className="px-4 py-3 text-xs">{p.plan === "credits" ? "Recharge crédits" : PLANS[p.plan as PlanId]?.name ?? p.plan}</td>
                  <td className="px-4 py-3 text-xs font-bold">{p.amount ? fmtFCFA(p.amount) : "—"}</td>
                  <td className="px-4 py-3">
                    <span className={cn("chip !py-0.5 text-[10px]", p.status === "completed" ? "!border-mint/40 !text-mint" : p.status === "pending" ? "!border-brand/40 !text-brand" : p.status === "quote" ? "!border-cyana/40 !text-cyana" : "!border-rosea/40 !text-rose-300")}>
                      {p.status === "completed" ? (p.mode === "live" ? "✓ Payé" : "✓ Payé (sandbox)") : p.status === "pending" ? "⏳ En attente" : p.status === "quote" ? "📨 Devis envoyé" : p.status === "cancelled" ? "✕ Annulé" : "⚠️ Échoué"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card p-8 text-center text-sm text-mut">Aucune facture — ton historique de paiement apparaîtra ici.</div>
      )}

      {/* Modal paiement */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-night/80 backdrop-blur-sm" onClick={() => !busy && setModal(null)} />
          <form onSubmit={pay} className="card anim relative w-full max-w-md border-brand/30 p-6">
            <h3 className="font-display text-lg font-extrabold">
              {modal.id === "school" ? "🏫 Demande de devis Établissement" : `Payer ${fmtFCFA(modal.price ?? 0)}`}
            </h3>
            <p className="mt-1 text-xs text-mut">
              Plan <strong style={{ color: modal.accent }}>{modal.name}</strong> · 30 jours · sans engagement
            </p>

            {modal.id !== "school" && (
              <>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {PROVIDERS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setProvider(p.id)}
                      className={cn("rounded-xl border px-3 py-3 text-left text-xs font-bold transition", provider === p.id ? "border-brand/60 bg-brand/10" : "border-line bg-white/[0.02] hover:bg-white/[0.05]")}
                    >
                      <span className="mr-1.5">{p.icon}</span>{p.name}
                    </button>
                  ))}
                </div>
                {provider !== "card" ? (
                  <div className="mt-4">
                    <label className="label">Numéro {PROVIDERS.find((p) => p.id === provider)?.name}</label>
                    <input className="input" placeholder="Ex. +221 77 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                    <p className="mt-1.5 text-[10px] text-mut">Tu recevrais une demande de confirmation sur ce numéro (simulée en sandbox).</p>
                  </div>
                ) : (
                  <p className="mt-4 rounded-xl border border-line bg-white/[0.03] px-3 py-2.5 text-[11px] text-mut">
                    💳 En production, le guichet sécurisé CinetPay affiche le paiement carte (3-D Secure). Sans clés agrégateur, la confirmation est simulée en sandbox.
                  </p>
                )}
              </>
            )}

            {modal.id === "school" && (
              <div className="mt-4">
                <label className="label">Téléphone / contact de l&apos;établissement</label>
                <input className="input" placeholder="Ex. +225 07 00 00 00 00" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <p className="mt-1.5 text-[10px] text-mut">
                  Notre équipe te recontacte sous 24 h avec une proposition adaptée (comptes illimités, formation, SLA). Ou écris-nous directement :{" "}
                  <a href={SITE_CONTACT.whatsappQuote} target="_blank" rel="noopener noreferrer" className="font-bold text-mint hover:underline">
                    WhatsApp {SITE_CONTACT.phoneDisplay}
                  </a>
                </p>
              </div>
            )}

            {message && !message.ok && <p className="mt-3 text-xs text-rose-300">{message.text}</p>}

            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setModal(null)} disabled={busy} className="btn-ghost flex-1 !py-2.5 text-xs">Annuler</button>
              <button type="submit" disabled={busy} className="btn-primary flex-1 !py-2.5 text-xs">
                {busy ? <Spinner className="border-night/30 border-t-night" /> : modal.id === "school" ? "Envoyer ma demande" : `🔒 Payer ${fmtFCFA(modal.price ?? 0)}`}
              </button>
            </div>
            <p className="mt-3 text-center text-[9px] text-mut/70">Guichet CinetPay si configuré (OM · MTN · Wave · carte) — sinon simulation sandbox, aucun débit réel.</p>
          </form>
        </div>
      )}

      {/* Confirmation Mobile Money */}
      {pending && (
        <PaymentConfirm
          payment={pending}
          onSuccess={(text) => { setPending(null); setMessage({ ok: true, text }); load(); router.refresh(); }}
          onClose={() => { setPending(null); load(); }}
        />
      )}
    </div>
  );
}