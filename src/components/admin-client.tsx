"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Spinner, PlanPill } from "@/components/ui";
import { cn, timeAgoFr } from "@/lib/utils";
import { PLANS, PLAN_ORDER, ROLES, fmtFCFA, type PlanId } from "@/lib/plans";

type AdminUser = {
  id: string; name: string; email: string; role: string; plan: string; level: string;
  xp: number; streak: number; createdAt: string; courses: number; generations: number; attempts: number; messages: number;
};
type AdminPayment = { id: string; amount: number; provider: string; plan: string; status: string; mode: string; reference: string; createdAt: string; userName: string };
type PaymentsConfig = { live: boolean; gateway: string; providers: string[]; envKeys: string[]; webhook: string };
type Deployment = { node: string; siteUrl: string | null; env: { key: string; set: boolean; required: boolean; desc: string }[] };
type Totals = { users: number; generations: number; attempts: number; posts: number; mrr: number; marketplace: { listings: number; sales: number; gmv: number } };

export default function AdminClient() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [totals, setTotals] = useState<Totals | null>(null);
  const [config, setConfig] = useState<PaymentsConfig | null>(null);
  const [deployment, setDeployment] = useState<Deployment | null>(null);
  const [webhookCopied, setWebhookCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const origin = useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");

  useEffect(() => {
    let alive = true;
    fetch("/api/admin")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!alive) return;
        if (ok) {
          setUsers(data.users);
          setPayments(data.payments);
          setTotals(data.totals);
          setConfig(data.paymentsConfig);
          setDeployment(data.deployment);
        } else setError(data.error);
      })
      .catch(() => { if (alive) setError("Réseau indisponible."); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  async function patch(userId: string, changes: { plan?: string; role?: string }) {
    setSavingId(userId);
    setError(null);
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...changes }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "Erreur.");
      else {
        setUsers((us) => us.map((u) => (u.id === userId ? { ...u, ...changes } : u)));
        if (changes.plan && totals) {
          const before = users.find((u) => u.id === userId)?.plan ?? "free";
          const delta = (PLANS[changes.plan as PlanId]?.price ?? 0) - (PLANS[before as PlanId]?.price ?? 0);
          setTotals({ ...totals, mrr: totals.mrr + delta });
        }
      }
    } catch { setError("Réseau indisponible."); }
    setSavingId(null);
  }

  if (loading) return <div className="card flex items-center justify-center gap-2 p-14 text-sm text-mut"><Spinner /> Chargement du tableau de bord…</div>;

  const filtered = users.filter((u) => (u.name + u.email).toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="anim space-y-6">
      {totals && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {[
            { label: "Utilisateurs", value: totals.users, icon: "👥" },
            { label: "MRR estimé", value: fmtFCFA(totals.mrr), icon: "💰" },
            { label: "GMV Marketplace", value: fmtFCFA(totals.marketplace.gmv), icon: "🛒" },
            { label: "Annonces actives", value: totals.marketplace.listings, icon: "🏷" },
            { label: "Créations Studio", value: totals.generations, icon: "🎨" },
            { label: "Examens passés", value: totals.attempts, icon: "📝" },
          ].map((k) => (
            <div key={k.label} className="card p-4">
              <div className="text-lg">{k.icon}</div>
              <div className="font-display mt-1 text-xl font-extrabold">{k.value}</div>
              <div className="text-[11px] text-mut">{k.label}</div>
            </div>
          ))}
        </div>
      )}

      {error && <div className="rounded-xl border border-rosea/40 bg-rosea/10 px-4 py-3 text-sm text-rose-300">{error}</div>}

      {config && (
        <div className={cn("card flex flex-wrap items-center justify-between gap-4 p-5", config.live ? "border-mint/30 bg-mint/5" : "border-cyana/30 bg-cyana/5")}>
          <div>
            <h2 className="font-display text-sm font-bold">
              💳 Passerelle {config.gateway} —{" "}
              <span className={config.live ? "text-mint" : "text-cyana"}>{config.live ? "LIVE (encaissement réel)" : "SANDBOX (simulation)"}</span>
            </h2>
            <p className="mt-1 text-xs text-mut">
              {config.providers.join(" · ")} · Webhook : <code className="text-snow">{config.webhook}</code>
            </p>
            {!config.live && (
              <p className="mt-1 text-[11px] text-mut">
                Pour encaisser réellement : définis <code className="text-cyana">{config.envKeys.join(" et ")}</code> dans les variables d&apos;environnement serveur, puis redémarre. Le flux (initiation → guichet → webhook → activation) est déjà en place.
              </p>
            )}
          </div>
          <span className={cn("chip !py-1 text-[11px]", config.live ? "!border-mint/50 !text-mint" : "!border-cyana/50 !text-cyana")}>
            {config.live ? "🟢 Prêt à encaisser" : "🔵 Mode démo actif"}
          </span>
        </div>
      )}

      {deployment && (
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 p-4">
            <h2 className="font-display text-sm font-bold">🚀 Mise en ligne — checklist production</h2>
            <span className="chip !py-0.5 text-[10px]">Node {deployment.node}</span>
          </div>
          <div className="grid gap-4 p-4 lg:grid-cols-2">
            <div className="space-y-2">
              {deployment.env.map((e) => (
                <div key={e.key} className="flex items-center gap-3 rounded-xl border border-line bg-white/[0.02] px-3 py-2.5">
                  <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold", e.set ? "bg-mint/20 text-mint" : e.required ? "bg-rosea/20 text-rose-300" : "bg-white/[0.06] text-mut")}>
                    {e.set ? "✓" : e.required ? "!" : "○"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <code className="text-xs font-bold text-snow">{e.key}</code>
                    <div className="text-[10px] text-mut">{e.desc}</div>
                  </div>
                  <span className={cn("chip !py-0.5 text-[9px]", e.set ? "!border-mint/40 !text-mint" : e.required ? "!border-rosea/40 !text-rose-300" : "")}>
                    {e.set ? "configuré" : e.required ? "requis" : "optionnel"}
                  </span>
                </div>
              ))}
              <div className="rounded-xl border border-line bg-white/[0.02] px-3 py-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-mut">URL webhook à déclarer chez CinetPay</div>
                <div className="mt-1 flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate text-[11px] text-cyana">{deployment.siteUrl ?? origin}/api/payments/webhook</code>
                  <button
                    onClick={async () => { try { await navigator.clipboard.writeText(window.location.origin + "/api/payments/webhook"); setWebhookCopied(true); setTimeout(() => setWebhookCopied(false), 1500); } catch { } }}
                    className="btn-ghost !px-2.5 !py-1 text-[10px]"
                  >
                    {webhookCopied ? "✓" : "📋"}
                  </button>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-brand/25 bg-brand/5 p-4 text-xs leading-relaxed text-mut">
              <div className="font-display text-sm font-bold text-snow">Déployer en 4 étapes (Vercel + Neon)</div>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4">
                <li>Pousse ce dépôt sur <strong className="text-snow">GitHub</strong>, puis « Import Project » sur <strong className="text-snow">vercel.com</strong> (framework Next.js détecté).</li>
                <li>Crée une base <strong className="text-snow">PostgreSQL Neon</strong> (gratuit) et copie son URL dans <code className="text-brand">DATABASE_URL</code>.</li>
                <li>Ajoute les variables ci-contre dans Vercel → Settings → Environment Variables, puis redéploie.</li>
                <li>Initialise la base : <code className="text-brand">npx drizzle-kit push</code> puis <code className="text-brand">node scripts/seed.mjs && node scripts/seed-v2.mjs</code> (une seule fois).</li>
              </ol>
              <p className="mt-2">
                Ensuite : déclare le webhook CinetPay, vérifie <code className="text-snow">/api/health</code>, change les mots de passe des comptes démo.
                Guide complet dans <strong className="text-snow">DEPLOY.md</strong> à la racine du projet.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 p-4">
          <h2 className="font-display text-sm font-bold">👥 Utilisateurs ({filtered.length})</h2>
          <input className="input max-w-xs !py-2 text-xs" placeholder="🔍 Rechercher nom ou e-mail…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-line/60 text-[10px] uppercase tracking-wider text-mut">
                <th className="px-4 py-3">Utilisateur</th>
                <th className="px-4 py-3">Rôle</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">XP</th>
                <th className="px-4 py-3">Cours</th>
                <th className="px-4 py-3">Créas</th>
                <th className="px-4 py-3">Examens</th>
                <th className="px-4 py-3">Msgs</th>
                <th className="px-4 py-3">Inscrit</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-line/40 last:border-0 hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="text-xs font-semibold">{u.name} {savingId === u.id && <Spinner className="ml-1 h-3 w-3" />}</div>
                    <div className="text-[10px] text-mut">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <select className="rounded-lg border border-line bg-deep px-2 py-1 text-[11px]" value={u.role} onChange={(e) => patch(u.id, { role: e.target.value })}>
                      {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <select className="rounded-lg border border-line bg-deep px-2 py-1 text-[11px]" value={u.plan} onChange={(e) => patch(u.id, { plan: e.target.value })}>
                        {PLAN_ORDER.map((p) => <option key={p} value={p}>{PLANS[p].name}</option>)}
                      </select>
                      <PlanPill plan={u.plan} className="hidden xl:inline-flex" />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-brand">{u.xp}</td>
                  <td className="px-4 py-3 text-xs">{u.courses}</td>
                  <td className="px-4 py-3 text-xs">{u.generations}</td>
                  <td className="px-4 py-3 text-xs">{u.attempts}</td>
                  <td className="px-4 py-3 text-xs">{u.messages}</td>
                  <td className="px-4 py-3 text-[10px] text-mut">{timeAgoFr(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card overflow-hidden">
        <h2 className="font-display border-b border-line/60 p-4 text-sm font-bold">💰 Derniers paiements (sandbox)</h2>
        {payments.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead>
                <tr className="border-b border-line/60 text-[10px] uppercase tracking-wider text-mut">
                  <th className="px-4 py-3">Référence</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Moyen</th>
                  <th className="px-4 py-3">Montant</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3">Quand</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b border-line/40 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs">{p.reference}</td>
                    <td className="px-4 py-3 text-xs">{p.userName}</td>
                    <td className="px-4 py-3 text-xs">{p.plan === "credits" ? "Recharge crédits" : PLANS[p.plan as PlanId]?.name ?? p.plan}</td>
                    <td className="px-4 py-3 text-xs">{p.provider}</td>
                    <td className="px-4 py-3 text-xs font-bold">{p.amount ? fmtFCFA(p.amount) : "Devis"}</td>
                    <td className="px-4 py-3">
                      <span className={cn("chip !py-0.5 text-[10px]", p.status === "completed" ? "!border-mint/40 !text-mint" : p.status === "pending" ? "!border-brand/40 !text-brand" : p.status === "quote" ? "!border-cyana/40 !text-cyana" : "!border-rosea/40 !text-rose-300")}>
                        {p.status === "completed" ? (p.mode === "live" ? "✓ Payé" : "✓ Sandbox") : p.status === "pending" ? "⏳ Attente" : p.status === "quote" ? "📨 Devis" : p.status === "cancelled" ? "✕ Annulé" : "⚠️ Échoué"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[10px] text-mut">{timeAgoFr(p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-6 text-sm text-mut">Aucun paiement enregistré.</p>
        )}
      </div>
    </div>
  );
}