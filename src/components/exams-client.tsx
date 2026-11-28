"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Empty, Spinner } from "@/components/ui";
import { cn, timeAgoFr, download, svgToPng, slugify } from "@/lib/utils";

type ExamRow = {
  id: string; title: string; subject: string; questions: number; durationMinutes: number;
  createdAt: string; attempts: number; lastScore: { score: number; total: number } | null; bestRatio: number;
};
type CourseOpt = { id: string; title: string };
type RunQuestion = { question: string; options: string[] };
type RunExam = { id: string; title: string; subject: string; durationMinutes: number; questions: RunQuestion[] };
type ResultDetail = { question: string; options: string[]; chosen: number; correct: number; ok: boolean; explanation: string };
type Result = { score: number; total: number; ratio: number; details: ResultDetail[]; attemptId?: string };

export default function ExamsClient() {
  const [exams, setExams] = useState<ExamRow[]>([]);
  const [courseOpts, setCourseOpts] = useState<CourseOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "run" | "result">("list");
  const [showCreate, setShowCreate] = useState(false);
  const [selCourse, setSelCourse] = useState("");
  const [freeTitle, setFreeTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quota, setQuota] = useState(false);

  const [run, setRun] = useState<RunExam | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [idx, setIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [certBusy, setCertBusy] = useState(false);
  const answersRef = useRef<number[]>([]);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const load = useCallback(async () => {
    try {
      const [ex, co] = await Promise.all([fetch("/api/exams"), fetch("/api/courses")]);
      const exData = await ex.json();
      const coData = await co.json();
      if (ex.ok) setExams(exData.exams);
      if (co.ok) setCourseOpts(coData.courses.map((c: CourseOpt) => ({ id: c.id, title: c.title })));
    } catch { /* hors ligne */ }
    setLoading(false);
  }, []);

  const start = useCallback(async (id: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/exams/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setRun(data.exam);
      setAnswers(new Array(data.exam.questions.length).fill(-1));
      setIdx(0);
      setSecondsLeft(data.exam.durationMinutes * 60);
      setResult(null);
      setView("run");
    } catch {
      setError("Impossible de charger cet examen.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let alive = true;
    const params = new URLSearchParams(window.location.search);
    const runId = params.get("run");
    if (runId) window.history.replaceState(null, "", "/app/examens");

    Promise.all([
      fetch("/api/exams").then((r) => r.json().then((d) => ({ ok: r.ok, d }))),
      fetch("/api/courses").then((r) => r.json().then((d) => ({ ok: r.ok, d }))),
      runId ? fetch(`/api/exams/${runId}`).then((r) => r.json().then((d) => ({ ok: r.ok, d }))) : Promise.resolve(null),
    ])
      .then(([ex, co, runRes]) => {
        if (!alive) return;
        if (ex.ok) setExams(ex.d.exams);
        if (co.ok) setCourseOpts(co.d.courses.map((c: CourseOpt) => ({ id: c.id, title: c.title })));
        if (runRes) {
          if (runRes.ok) {
            setRun(runRes.d.exam);
            setAnswers(new Array(runRes.d.exam.questions.length).fill(-1));
            setIdx(0);
            setSecondsLeft(runRes.d.exam.durationMinutes * 60);
            setResult(null);
            setView("run");
          } else {
            setError("Impossible de charger cet examen.");
          }
        }
      })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const submit = useCallback(async () => {
    if (!run || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/exams/${run.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: answersRef.current }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
      setView("result");
      load();
    } catch {
      setError("Correction impossible — vérifie ta connexion puis renvoie.");
    }
    setSubmitting(false);
  }, [run, submitting, load]);

  // chronomètre
  useEffect(() => {
    if (view !== "run" || !run) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          submit();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [view, run, submit]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    setQuota(false);
    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selCourse ? { courseId: selCourse } : { title: freeTitle }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erreur.");
        setQuota(Boolean(data.quota));
        setCreating(false);
        return;
      }
      setShowCreate(false);
      setCreating(false);
      await load();
      start(data.id);
    } catch {
      setError("Réseau indisponible.");
      setCreating(false);
    }
  }

  async function getCertificate(format: "png" | "svg") {
    if (!result?.attemptId) return;
    setCertBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: result.attemptId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const name = slugify(data.title);
      if (format === "png") svgToPng(data.svg, name + ".png");
      else download(name + ".svg", data.svg, "image/svg+xml");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Certificat indisponible.");
    }
    setCertBusy(false);
  }

  const mm = Math.floor(secondsLeft / 60).toString().padStart(2, "0");
  const ss = (secondsLeft % 60).toString().padStart(2, "0");

  /* ---------- VUE RÉSULTAT ---------- */
  if (view === "result" && result && run) {
    const pct = Math.round(result.ratio * 100);
    const verdict = pct >= 80 ? "🏆 Excellent ! Tu maîtrises ce cours." : pct >= 60 ? "💪 Bien ! Encore quelques détails à ancrer." : pct >= 40 ? "📖 En progrès — révise les fiches et retente." : "🔁 Reprends la leçon, puis les fiches, puis retente. Tu vas y arriver.";
    return (
      <div className="anim mx-auto max-w-3xl">
        <div className="card border-brand/25 p-8 text-center">
          <div className="font-display text-5xl font-extrabold text-gradient">{result.score}/{result.total}</div>
          <div className="mt-2 text-sm text-mut">{pct} % · {run.title}</div>
          <p className="font-display mt-4 font-bold">{verdict}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button onClick={() => start(run.id)} className="btn-primary">🔁 Retenter l&apos;examen</button>
            <Link href="/app/revisions" className="btn-ghost">🧠 Réviser les fiches</Link>
            <button onClick={() => setView("list")} className="btn-ghost">← Tous mes examens</button>
          </div>
          {pct >= 80 && (
            <div className="mt-5 rounded-xl border border-brand/40 bg-brand/10 p-4">
              <p className="font-display text-sm font-bold text-brand">🎓 Certificat de réussite débloqué !</p>
              <p className="mt-1 text-xs text-mut">Un certificat officiel AFRILEO Academy à ton nom, téléchargeable et partageable.</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <button onClick={() => getCertificate("png")} disabled={certBusy} className="btn-primary !py-2 text-xs">
                  {certBusy ? <Spinner className="border-night/30 border-t-night" /> : "⬇ Certificat PNG"}
                </button>
                <button onClick={() => getCertificate("svg")} disabled={certBusy} className="btn-ghost !py-2 text-xs">⬇ SVG vectoriel</button>
              </div>
            </div>
          )}
          {error && <p className="mt-3 text-xs text-rose-300">{error}</p>}
        </div>
        <h2 className="font-display mt-8 mb-3 text-lg font-bold">Correction détaillée</h2>
        <div className="space-y-3">
          {result.details.map((d, i) => (
            <div key={i} className={cn("card p-5", d.ok ? "border-mint/30" : "border-rosea/30")}>
              <div className="flex items-start gap-3">
                <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold", d.ok ? "bg-mint/20 text-mint" : "bg-rosea/20 text-rose-300")}>
                  {d.ok ? "✓" : "✗"}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold leading-snug">{i + 1}. {d.question}</p>
                  <p className="mt-2 text-xs">
                    <span className="text-mut">Ta réponse : </span>
                    <span className={d.ok ? "text-mint" : "text-rose-300"}>{d.chosen >= 0 ? d.options[d.chosen] : "(aucune)"}</span>
                  </p>
                  {!d.ok && (
                    <p className="mt-1 text-xs"><span className="text-mut">Bonne réponse : </span><span className="text-mint">{d.options[d.correct]}</span></p>
                  )}
                  <p className="mt-2 rounded-lg bg-white/[0.04] px-3 py-2 text-xs text-mut">💡 {d.explanation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ---------- VUE ÉPREUVE ---------- */
  if (view === "run" && run) {
    const q = run.questions[idx];
    const answered = answers.filter((a) => a >= 0).length;
    return (
      <div className="anim mx-auto max-w-3xl">
        <div className="card mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <div className="font-display text-sm font-bold">{run.title}</div>
            <div className="text-xs text-mut">{answered}/{run.questions.length} répondues</div>
          </div>
          <div className={cn("font-display rounded-xl border px-4 py-2 text-lg font-extrabold tabular-nums", secondsLeft < 60 ? "border-rosea/50 bg-rosea/10 text-rose-300" : "border-brand/40 bg-brand/10 text-brand")}>
            ⏱ {mm}:{ss}
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-1.5">
          {run.questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={cn(
                "h-8 w-8 rounded-lg text-xs font-bold transition",
                i === idx ? "bg-brand text-night" : answers[i] >= 0 ? "bg-mint/20 text-mint" : "border border-line bg-white/[0.03] text-mut hover:bg-white/[0.07]"
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <div className="card p-6">
          <p className="font-display text-base font-bold leading-relaxed md:text-lg">
            Question {idx + 1}. {q.question}
          </p>
          <div className="mt-5 space-y-2.5">
            {q.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => setAnswers((a) => a.map((v, j) => (j === idx ? i : v)))}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition",
                  answers[idx] === i ? "border-brand/60 bg-brand/15 font-semibold" : "border-line bg-white/[0.02] hover:border-brand/30 hover:bg-white/[0.05]"
                )}
              >
                <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold", answers[idx] === i ? "border-brand bg-brand text-night" : "border-line text-mut")}>
                  {String.fromCharCode(65 + i)}
                </span>
                {opt}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="mt-3 rounded-xl border border-rosea/40 bg-rosea/10 px-4 py-2.5 text-sm text-rose-300">{error}</p>}

        <div className="mt-4 flex items-center justify-between gap-3">
          <button onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0} className="btn-ghost">← Précédent</button>
          {idx < run.questions.length - 1 ? (
            <button onClick={() => setIdx((i) => i + 1)} className="btn-primary">Suivant →</button>
          ) : (
            <button onClick={submit} disabled={submitting} className="btn-primary">
              {submitting ? <Spinner className="border-night/30 border-t-night" /> : "✓ Terminer & corriger"}
            </button>
          )}
        </div>
        <button onClick={submit} disabled={submitting} className="mt-3 w-full text-center text-xs text-mut underline-offset-2 hover:text-snow hover:underline">
          Terminer maintenant ({answered}/{run.questions.length} répondues)
        </button>
      </div>
    );
  }

  /* ---------- VUE LISTE ---------- */
  return (
    <div className="anim">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className="chip">{exams.length} examen(s) généré(s)</span>
        <button onClick={() => setShowCreate((s) => !s)} className="btn-primary !py-2.5">{showCreate ? "✕ Fermer" : "＋ Nouvel examen blanc"}</button>
      </div>

      {showCreate && (
        <form onSubmit={create} className="card anim mb-6 border-brand/25 p-5">
          <h2 className="font-display text-lg font-bold">📝 Créer un examen blanc</h2>
          <p className="mt-1 text-xs text-mut">Depuis un de tes cours (recommandé : questions sur ton contenu exact) ou sur un sujet libre.</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="label">Depuis un cours</label>
              <select className="input" value={selCourse} onChange={(e) => setSelCourse(e.target.value)}>
                <option value="">— Sujet libre —</option>
                {courseOpts.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            {!selCourse && (
              <div>
                <label className="label">Sujet libre</label>
                <input className="input" value={freeTitle} onChange={(e) => setFreeTitle(e.target.value)} placeholder="Ex. Mathématiques niveau 3e" minLength={3} required={!selCourse} />
              </div>
            )}
          </div>
          {error && (
            <p className="mt-3 rounded-xl border border-rosea/40 bg-rosea/10 px-4 py-2.5 text-sm text-rose-300">
              {error} {quota && <Link href="/app/abonnement" className="font-bold underline">Plans →</Link>}
            </p>
          )}
          <button type="submit" disabled={creating} className="btn-primary mt-4">
            {creating ? (<><Spinner className="border-night/30 border-t-night" /> L&apos;examinateur rédige le sujet…</>) : "⚡ Générer & commencer"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="card flex items-center justify-center gap-2 p-14 text-sm text-mut"><Spinner /> Chargement…</div>
      ) : exams.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map((e) => (
            <div key={e.id} className="card card-hover flex flex-col p-5">
              <div className="flex items-center justify-between">
                <span className="chip !py-0.5 text-[10px]">{e.subject}</span>
                {e.bestRatio >= 0.8 && <span className="text-sm" title="Score ≥ 80 %">🏆</span>}
              </div>
              <h3 className="font-display mt-3 flex-1 font-bold leading-snug">{e.title}</h3>
              <p className="mt-1 text-xs text-mut">{e.questions} questions · {e.durationMinutes} min · {timeAgoFr(e.createdAt)}</p>
              <div className="mt-3 flex items-center justify-between border-t border-line/60 pt-3 text-xs">
                <span className="text-mut">
                  {e.lastScore ? <>Dernier score : <strong className={e.lastScore.score / e.lastScore.total >= 0.6 ? "text-mint" : "text-brand"}>{e.lastScore.score}/{e.lastScore.total}</strong></> : "Jamais passé"}
                </span>
                <button onClick={() => start(e.id)} className="font-bold text-brand hover:underline">{e.attempts ? "Retenter →" : "Commencer →"}</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty icon="📝" title="Aucun examen pour l'instant" desc="Génère un examen blanc depuis un de tes cours : QCM chronométré, noté et corrigé question par question. Vise 80 % avant le jour J.">
          <button onClick={() => setShowCreate(true)} className="btn-primary mt-2">Créer mon premier examen</button>
        </Empty>
      )}
      {error && !showCreate && <p className="mt-4 rounded-xl border border-rosea/40 bg-rosea/10 px-4 py-2.5 text-sm text-rose-300">{error}</p>}
    </div>
  );
}