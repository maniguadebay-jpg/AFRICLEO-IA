"use client";

import { useEffect, useState } from "react";
import { ProgressBar, Spinner } from "@/components/ui";
import { cn, timeAgoFr } from "@/lib/utils";

type Stats = {
  name: string; xp: number; streak: number;
  title: { current: string; next: string | null; progress: number };
  days: { day: string; label: string; n: number; xp: number }[];
  kinds: Record<string, number>;
  totals: { courses: number; generations: number; posts: number; cards: number; reviews: number; attempts: number; due: number };
  mastery: { subject: string; ratio: number; attempts: number }[];
  recentAttempts: { score: number; total: number; subject: string; completedAt: string }[];
  badges: { id: string; icon: string; name: string; desc: string; earned: boolean }[];
  parentCode: string;
};

const KIND_LABELS: Record<string, [string, string]> = {
  chat: ["🎓", "Questions au prof"],
  course: ["📚", "Cours importés"],
  review: ["🧠", "Fiches révisées"],
  exam: ["📝", "Actions examens"],
  studio: ["🎨", "Créations studio"],
  post: ["👥", "Posts communauté"],
};

function StatsView({ s }: { s: Stats }) {
  const maxDay = Math.max(1, ...s.days.map((d) => d.n));
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: "XP total", value: s.xp, icon: "⚡", color: "text-brand" },
          { label: "Série en cours", value: `${s.streak} j`, icon: "🔥", color: "text-ember" },
          { label: "Fiches révisées", value: s.totals.reviews, icon: "🧠", color: "text-viol" },
          { label: "Examens passés", value: s.totals.attempts, icon: "📝", color: "text-cyana" },
        ].map((k) => (
          <div key={k.label} className="card p-4 text-center">
            <div className={cn("font-display text-2xl font-extrabold", k.color)}>{k.icon} {k.value}</div>
            <div className="mt-0.5 text-[11px] text-mut">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Graphique 14 jours */}
      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold">📈 Activité des 14 derniers jours</h2>
          <span className="chip !py-0.5 text-[10px]">rang : {s.title.current}</span>
        </div>
        <div className="mt-5 flex h-36 items-end gap-1.5">
          {s.days.map((d) => (
            <div key={d.day} className="group relative flex-1">
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-ember/70 to-brand transition-all group-hover:from-ember group-hover:to-brand"
                style={{ height: `${Math.max(4, (d.n / maxDay) * 128)}px`, opacity: d.n ? 1 : 0.15 }}
                title={`${d.label} : ${d.n} actions · ${d.xp} XP`}
              />
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex gap-1.5">
          {s.days.map((d, i) => (
            <div key={d.day} className="flex-1 text-center text-[8px] text-mut/70">{i % 2 === 0 ? d.label.split(" ")[0] : ""}</div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {Object.entries(KIND_LABELS).map(([k, [icon, label]]) => (
            <span key={k} className="chip !py-1 text-[11px]">{icon} {label} : <strong className="text-snow">{s.kinds[k] ?? 0}</strong></span>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Maîtrise */}
        <div className="card p-5">
          <h2 className="font-display text-sm font-bold">🎯 Maîtrise par matière (examens)</h2>
          {s.mastery.length ? (
            <div className="mt-4 space-y-3.5">
              {s.mastery.map((m) => (
                <div key={m.subject}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span>{m.subject} <span className="text-mut">({m.attempts} essai{m.attempts > 1 ? "s" : ""})</span></span>
                    <span className={cn("font-bold", m.ratio >= 0.8 ? "text-mint" : m.ratio >= 0.5 ? "text-brand" : "text-rose-300")}>{Math.round(m.ratio * 100)} %</span>
                  </div>
                  <ProgressBar value={m.ratio * 100} max={100} color={m.ratio >= 0.8 ? "#34d399" : m.ratio >= 0.5 ? "#f59e0b" : "#fb7185"} />
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-mut">Passe un examen blanc pour mesurer ta maîtrise par matière.</p>
          )}
          {s.recentAttempts.length > 0 && (
            <div className="mt-5 border-t border-line/60 pt-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-mut">Derniers scores</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {s.recentAttempts.map((a, i) => (
                  <span key={i} className={cn("chip !py-1 text-[11px]", a.score / a.total >= 0.8 ? "!border-mint/40 !text-mint" : a.score / a.total >= 0.5 ? "!border-brand/40 !text-brand" : "!border-rosea/40 !text-rose-300")} title={`${a.subject} · ${timeAgoFr(a.completedAt)}`}>
                    {a.score}/{a.total}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Badges */}
        <div className="card p-5">
          <h2 className="font-display text-sm font-bold">🏅 Badges ({s.badges.filter((b) => b.earned).length}/{s.badges.length})</h2>
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {s.badges.map((b) => (
              <div key={b.id} className={cn("rounded-xl border p-3 text-center transition", b.earned ? "border-brand/40 bg-brand/10" : "border-line bg-white/[0.02] opacity-45 grayscale")} title={b.desc}>
                <div className="text-2xl">{b.icon}</div>
                <div className="mt-1 text-[10px] font-bold leading-tight">{b.name}</div>
                <div className="mt-0.5 text-[9px] leading-tight text-mut">{b.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StatsClient({ role }: { role: string }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");
  const [child, setChild] = useState<Stats | null>(null);
  const [childError, setChildError] = useState<string | null>(null);
  const [childLoading, setChildLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/stats")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (alive && ok) setStats(data.stats);
      })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    setChildLoading(true);
    setChildError(null);
    try {
      const res = await fetch(`/api/stats?code=${encodeURIComponent(code)}`);
      const data = await res.json();
      if (!res.ok) { setChildError(data.error ?? "Erreur."); setChild(null); }
      else setChild(data.child);
    } catch { setChildError("Réseau indisponible."); }
    setChildLoading(false);
  }

  if (loading) return <div className="card flex items-center justify-center gap-2 p-14 text-sm text-mut"><Spinner /> Calcul de tes statistiques…</div>;
  if (!stats) return <div className="card p-8 text-center text-sm text-mut">Impossible de charger les statistiques.</div>;

  return (
    <div className="anim space-y-6">
      <StatsView s={stats} />

      {/* Parent connecté */}
      <div className="card border-cyana/25 p-5">
        <h2 className="font-display text-sm font-bold">👨‍👩‍👧 Parent connecté</h2>
        <p className="mt-1 text-xs text-mut">
          {role === "parent" || role === "admin"
            ? "Entre le code apprenant de ton enfant (visible ici sur son compte) pour suivre ses progrès."
            : "Partage ce code sécurisé avec un parent : avec un compte Parent, il pourra suivre tes progrès, scores et assiduité — sans accéder à tes conversations."}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <code className="rounded-xl border border-cyana/40 bg-cyana/10 px-4 py-2 font-mono text-sm font-bold text-cyana">{stats.parentCode}</code>
          <button
            onClick={async () => { try { await navigator.clipboard.writeText(stats.parentCode); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { } }}
            className="btn-ghost !py-2 text-xs"
          >
            {copied ? "✓ Copié" : "📋 Copier le code"}
          </button>
        </div>
        {(role === "parent" || role === "admin") && (
          <form onSubmit={lookup} className="mt-4 flex max-w-md gap-2">
            <input className="input" placeholder="Code apprenant (ex. AF-3F9C21)" value={code} onChange={(e) => setCode(e.target.value)} required />
            <button type="submit" disabled={childLoading} className="btn-primary shrink-0 !py-2.5 text-xs">
              {childLoading ? <Spinner className="border-night/30 border-t-night" /> : "Consulter"}
            </button>
          </form>
        )}
        {childError && <p className="mt-3 text-xs text-rose-300">{childError}</p>}
      </div>

      {child && (
        <div className="space-y-4">
          <h2 className="font-display text-lg font-bold">📊 Suivi de {child.name}</h2>
          <StatsView s={child} />
        </div>
      )}
    </div>
  );
}