"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Spinner } from "@/components/ui";
import { cn, timeAgoFr, download, svgToPng, slugify } from "@/lib/utils";
import { fmtFCFA } from "@/lib/plans";
import { SITE_CONTACT } from "@/lib/site";
import PaymentConfirm, { type PendingPayment } from "@/components/payment-confirm";

type Listing = {
  id: string; title: string; description: string; category: string; price: number; salesCount: number;
  createdAt: string; sellerId: string; sellerName: string; output: string | null; teaser: string | null;
  meta: Record<string, string> | null; owned: boolean; isMine: boolean;
};
type MyListing = { id: string; title: string; category: string; price: number; salesCount: number; status: string; createdAt: string; revenue: number; output: string; meta: Record<string, string> };
type Purchase = { id: string; amount: number; reference: string; createdAt: string; listingId: string; title: string; category: string; output: string; meta: Record<string, string> | null; sellerName: string };

const CATS: Record<string, { icon: string; label: string; color: string }> = {
  poster: { icon: "🎨", label: "Affiche", color: "#f59e0b" },
  logo: { icon: "✒️", label: "Logo", color: "#a78bfa" },
  ad: { icon: "📣", label: "Publicité", color: "#fbbf24" },
  social: { icon: "📱", label: "Social", color: "#38bdf8" },
  website: { icon: "🌐", label: "Site web", color: "#34d399" },
  video: { icon: "🎬", label: "Script vidéo", color: "#fb7185" },
  voice: { icon: "🎙️", label: "Voix off", color: "#22d3ee" },
  music: { icon: "🎵", label: "Jingle", color: "#f472b6" },
  agent: { icon: "🤖", label: "Mission", color: "#94a3b8" },
};
const PROVIDERS = [
  { id: "orange", name: "Orange Money", icon: "🟠" },
  { id: "mtn", name: "MTN MoMo", icon: "🟡" },
  { id: "wave", name: "Wave", icon: "🔵" },
  { id: "card", name: "Carte", icon: "💳" },
];

function deliverables(title: string, category: string, output: string) {
  const name = slugify(title);
  if (category === "poster" || category === "logo") {
    return (
      <>
        <button onClick={() => svgToPng(output, name + ".png")} className="btn-primary !py-1.5 text-[11px]">⬇ PNG</button>
        <button onClick={() => download(name + ".svg", output, "image/svg+xml")} className="btn-ghost !py-1.5 text-[11px]">⬇ SVG</button>
      </>
    );
  }
  if (category === "website" || category === "slides") {
    return (
      <button onClick={() => download(name + ".html", output, "text/html")} className="btn-primary !py-1.5 text-[11px]">
        ⬇ {category === "slides" ? "Diaporama .html" : "Site .html"}
      </button>
    );
  }
  return <button onClick={() => download(name + ".md", output, "text/markdown")} className="btn-primary !py-1.5 text-[11px]">⬇ Fichier .md</button>;
}

export default function MarketplaceClient() {
  const [credits, setCredits] = useState(0);
  const [listings, setListings] = useState<Listing[]>([]);
  const [mine, setMine] = useState<MyListing[]>([]);
  const [bought, setBought] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"explore" | "ventes" | "achats">("explore");
  const [filter, setFilter] = useState("all");
  const [buyTarget, setBuyTarget] = useState<Listing | null>(null);
  const [topupOpen, setTopupOpen] = useState(false);
  const [amount, setAmount] = useState(2500);
  const [provider, setProvider] = useState("orange");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, setPending] = useState<PendingPayment | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/marketplace");
      const data = await res.json();
      if (res.ok) {
        setCredits(data.credits);
        setListings(data.listings);
        setMine(data.myListings);
        setBought(data.myPurchases);
      }
    } catch { /* hors ligne */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    let alive = true;
    fetch("/api/marketplace")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (alive && ok) {
          setCredits(data.credits);
          setListings(data.listings);
          setMine(data.myListings);
          setBought(data.myPurchases);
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
    window.history.replaceState(null, "", "/app/marketplace");
    fetch(`/api/payments/status?ref=${encodeURIComponent(ref)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.status === "completed") {
          setMessage({ ok: true, text: d.message ?? `Recharge ${ref} confirmée ✅` });
          load();
        } else if (d.status) {
          setMessage({ ok: false, text: `Paiement ${ref} : ${d.status === "pending" ? "en attente de confirmation opérateur." : d.status}.` });
        }
      })
      .catch(() => {});
  }, [load]);

  async function confirmBuy() {
    if (!buyTarget) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/marketplace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "buy", listingId: buyTarget.id }),
      });
      const data = await res.json();
      setMessage({ ok: res.ok, text: data.message ?? data.error });
      if (res.ok) {
        setBuyTarget(null);
        setTab("achats");
        await load();
      }
    } catch { setMessage({ ok: false, text: "Réseau indisponible." }); }
    setBusy(false);
  }

  async function confirmTopup(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "topup", amount, provider, phone }),
      });
      const data = await res.json();
      if (!res.ok) { setMessage({ ok: false, text: data.error ?? "Erreur." }); setBusy(false); return; }
      setPending({
        reference: data.reference,
        mode: data.mode,
        checkoutUrl: data.checkoutUrl,
        provider,
        amount,
        label: "Recharge crédits Marketplace",
      });
      setTopupOpen(false);
    } catch { setMessage({ ok: false, text: "Réseau indisponible." }); }
    setBusy(false);
  }

  async function unlist(id: string) {
    if (!window.confirm("Retirer cette annonce du Marketplace ? Les acheteurs conservent leurs fichiers.")) return;
    await fetch("/api/marketplace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "unlist", listingId: id }),
    });
    load();
  }

  if (loading) return <div className="card flex items-center justify-center gap-2 p-14 text-sm text-mut"><Spinner /> Ouverture du marché…</div>;

  const filtered = filter === "all" ? listings : listings.filter((l) => l.category === filter);

  return (
    <div className="anim">
      {/* Portefeuille */}
      <div className="card mb-5 flex flex-wrap items-center justify-between gap-4 border-mint/25 p-5">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-mut">💼 Mon portefeuille Marketplace</div>
          <div className="font-display mt-1 text-3xl font-extrabold text-mint">{fmtFCFA(credits)}</div>
          <div className="mt-0.5 text-[11px] text-mut">
            Crédits sandbox · 2 000 FCFA offerts à l&apos;inscription · aucune monnaie réelle · Support vendeurs :{" "}
            <a href={SITE_CONTACT.whatsappHello} target="_blank" rel="noopener noreferrer" className="font-semibold text-mint hover:underline">
              WhatsApp {SITE_CONTACT.phoneDisplay}
            </a>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/app/studio" className="btn-ghost !py-2.5 text-xs">🎨 Créer pour vendre</Link>
          <button onClick={() => { setTopupOpen(true); setMessage(null); }} className="btn-primary !py-2.5 text-xs">＋ Recharger</button>
        </div>
      </div>

      {message && (
        <div className={cn("mb-4 rounded-xl border px-4 py-3 text-sm", message.ok ? "border-mint/40 bg-mint/10 text-mint" : "border-rosea/40 bg-rosea/10 text-rose-300")}>
          {message.ok ? "✅ " : "⚠️ "}{message.text}
        </div>
      )}

      {/* Onglets */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {([["explore", "🛍 Explorer"], ["ventes", `📈 Mes ventes (${mine.filter((m) => m.status === "active").length})`], ["achats", `📦 Mes achats (${bought.length})`]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className={cn("rounded-xl px-4 py-2 text-sm font-semibold transition", tab === id ? "bg-brand/15 text-brand shadow-[inset_0_0_0_1px_rgba(245,158,11,0.4)]" : "border border-line text-mut hover:bg-white/[0.04]")}>
            {label}
          </button>
        ))}
        {tab === "explore" && (
          <select className="input ml-auto w-auto !py-2 text-xs" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">Toutes catégories</option>
            {Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
          </select>
        )}
      </div>

      {/* EXPLORER */}
      {tab === "explore" && (
        filtered.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((l) => {
              const cat = CATS[l.category] ?? CATS.agent;
              const visual = (l.category === "poster" || l.category === "logo") && l.output;
              return (
                <div key={l.id} className="card card-hover flex flex-col overflow-hidden">
                  {visual ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(l.output!)} alt={l.title} className="h-40 w-full object-cover" />
                  ) : (
                    <div className="flex h-40 flex-col items-center justify-center gap-2 bg-gradient-to-br from-panel2 to-deep px-4 text-center">
                      <span className="text-4xl">{cat.icon}</span>
                      {l.teaser && <p className="line-clamp-2 text-[10px] text-mut">{l.teaser.replace(/[#>*`]/g, "")}…</p>}
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center gap-2">
                      <span className="chip !py-0.5 text-[10px]" style={{ color: cat.color, borderColor: cat.color + "55" }}>{cat.icon} {cat.label}</span>
                      <span className="text-[10px] text-mut">🔥 {l.salesCount} vente{l.salesCount > 1 ? "s" : ""}</span>
                    </div>
                    <h3 className="font-display mt-2 flex-1 text-sm font-bold leading-snug">{l.title}</h3>
                    {l.description && <p className="mt-1 line-clamp-2 text-[11px] text-mut">{l.description}</p>}
                    <p className="mt-1 text-[11px] text-mut">par {l.sellerName} · {timeAgoFr(l.createdAt)}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-line/60 pt-3">
                      <span className="font-display text-sm font-extrabold text-mint">{l.price === 0 ? "Gratuit" : fmtFCFA(l.price)}</span>
                      {l.isMine ? (
                        <span className="chip !py-1 text-[10px] !text-brand">Ta création</span>
                      ) : l.owned ? (
                        <span className="chip !py-1 text-[10px] !border-mint/40 !text-mint">✓ Acquis</span>
                      ) : (
                        <button onClick={() => { setBuyTarget(l); setMessage(null); }} className="btn-primary !py-1.5 text-[11px]">Acheter</button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="card p-10 text-center">
            <div className="text-4xl">🛍</div>
            <p className="mt-3 text-sm text-mut">Aucune annonce dans cette catégorie pour l&apos;instant.</p>
            <Link href="/app/studio" className="btn-primary mt-4">Sois le premier vendeur : crée au Studio →</Link>
          </div>
        )
      )}

      {/* MES VENTES */}
      {tab === "ventes" && (
        mine.length ? (
          <div className="space-y-3">
            <div className="card flex items-center justify-between border-mint/25 p-4">
              <span className="text-sm text-mut">Revenus totaux (sandbox)</span>
              <span className="font-display text-xl font-extrabold text-mint">{fmtFCFA(mine.reduce((s, m) => s + m.revenue, 0))}</span>
            </div>
            {mine.map((m) => {
              const cat = CATS[m.category] ?? CATS.agent;
              return (
                <div key={m.id} className="card flex flex-wrap items-center gap-3 p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl text-lg" style={{ backgroundColor: cat.color + "1c" }}>{cat.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{m.title}</div>
                    <div className="text-[11px] text-mut">{fmtFCFA(m.price)} · {m.salesCount} vente(s) · revenus {fmtFCFA(m.revenue)} · {timeAgoFr(m.createdAt)}</div>
                  </div>
                  {m.status === "active" ? (
                    <>
                      <span className="chip !py-0.5 text-[10px] !border-mint/40 !text-mint">En vente</span>
                      <button onClick={() => unlist(m.id)} className="btn-ghost !py-1.5 text-[11px]">Retirer</button>
                    </>
                  ) : (
                    <span className="chip !py-0.5 text-[10px]">Retirée</span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="card p-10 text-center">
            <div className="text-4xl">📈</div>
            <h3 className="font-display mt-3 font-bold">Deviens vendeur sur le Marketplace</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-mut">Génère une affiche, un logo, un site ou un jingle dans le Studio, puis clique sur « 🛒 Vendre ». Tu fixes ton prix en FCFA, tu touches des crédits à chaque vente.</p>
            <Link href="/app/studio" className="btn-primary mt-4">Ouvrir le Studio →</Link>
          </div>
        )
      )}

      {/* MES ACHATS */}
      {tab === "achats" && (
        bought.length ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {bought.map((p) => {
              const cat = CATS[p.category] ?? CATS.agent;
              const visual = (p.category === "poster" || p.category === "logo");
              return (
                <div key={p.id} className="card overflow-hidden">
                  {visual ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(p.output)} alt={p.title} className="h-36 w-full object-cover" />
                  ) : (
                    <div className="flex h-24 items-center justify-center bg-gradient-to-br from-panel2 to-deep text-3xl">{cat.icon}</div>
                  )}
                  <div className="p-4">
                    <h3 className="font-display text-sm font-bold">{p.title}</h3>
                    <p className="mt-0.5 text-[11px] text-mut">par {p.sellerName} · {p.amount ? fmtFCFA(p.amount) : "Gratuit"} · réf. {p.reference}</p>
                    <div className="mt-3 flex flex-wrap gap-2">{deliverables(p.title, p.category, p.output)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="card p-10 text-center">
            <div className="text-4xl">📦</div>
            <p className="mt-3 text-sm text-mut">Aucun achat. Explore le marché : des modèles pro à partir de 0 FCFA.</p>
            <button onClick={() => setTab("explore")} className="btn-primary mt-4">Explorer les créations →</button>
          </div>
        )
      )}

      {/* MODAL ACHAT */}
      {buyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-night/80 backdrop-blur-sm" onClick={() => !busy && setBuyTarget(null)} />
          <div className="card anim relative w-full max-w-sm border-brand/30 p-6">
            <h3 className="font-display text-lg font-extrabold">Confirmer l&apos;achat</h3>
            <p className="mt-2 text-sm text-snow/90">{buyTarget.title}</p>
            <div className="mt-4 space-y-1.5 rounded-xl bg-white/[0.03] p-3 text-xs text-mut">
              <div className="flex justify-between"><span>Prix</span><span className="font-bold text-snow">{buyTarget.price === 0 ? "Gratuit" : fmtFCFA(buyTarget.price)}</span></div>
              <div className="flex justify-between"><span>Solde actuel</span><span>{fmtFCFA(credits)}</span></div>
              <div className="flex justify-between border-t border-line/60 pt-1.5"><span>Solde après achat</span><span className={cn("font-bold", credits - buyTarget.price < 0 ? "text-rose-300" : "text-mint")}>{fmtFCFA(credits - buyTarget.price)}</span></div>
            </div>
            {credits < buyTarget.price && (
              <p className="mt-3 text-xs text-rose-300">Crédits insuffisants — recharge ton portefeuille.</p>
            )}
            <div className="mt-5 flex gap-2">
              <button onClick={() => setBuyTarget(null)} disabled={busy} className="btn-ghost flex-1 !py-2.5 text-xs">Annuler</button>
              {credits < buyTarget.price ? (
                <button onClick={() => { setBuyTarget(null); setTopupOpen(true); }} className="btn-primary flex-1 !py-2.5 text-xs">＋ Recharger</button>
              ) : (
                <button onClick={confirmBuy} disabled={busy} className="btn-primary flex-1 !py-2.5 text-xs">
                  {busy ? <Spinner className="border-night/30 border-t-night" /> : "🔒 Acheter"}
                </button>
              )}
            </div>
            <p className="mt-3 text-center text-[9px] text-mut/70">Transaction sandbox — aucun débit réel. Licence d&apos;usage commerciale incluse (démo).</p>
          </div>
        </div>
      )}

      {/* MODAL RECHARGE */}
      {topupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-night/80 backdrop-blur-sm" onClick={() => !busy && setTopupOpen(false)} />
          <form onSubmit={confirmTopup} className="card anim relative w-full max-w-md border-mint/30 p-6">
            <h3 className="font-display text-lg font-extrabold">＋ Recharger mon portefeuille</h3>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {[1000, 2500, 5000, 10000].map((a) => (
                <button key={a} type="button" onClick={() => setAmount(a)} className={cn("rounded-xl border px-2 py-2.5 text-xs font-bold transition", amount === a ? "border-mint/60 bg-mint/10 text-mint" : "border-line text-mut hover:bg-white/[0.04]")}>
                  {new Intl.NumberFormat("fr-FR").format(a)} F
                </button>
              ))}
            </div>
            <div className="mt-3">
              <label className="label">Montant (500 – 100 000 FCFA)</label>
              <input type="number" min={500} max={100000} step={100} className="input" value={amount} onChange={(e) => setAmount(parseInt(e.target.value, 10) || 0)} required />
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {PROVIDERS.map((p) => (
                <button key={p.id} type="button" onClick={() => setProvider(p.id)} className={cn("rounded-xl border px-2 py-2.5 text-[11px] font-bold transition", provider === p.id ? "border-brand/60 bg-brand/10" : "border-line text-mut hover:bg-white/[0.04]")}>
                  {p.icon} {p.name}
                </button>
              ))}
            </div>
            {provider !== "card" && (
              <div className="mt-3">
                <label className="label">Numéro Mobile Money</label>
                <input className="input" placeholder="Ex. +221 77 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
            )}
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setTopupOpen(false)} disabled={busy} className="btn-ghost flex-1 !py-2.5 text-xs">Annuler</button>
              <button type="submit" disabled={busy} className="btn-primary flex-1 !py-2.5 text-xs">
                {busy ? <Spinner className="border-night/30 border-t-night" /> : `Recharger ${fmtFCFA(amount)}`}
              </button>
            </div>
            <p className="mt-3 text-center text-[9px] text-mut/70">Guichet CinetPay si configuré (OM · MTN · Wave · carte) — sinon simulation sandbox. Facture dans Abonnement.</p>
          </form>
        </div>
      )}

      {/* Confirmation Mobile Money */}
      {pending && (
        <PaymentConfirm
          payment={pending}
          onSuccess={(text) => { setPending(null); setMessage({ ok: true, text }); load(); }}
          onClose={() => { setPending(null); load(); }}
        />
      )}
    </div>
  );
}