import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { courses, flashcards, generations, activities } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getUsage } from "@/lib/quota";
import { LEVELS, getPlan, xpTitle } from "@/lib/plans";
import { ProgressBar } from "@/components/ui";
import { timeAgoFr } from "@/lib/utils";

export const metadata: Metadata = { title: "Mon espace" };
export const dynamic = "force-dynamic";

const TIPS = [
  "Se tester vaut 2× mieux que relire : cache la réponse et récite à voix haute.",
  "Trois sessions de 15 minutes espacées battent une session de 3 heures.",
  "Explique ta leçon comme à un enfant de 10 ans : c'est la technique Feynman.",
  "Un examen blanc par semaine réduit le stress du jour J de moitié.",
  "Révise juste avant de dormir : le cerveau consolide pendant la nuit.",
  "Pour ton activité : réponds à chaque message WhatsApp en moins d'une heure.",
  "Le meilleur moment pour réviser une fiche, c'est juste avant de l'oublier.",
];

export default async function Dashboard() {
  const user = await requireUser();
  const plan = getPlan(user.plan);
  const title = xpTitle(user.xp);
  const [usage, dueRows, recentCourses, recentGens, weekReviews] = await Promise.all([
    getUsage(user.id),
    db.select({ n: sql<number>`count(*)::int` }).from(flashcards).where(and(eq(flashcards.userId, user.id), lte(flashcards.dueAt, sql`now()`))),
    db.select().from(courses).where(eq(courses.userId, user.id)).orderBy(desc(courses.createdAt)).limit(3),
    db.select().from(generations).where(eq(generations.userId, user.id)).orderBy(desc(generations.createdAt)).limit(3),
    db.select({ n: sql<number>`count(*)::int` }).from(activities).where(and(eq(activities.userId, user.id), eq(activities.kind, "review"), gte(activities.createdAt, sql`now() - interval '7 days'`))),
  ]);
  const due = dueRows[0]?.n ?? 0;
  const tip = TIPS[new Date().getUTCDay() % TIPS.length];
  const hour = new Date().getUTCHours();
  const hello = hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";

  const quick = [
    { href: "/app/professeur", icon: "🎙️", t: "Professeur vocal IA", d: "Dialogue à l'oral ou à l'écrit avec Leo." },
    { href: "/app/cours", icon: "📸", t: "Photo vers cours", d: "Texte ou photo → leçon + fiches + hors-ligne." },
    { href: "/app/revisions", icon: "🧠", t: due ? `Révisions vocales (${due})` : "Révisions vocales", d: "Coach mémoire SM-2 & rappel oral." },
    { href: "/app/examens", icon: "📝", t: "Examens blancs", d: "Chronométré, corrigé + certificat ≥ 80 %." },
    { href: "/app/studio", icon: "🌍", t: "Studio & AI Africa", d: "Affiches, vidéos, diaporamas, sites & pubs." },
    { href: "/app/orientation", icon: "🧭", t: "Orientation pro IA", d: user.goal ? `Objectif : ${user.goal}` : `Parcours ${LEVELS[user.level] ?? user.level} & métiers.` },
  ];

  return (
    <div className="anim">
      {/* Bandeau accueil */}
      <div className="card relative overflow-hidden border-brand/20 p-6 md:p-8">
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-ember/15 blur-[90px]" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">
              {hello}, {user.name.split(" ")[0]} 👋
            </h1>
            <p className="mt-1 text-sm text-mut">
              {due > 0 ? (
                <>🧠 <strong className="text-brand">{due} fiche{due > 1 ? "s" : ""}</strong> t&apos;attendent — c&apos;est le moment parfait pour ancrer tes souvenirs.</>
              ) : (
                <>✨ Tout est à jour. Importe un nouveau cours ou crée quelque chose de génial.</>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="card !rounded-xl px-4 py-3 text-center">
              <div className="font-display text-xl font-extrabold text-brand">🔥 {user.streak}</div>
              <div className="text-[10px] uppercase tracking-wider text-mut">jours d&apos;affilée</div>
            </div>
            <div className="card !rounded-xl px-4 py-3 text-center">
              <div className="font-display text-xl font-extrabold text-cyana">{user.xp} XP</div>
              <div className="text-[10px] uppercase tracking-wider text-mut">{title.current}</div>
            </div>
          </div>
        </div>
        {title.next && (
          <div className="relative mt-5">
            <div className="mb-1 flex justify-between text-[11px] text-mut">
              <span>Prochain rang : <strong className="text-snow">{title.next}</strong></span>
              <span>{title.progress} %</span>
            </div>
            <ProgressBar value={title.progress} max={100} color="#22d3ee" />
          </div>
        )}
      </div>

      {/* Actions rapides */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {quick.map((q) => (
          <Link key={q.t} href={q.href} className="card card-hover flex items-center gap-4 p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-xl">{q.icon}</span>
            <div>
              <div className="font-display text-sm font-bold">{q.t}</div>
              <div className="text-xs text-mut">{q.d}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Quotas */}
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold">Mon plan {plan.name}</h2>
            <Link href="/app/abonnement" className="text-xs font-semibold text-brand hover:underline">Améliorer →</Link>
          </div>
          <div className="mt-4 space-y-4">
            {[
              { label: "Messages IA aujourd'hui", used: usage.messagesToday, max: plan.limits.messagesPerDay, color: "#f59e0b" },
              { label: "Cours importés", used: usage.coursesTotal, max: plan.limits.coursesTotal, color: "#a78bfa" },
              { label: "Examens aujourd'hui", used: usage.examsToday, max: plan.limits.examsPerDay, color: "#fb7185" },
              { label: "Créations Studio aujourd'hui", used: usage.studioToday, max: plan.limits.studioPerDay, color: "#34d399" },
            ].map((r) => (
              <div key={r.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-mut">{r.label}</span>
                  <span className="font-semibold">{r.used}/{r.max}</span>
                </div>
                <ProgressBar value={r.used} max={r.max} color={r.color} />
              </div>
            ))}
          </div>
        </div>

        {/* Derniers cours */}
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold">📚 Reprendre un cours</h2>
            <Link href="/app/cours" className="text-xs font-semibold text-brand hover:underline">Tout voir →</Link>
          </div>
          {recentCourses.length ? (
            <div className="mt-3 space-y-2">
              {recentCourses.map((c) => (
                <Link key={c.id} href={`/app/cours/${c.id}`} className="block rounded-xl border border-line bg-white/[0.02] p-3 transition hover:border-brand/40 hover:bg-white/[0.05]">
                  <div className="truncate text-sm font-semibold">{c.title}</div>
                  <div className="mt-0.5 text-xs text-mut">{c.subject} · {timeAgoFr(c.createdAt)}</div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-4 text-center">
              <p className="text-sm text-mut">Aucun cours pour l&apos;instant.</p>
              <Link href="/app/cours" className="btn-soft mt-3 !py-2 text-xs">Importer mon premier cours</Link>
            </div>
          )}
        </div>

        {/* Dernières créations + conseil */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold">🎨 Dernières créations</h2>
              <Link href="/app/studio" className="text-xs font-semibold text-brand hover:underline">Studio →</Link>
            </div>
            {recentGens.length ? (
              <div className="mt-3 space-y-2">
                {recentGens.map((g) => (
                  <Link key={g.id} href="/app/studio" className="block truncate rounded-xl border border-line bg-white/[0.02] p-3 text-sm transition hover:border-brand/40">
                    {g.title}
                    <span className="ml-2 text-xs text-mut">{timeAgoFr(g.createdAt)}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-mut">Ton premier chef-d&apos;œuvre t&apos;attend dans le Studio.</p>
            )}
          </div>
          <div className="card border-viol/25 bg-viol/5 p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-viol">💡 Conseil du jour</div>
            <p className="mt-2 text-sm leading-relaxed text-snow/90">{tip}</p>
          </div>
        </div>
      </div>
    </div>
  );
}