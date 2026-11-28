"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Empty, ProgressBar, Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";

type Card = { id: string; front: string; back: string; repetitions: number };
type Stats = { total: number; learned: number; due: number };
const CACHE_KEY = "afrileo-deck-v1";

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.slice(0, 600));
  u.lang = "fr-FR";
  u.rate = 1;
  window.speechSynthesis.speak(u);
}

export default function RevisionsClient() {
  const [queue, setQueue] = useState<Card[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [voice, setVoice] = useState(false);
  const [done, setDone] = useState(0);
  const [busy, setBusy] = useState(false);
  const initialCount = useRef(0);

  useEffect(() => {
    let alive = true;
    fetch("/api/flashcards")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        if (!alive) return;
        setQueue(data.due);
        setStats(data.stats);
        initialCount.current = data.due.length;
        localStorage.setItem(CACHE_KEY, JSON.stringify({ due: data.due, stats: data.stats }));
        setOffline(false);
      })
      .catch(() => {
        if (!alive) return;
        try {
          const cached = localStorage.getItem(CACHE_KEY);
          if (cached) {
            const data = JSON.parse(cached);
            setQueue(data.due ?? []);
            setStats(data.stats ?? null);
            initialCount.current = (data.due ?? []).length;
            setOffline(true);
          }
        } catch { /* pas de cache */ }
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => {
      alive = false;
      window.speechSynthesis?.cancel();
    };
  }, []);

  const current = queue[0];

  useEffect(() => {
    if (voice && current && !flipped) speak(current.front);
    if (voice && current && flipped) speak("Réponse. " + current.back);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, flipped, voice]);

  const grade = useCallback(async (quality: 0 | 1 | 2) => {
    if (!current || busy) return;
    setBusy(true);
    window.speechSynthesis?.cancel();
    try {
      if (!offline) await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId: current.id, quality }),
      });
    } catch { /* hors-ligne : on continue la session */ }
    setQueue((q) => {
      const rest = q.slice(1);
      return quality === 0 ? [...rest, current] : rest;
    });
    setDone((d) => d + (quality === 0 ? 0 : 1));
    setFlipped(false);
    setBusy(false);
  }, [current, busy, offline]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") { e.preventDefault(); setFlipped((f) => !f); }
      if (flipped && ["1", "2", "3"].includes(e.key)) grade((parseInt(e.key, 10) - 1) as 0 | 1 | 2);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, grade]);

  if (loading) {
    return <div className="card flex items-center justify-center gap-2 p-14 text-sm text-mut"><Spinner /> Préparation de ta session…</div>;
  }

  const totalSession = done + queue.length;

  return (
    <div className="anim">
      {offline && (
        <div className="mb-4 rounded-xl border border-cyana/40 bg-cyana/10 px-4 py-2.5 text-sm text-cyana">
          📴 Mode hors-ligne : tu révises ta session en cache. Les scores seront synchronisés à la reconnexion.
        </div>
      )}

      {stats && (
        <div className="mb-5 grid grid-cols-3 gap-3">
          {[
            { label: "Fiches à revoir", value: stats.due, icon: "⏰", color: "text-brand" },
            { label: "Fiches au total", value: stats.total, icon: "🗂", color: "text-cyana" },
            { label: "Déjà mémorisées", value: stats.learned, icon: "✅", color: "text-mint" },
          ].map((s) => (
            <div key={s.label} className="card p-4 text-center">
              <div className={cn("font-display text-2xl font-extrabold", s.color)}>{s.icon} {s.value}</div>
              <div className="mt-0.5 text-[11px] text-mut">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {current ? (
        <div className="mx-auto max-w-2xl">
          <div className="mb-3 flex items-center justify-between text-xs text-mut">
            <span>Session : {done}/{totalSession} validées</span>
            <button
              onClick={() => { setVoice((v) => !v); window.speechSynthesis?.cancel(); }}
              className={cn("chip cursor-pointer !py-1 transition", voice && "!border-brand/50 !bg-brand/15 !text-brand")}
            >
              {voice ? "🔊 Révision vocale ON" : "🔇 Révision vocale OFF"}
            </button>
          </div>
          <ProgressBar value={done} max={Math.max(1, totalSession)} className="mb-5" />

          <button
            onClick={() => setFlipped((f) => !f)}
            className="card relative block min-h-64 w-full cursor-pointer border-brand/20 p-8 text-left transition hover:border-brand/40"
          >
            <span className="chip !py-0.5 text-[10px]">{flipped ? "RÉPONSE" : "QUESTION"} · clique pour {flipped ? "cacher" : "révéler"}</span>
            <p className={cn("font-display mt-4 text-lg font-bold leading-relaxed md:text-xl", flipped && "text-mint")}>
              {flipped ? current.back : current.front}
            </p>
            {!flipped && (
              <p className="mt-6 text-xs text-mut">💡 Récite ta réponse à voix haute AVANT de retourner la carte — c&apos;est le rappel actif qui muscle la mémoire.</p>
            )}
            <span className="absolute bottom-4 right-5 text-[10px] text-mut/60">Espace = retourner</span>
          </button>

          {flipped ? (
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <button onClick={() => grade(0)} disabled={busy} className="btn-danger flex-col !gap-0.5 !py-3">
                <span>🔁 À revoir</span><span className="text-[10px] font-normal opacity-80">dans 10 min · touche 1</span>
              </button>
              <button onClick={() => grade(1)} disabled={busy} className="btn-ghost flex-col !gap-0.5 !py-3 !border-brand/40 !text-brand">
                <span>😅 Difficile</span><span className="text-[10px] font-normal opacity-80">revient plus tôt · touche 2</span>
              </button>
              <button onClick={() => grade(2)} disabled={busy} className="btn-ghost flex-col !gap-0.5 !py-3 !border-mint/40 !text-mint">
                <span>😎 Facile</span><span className="text-[10px] font-normal opacity-80">intervalle allongé · touche 3</span>
              </button>
            </div>
          ) : (
            <button onClick={() => setFlipped(true)} className="btn-primary mt-4 w-full">Révéler la réponse</button>
          )}
        </div>
      ) : stats && stats.total > 0 ? (
        <Empty icon="🎉" title="Session terminée, bravo !" desc={`Tu as validé ${done} fiche(s). Elles reviendront automatiquement au moment optimal (J+1, J+3, J+7…). +XP gagnés !`}>
          <div className="mt-2 flex gap-3">
            <Link href="/app/examens" className="btn-primary">📝 Tester avec un examen</Link>
            <Link href="/app/cours" className="btn-ghost">📚 Ajouter un cours</Link>
          </div>
        </Empty>
      ) : (
        <Empty icon="🧠" title="Aucune fiche pour l'instant" desc="Importe un cours : AFRILEO crée automatiquement tes fiches de révision et planifie leur retour avec la répétition espacée.">
          <Link href="/app/cours" className="btn-primary mt-2">Importer un cours</Link>
        </Empty>
      )}
    </div>
  );
}