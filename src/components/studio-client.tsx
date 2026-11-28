"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Markdown, Spinner } from "@/components/ui";
import { cn, timeAgoFr, download, svgToPng, slugify } from "@/lib/utils";
import { getPlan } from "@/lib/plans";
import type { StudioTool } from "@/lib/studio";
import { PromoVideoPlayer, JingleBeatPlayer } from "@/components/studio-media-players";

type Generation = { id: string; tool: string; title: string; output: string; meta: Record<string, string>; createdAt: string };



export default function StudioClient({ plan }: { plan: string }) {
  const [tools, setTools] = useState<StudioTool[]>([]);
  const [gens, setGens] = useState<Generation[]>([]);
  const [usage, setUsage] = useState<{ studioToday: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState<StudioTool | null>(null);
  const [params, setParams] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quota, setQuota] = useState(false);
  const [viewing, setViewing] = useState<Generation | null>(null);
  const [copied, setCopied] = useState(false);
  const [sellTarget, setSellTarget] = useState<Generation | null>(null);
  const [sellTitle, setSellTitle] = useState("");
  const [sellDesc, setSellDesc] = useState("");
  const [sellPrice, setSellPrice] = useState(1500);
  const [sellBusy, setSellBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const limits = getPlan(plan).limits;

  useEffect(() => {
    let alive = true;
    fetch("/api/studio")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (alive && ok) {
          setTools(data.tools);
          setGens(data.generations);
          setUsage(data.usage);
        }
      })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  function pick(tool: StudioTool) {
    setSel(tool);
    setViewing(null);
    setError(null);
    const p: Record<string, string> = {};
    for (const f of tool.fields) p[f.key] = f.options?.[0]?.value ?? "";
    setParams(p);
  }

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    if (!sel) return;
    setBusy(true);
    setError(null);
    setQuota(false);
    try {
      const res = await fetch("/api/studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool: sel.id, params }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erreur.");
        setQuota(Boolean(data.quota));
        setBusy(false);
        return;
      }
      setGens((g) => [data.generation, ...g]);
      setViewing(data.generation);
      setUsage((u) => (u ? { ...u, studioToday: u.studioToday + 1 } : u));
    } catch {
      setError("Réseau indisponible.");
    }
    setBusy(false);
  }

  async function remove(id: string) {
    if (!window.confirm("Supprimer cette création ?")) return;
    await fetch(`/api/studio/${id}`, { method: "DELETE" });
    setGens((g) => g.filter((x) => x.id !== id));
    if (viewing?.id === id) setViewing(null);
  }

  function openSell(g: Generation) {
    setSellTarget(g);
    setSellTitle(g.title);
    setSellDesc("");
    setSellPrice(1500);
    setNotice(null);
  }

  async function publishSell(e: React.FormEvent) {
    e.preventDefault();
    if (!sellTarget) return;
    setSellBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/marketplace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "publish", generationId: sellTarget.id, title: sellTitle, description: sellDesc, price: sellPrice }),
      });
      const data = await res.json();
      setNotice({ ok: res.ok, text: data.message ?? data.error });
      if (res.ok) setSellTarget(null);
    } catch { setNotice({ ok: false, text: "Réseau indisponible." }); }
    setSellBusy(false);
  }

  function speakScript(g: Generation) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(g.meta.script ?? g.output.slice(0, 500));
    u.lang = g.meta.lang ?? "fr-FR";
    u.rate = g.meta.tone === "posé" ? 0.88 : g.meta.tone === "dynamique" ? 1.12 : 1;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").startsWith(u.lang.split("-")[0]));
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  }

  const kindOf = (toolId: string): string =>
    toolId === "certificate" ? "svg" : tools.find((t) => t.id === toolId)?.outputKind ?? "markdown";

  function exports(g: Generation) {
    const kind = kindOf(g.tool);
    const name = slugify(g.title);
    return (
      <div className="flex flex-wrap gap-2">
        {kind === "svg" && (
          <>
            <button onClick={() => svgToPng(g.output, name + ".png")} className="btn-primary !py-2 text-xs">⬇ Télécharger PNG</button>
            <button onClick={() => download(name + ".svg", g.output, "image/svg+xml")} className="btn-ghost !py-2 text-xs">⬇ SVG vectoriel</button>
          </>
        )}
        {kind === "html" && (
          <button onClick={() => download(name + ".html", g.output, "text/html")} className="btn-primary !py-2 text-xs">
            ⬇ Télécharger {g.tool === "slides" ? "la présentation (.html)" : "le site (.html)"}
          </button>
        )}
        {(kind === "markdown" || kind === "voice") && (
          <button onClick={() => download(name + ".md", g.output, "text/markdown")} className="btn-primary !py-2 text-xs">⬇ Télécharger (.md)</button>
        )}
        {kind === "voice" && (
          <button onClick={() => speakScript(g)} className="btn-soft !py-2 text-xs">🔊 Écouter la voix off</button>
        )}
        <button
          onClick={async () => {
            try { await navigator.clipboard.writeText(kind === "voice" ? g.meta.script ?? g.output : g.output); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* refusé */ }
          }}
          className="btn-ghost !py-2 text-xs"
        >
          {copied ? "✓ Copié !" : "📋 Copier"}
        </button>
        {g.tool !== "certificate" && (
          <button onClick={() => openSell(g)} className="btn-soft !py-2 text-xs">🛒 Vendre sur le Marketplace</button>
        )}
      </div>
    );
  }

  function preview(g: Generation) {
    const kind = kindOf(g.tool);
    if (kind === "svg") {
      return (
        <div className="flex justify-center rounded-xl bg-[#0a0e18] p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(g.output)}
            alt={g.title}
            className="max-h-[440px] w-auto rounded-lg shadow-2xl"
          />
        </div>
      );
    }
    if (kind === "html") {
      return (
        <iframe
          title={g.title}
          srcDoc={g.output}
          sandbox={g.tool === "slides" ? "allow-scripts" : ""}
          className="h-[440px] w-full rounded-xl border border-line bg-night"
        />
      );
    }
    return (
      <div>
        {g.tool === "video" && <PromoVideoPlayer key={g.id} title={g.title} meta={g.meta ?? {}} />}
        {g.tool === "music" && <JingleBeatPlayer key={g.id} meta={g.meta ?? {}} />}
        <div className="max-h-[380px] overflow-y-auto rounded-xl bg-white/[0.02] p-4">
          <Markdown content={g.output} />
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="card flex items-center justify-center gap-2 p-14 text-sm text-mut"><Spinner /> Ouverture du studio…</div>;
  }

  return (
    <div className="anim">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className="chip">{usage?.studioToday ?? 0}/{limits.studioPerDay} créations aujourd&apos;hui · plan {getPlan(plan).name}</span>
        <span className="chip !border-mint/30 !text-mint">✓ Affiches & sites réellement téléchargeables</span>
      </div>

      {/* Outils */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {tools.map((t) => (
          <button
            key={t.id}
            onClick={() => pick(t)}
            className={cn(
              "card card-hover p-4 text-left transition",
              sel?.id === t.id && "!border-brand/60 shadow-[0_0_30px_-10px_rgba(245,158,11,0.5)]"
            )}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl text-lg" style={{ backgroundColor: t.color + "1e", border: `1px solid ${t.color}40` }}>{t.icon}</span>
            <div className="font-display mt-2.5 text-xs font-bold leading-tight">{t.name}</div>
            <div className="mt-1 hidden text-[10px] leading-snug text-mut md:block">{t.desc}</div>
          </button>
        ))}
      </div>

      {/* Formulaire + résultat */}
      {sel && (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <form onSubmit={generate} className="card h-fit border-brand/25 p-5">
            <h2 className="font-display flex items-center gap-2 text-lg font-bold">{sel.icon} {sel.name}</h2>
            <p className="mt-1 text-xs text-mut">{sel.desc}</p>
            <div className="mt-4 space-y-3.5">
              {sel.fields.map((f) => (
                <div key={f.key}>
                  <label className="label">{f.label}{f.required ? " *" : ""}</label>
                  {f.type === "textarea" ? (
                    <textarea className="input min-h-20 resize-y" value={params[f.key] ?? ""} placeholder={f.placeholder} required={f.required} onChange={(e) => setParams((p) => ({ ...p, [f.key]: e.target.value }))} />
                  ) : f.type === "select" ? (
                    <select className="input" value={params[f.key] ?? ""} onChange={(e) => setParams((p) => ({ ...p, [f.key]: e.target.value }))}>
                      {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : (
                    <input className="input" value={params[f.key] ?? ""} placeholder={f.placeholder} required={f.required} onChange={(e) => setParams((p) => ({ ...p, [f.key]: e.target.value }))} />
                  )}
                </div>
              ))}
            </div>
            {error && (
              <p className="mt-3 rounded-xl border border-rosea/40 bg-rosea/10 px-4 py-2.5 text-sm text-rose-300">
                {error} {quota && <Link href="/app/abonnement" className="font-bold underline">Plans →</Link>}
              </p>
            )}
            <button type="submit" disabled={busy} className="btn-primary mt-4 w-full">
              {busy ? (<><Spinner className="border-night/30 border-t-night" /> Production en cours…</>) : "⚡ Générer (+10 XP)"}
            </button>
          </form>

          <div className="card p-5">
            {viewing ? (
              <>
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h3 className="font-display text-sm font-bold">{viewing.title}</h3>
                  <span className="chip !py-0.5 text-[10px]">{timeAgoFr(viewing.createdAt)}</span>
                </div>
                {preview(viewing)}
                <div className="mt-4">{exports(viewing)}</div>
              </>
            ) : (
              <div className="flex h-full min-h-64 flex-col items-center justify-center text-center text-sm text-mut">
                <span className="text-4xl">{sel.icon}</span>
                <p className="mt-3 max-w-xs">Remplis le formulaire et clique sur <strong className="text-snow">Générer</strong> : ta création s&apos;affiche ici, prête à télécharger.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Galerie */}
      {notice && (
        <div className={cn("mt-6 rounded-xl border px-4 py-3 text-sm", notice.ok ? "border-mint/40 bg-mint/10 text-mint" : "border-rosea/40 bg-rosea/10 text-rose-300")}>
          {notice.text} {notice.ok && <Link href="/app/marketplace" className="font-bold underline">Voir le Marketplace →</Link>}
        </div>
      )}
      <h2 className="font-display mb-3 mt-8 text-lg font-bold">🗂 Ma galerie ({gens.length})</h2>
      {gens.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {gens.map((g) => {
            const tool = tools.find((t) => t.id === g.tool);
            const kind = kindOf(g.tool);
            return (
              <div key={g.id} className="card card-hover group overflow-hidden">
                <button onClick={() => { setViewing(g); setSel(tool ?? null); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="block w-full text-left">
                  {kind === "svg" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(g.output)} alt={g.title} className="h-36 w-full object-cover" />
                  ) : (
                    <div className="flex h-36 items-center justify-center bg-gradient-to-br from-panel2 to-deep text-4xl">{tool?.icon ?? "🎨"}</div>
                  )}
                  <div className="p-4">
                    <div className="truncate text-sm font-semibold">{g.title}</div>
                    <div className="mt-0.5 text-xs text-mut">{tool?.name ?? g.tool} · {timeAgoFr(g.createdAt)}</div>
                  </div>
                </button>
                <div className="flex items-center justify-between border-t border-line/60 px-4 py-2">
                  <button onClick={() => { setViewing(g); setSel(tool ?? null); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="text-xs font-bold text-brand hover:underline">Ouvrir →</button>
                  <button onClick={() => remove(g.id)} className="text-xs text-mut hover:text-rose-300">🗑</button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card p-8 text-center text-sm text-mut">Ta galerie est vide — choisis un outil ci-dessus et produis ta première création professionnelle. 🎨</div>
      )}

      {/* Modal vente */}
      {sellTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-night/80 backdrop-blur-sm" onClick={() => !sellBusy && setSellTarget(null)} />
          <form onSubmit={publishSell} className="card anim relative w-full max-w-md border-mint/30 p-6">
            <h3 className="font-display text-lg font-extrabold">🛒 Vendre cette création</h3>
            <p className="mt-1 text-xs text-mut">Elle sera listée sur le Marketplace. À chaque vente, tu reçois le montant en crédits FCFA.</p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label">Titre de l&apos;annonce *</label>
                <input className="input" value={sellTitle} onChange={(e) => setSellTitle(e.target.value)} required minLength={3} maxLength={120} />
              </div>
              <div>
                <label className="label">Description (usage, licence, personnalisation…)</label>
                <textarea className="input min-h-20 resize-y" value={sellDesc} onChange={(e) => setSellDesc(e.target.value)} maxLength={500} placeholder="Ex. Modèle d'affiche restaurant, modifiable, licence commerciale incluse." />
              </div>
              <div>
                <label className="label">Prix en FCFA (0 = gratuit)</label>
                <input type="number" min={0} max={50000} step={100} className="input" value={sellPrice} onChange={(e) => setSellPrice(parseInt(e.target.value, 10) || 0)} required />
                <div className="mt-2 flex gap-2">
                  {[0, 1000, 1500, 3000, 5000].map((p) => (
                    <button key={p} type="button" onClick={() => setSellPrice(p)} className={cn("chip cursor-pointer !py-1 text-[10px]", sellPrice === p && "!border-mint/50 !text-mint")}>
                      {p === 0 ? "Gratuit" : new Intl.NumberFormat("fr-FR").format(p) + " F"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {notice && !notice.ok && <p className="mt-3 text-xs text-rose-300">{notice.text}</p>}
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setSellTarget(null)} disabled={sellBusy} className="btn-ghost flex-1 !py-2.5 text-xs">Annuler</button>
              <button type="submit" disabled={sellBusy} className="btn-primary flex-1 !py-2.5 text-xs">
                {sellBusy ? <Spinner className="border-night/30 border-t-night" /> : "Mettre en vente (+10 XP)"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}