"use client";

import { useEffect, useState } from "react";
import { Markdown, Spinner } from "@/components/ui";
import { LEVELS } from "@/lib/plans";
import { cn, download, slugify, timeAgoFr } from "@/lib/utils";

type Report = { id: string; title: string; output: string; createdAt: string };

const DOMAINS = [
  { id: "tech", icon: "💻", label: "Numérique, IA & Data" },
  { id: "sante", icon: "🏥", label: "Médecine & Santé" },
  { id: "ingenierie", icon: "⚡", label: "Ingénierie, Solaire & BTP" },
  { id: "business", icon: "💼", label: "Commerce, Finance & Droit" },
  { id: "agri", icon: "🌾", label: "Agro-industrie & Climat" },
  { id: "creatif", icon: "🎨", label: "Design, Médias & Musique" },
];

export default function OrientationClient() {
  const [level, setLevel] = useState("lycee");
  const [goal, setGoal] = useState("");
  const [domain, setDomain] = useState("tech");
  const [strengths, setStrengths] = useState("");
  const [country, setCountry] = useState("Côte d'Ivoire");
  const [reports, setReports] = useState<Report[]>([]);
  const [activeReport, setActiveReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/orientation")
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!alive || !ok) return;
        setLevel(d.profile.level);
        setGoal(d.profile.goal);
        setReports(d.reports);
        if (d.reports[0]) setActiveReport(d.reports[0]);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/orientation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level, goal, domain, strengths, country }),
      });
      const data = await res.json();
      if (res.ok && data.report) {
        setReports((r) => [data.report, ...r]);
        setActiveReport(data.report);
        setNotice("Bilan généré (+15 XP) et profil mis à jour !");
      }
    } catch {
      setNotice("Connexion indisponible.");
    }
    setBusy(false);
  }

  if (loading) {
    return (
      <div className="card flex items-center justify-center gap-2 p-14 text-sm text-mut">
        <Spinner /> Préparation de ta boussole d&apos;orientation…
      </div>
    );
  }

  return (
    <div className="anim grid gap-6 lg:grid-cols-[380px_1fr]">
      <form onSubmit={generate} className="card h-fit border-brand/25 p-5">
        <h2 className="font-display text-base font-bold">🎯 Mon profil & mes ambitions</h2>
        <p className="mt-1 text-xs text-mut">
          Adapté au collège, lycée, université/grandes écoles et professionnels en évolution.
        </p>

        <div className="mt-4 space-y-3.5">
          <div>
            <label className="label">Public / Niveau actuel</label>
            <select className="input" value={level} onChange={(e) => setLevel(e.target.value)}>
              {Object.entries(LEVELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Mon objectif prioritaire</label>
            <input
              className="input"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Ex. Mention Bien au Bac C / Intégrer l'INP-HB / Lancer mon agence"
            />
          </div>

          <div>
            <label className="label">Pays / Zone cible</label>
            <input
              className="input"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Ex. Côte d'Ivoire, Sénégal, Cameroun, International…"
            />
          </div>

          <div>
            <label className="label">Secteur qui t&apos;attire le plus</label>
            <div className="grid grid-cols-2 gap-2">
              {DOMAINS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDomain(d.id)}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-left text-xs font-semibold transition",
                    domain === d.id ? "border-brand/60 bg-brand/15 text-snow" : "border-line bg-white/[0.02] text-mut hover:bg-white/[0.05]"
                  )}
                >
                  <span className="mr-1">{d.icon}</span> {d.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Matières fortes & passions</label>
            <textarea
              className="input min-h-20 resize-y"
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              placeholder="Ex. J'aime les maths, résoudre des problèmes concrets et créer des applications…"
            />
          </div>
        </div>

        {notice && <p className="mt-3 text-xs text-mint">✨ {notice}</p>}

        <button type="submit" disabled={busy} className="btn-primary mt-4 w-full">
          {busy ? (
            <>
              <Spinner className="border-night/30 border-t-night" /> Analyse de ton parcours…
            </>
          ) : (
            "🧭 Générer mon plan d'orientation (+15 XP)"
          )}
        </button>
      </form>

      <div className="space-y-4">
        {activeReport ? (
          <div className="card p-6 md:p-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line/60 pb-3">
              <div>
                <span className="chip !border-cyana/40 !py-0.5 text-[10px] !text-cyana">AFRILEO ACADEMY · Orientation IA</span>
                <div className="mt-1 text-xs text-mut">{timeAgoFr(activeReport.createdAt)}</div>
              </div>
              <button
                type="button"
                onClick={() => download(slugify(activeReport.title) + ".md", activeReport.output, "text/markdown")}
                className="btn-ghost !py-1.5 text-xs"
              >
                ⬇ Télécharger (.md)
              </button>
            </div>
            <Markdown content={activeReport.output} />
          </div>
        ) : (
          <div className="card flex min-h-80 flex-col items-center justify-center p-8 text-center">
            <div className="text-5xl">🧭</div>
            <h3 className="font-display mt-3 text-lg font-bold">Découvre les filières et métiers faits pour toi</h3>
            <p className="mt-1 max-w-md text-sm text-mut">
              Remplis tes préférences à gauche : AFRILEO te propose les écoles africaines de référence, les débouchés porteurs en FCFA et un plan d&apos;action sur 90 jours.
            </p>
          </div>
        )}

        {reports.length > 1 && (
          <div className="card p-4">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-mut">Bilans précédents</div>
            <div className="flex flex-wrap gap-2">
              {reports.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActiveReport(r)}
                  className={cn("chip cursor-pointer", activeReport?.id === r.id && "!border-brand/50 !text-brand")}
                >
                  {r.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}