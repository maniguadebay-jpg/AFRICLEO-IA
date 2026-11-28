"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type VideoScene = { badge: string; headline: string; sub: string; vo: string };

const DEFAULT_SCENES = (title: string): VideoScene[] => [
  { badge: "HOOK · 0-3s", headline: "Stop ! Regarde ça 👀", sub: title, vo: `Découvre ${title} dès aujourd'hui !` },
  { badge: "SOLUTION", headline: title.replace(/^.*—\s*/, ""), sub: "Qualité · Rapidité · Prix juste", vo: "Une qualité irréprochable pensée pour toi." },
  { badge: "PREUVE", headline: "Approuvé par nos clients 🔥", sub: "Service rapide & paiement Mobile Money", vo: "Déjà adopté partout dans ton quartier." },
  { badge: "ACTION", headline: "Écris-nous sur WhatsApp !", sub: "Offre limitée cette semaine", vo: "Contacte-nous maintenant sur WhatsApp !" },
];

export function PromoVideoPlayer({ title, meta }: { title: string; meta: Record<string, string> }) {
  let scenes: VideoScene[];
  try {
    scenes = meta.scenes ? (JSON.parse(meta.scenes) as VideoScene[]) : DEFAULT_SCENES(title);
  } catch {
    scenes = DEFAULT_SCENES(title);
  }
  const [playing, setPlaying] = useState(false);
  const [idx, setIdx] = useState(0);
  const [withVoice, setWithVoice] = useState(true);

  useEffect(() => {
    if (!playing) return;
    if (withVoice && "speechSynthesis" in window && scenes[idx]) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(scenes[idx].vo);
      u.lang = "fr-FR";
      u.rate = 1.06;
      window.speechSynthesis.speak(u);
    }
    const timer = setTimeout(() => {
      if (idx + 1 < scenes.length) {
        setIdx((i) => i + 1);
      } else {
        setPlaying(false);
        setIdx(0);
      }
    }, 3400);
    return () => clearTimeout(timer);
  }, [playing, idx, withVoice, scenes]);

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const current = scenes[idx] ?? scenes[0];
  const gradients = [
    "from-[#7c2d12] via-[#ea580c] to-[#e11d48]",
    "from-[#0f172a] via-[#1d4ed8] to-[#06b6d4]",
    "from-[#3b0764] via-[#7c3aed] to-[#ec4899]",
    "from-[#064e3b] via-[#059669] to-[#f59e0b]",
  ];

  return (
    <div className="mb-4 overflow-hidden rounded-2xl border border-line bg-night">
      <div className={cn("relative flex h-64 flex-col justify-between bg-gradient-to-br p-6 text-white transition-all duration-500", gradients[idx % gradients.length])}>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-black/35 px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase backdrop-blur">
            🎬 {current.badge}
          </span>
          <div className="flex gap-1.5">
            {scenes.map((_, i) => (
              <span
                key={i}
                className={cn("h-1.5 w-7 rounded-full transition-all", i === idx ? "bg-white" : i < idx ? "bg-white/60" : "bg-white/25")}
              />
            ))}
          </div>
        </div>

        <div key={idx} className="anim my-auto text-center">
          <div className="font-display text-2xl font-extrabold drop-shadow md:text-3xl">{current.headline}</div>
          <div className="mt-2 text-sm font-medium text-white/90">{current.sub}</div>
        </div>

        <div className="rounded-xl bg-black/40 px-3 py-2 text-center text-xs text-white/95 backdrop-blur">
          💬 « {current.vo} »
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 bg-deep px-4 py-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (playing) {
                window.speechSynthesis?.cancel();
                setPlaying(false);
              } else {
                setIdx(0);
                setPlaying(true);
              }
            }}
            className="btn-primary !px-3.5 !py-1.5 text-xs"
          >
            {playing ? "⏸ Pause" : "▶ Lire l'aperçu vidéo"}
          </button>
          <button
            type="button"
            onClick={() => setWithVoice((v) => !v)}
            className={cn("chip cursor-pointer !py-1 text-[11px]", withVoice && "!border-brand/50 !text-brand")}
          >
            {withVoice ? "🔊 Voix off ON" : "🔇 Muet"}
          </button>
        </div>
        <span className="text-[11px] text-mut">Scène {idx + 1}/{scenes.length} · Format {meta.duration ?? "30"} s</span>
      </div>
    </div>
  );
}

const BPM_MAP: Record<string, number> = {
  afrobeats: 104,
  amapiano: 112,
  "coupé-décalé": 126,
  rumba: 94,
  "hip-hop": 92,
};

export function JingleBeatPlayer({ meta }: { meta: Record<string, string> }) {
  const style = meta.style ?? "afrobeats";
  const bpm = BPM_MAP[style] ?? 104;
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);

  function stopBeat() {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    window.speechSynthesis?.cancel();
    setPlaying(false);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      ctxRef.current?.close().catch(() => {});
      window.speechSynthesis?.cancel();
    };
  }, []);

  function startBeat() {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") ctx.resume();

    let step = 0;
    const stepMs = (60 / bpm / 2) * 1000; // croches

    const playStep = () => {
      const now = ctx.currentTime;
      const s = step % 8;
      // Kick sur 0, 3, 6 (clave afro)
      if (s === 0 || s === 3 || (style === "coupé-décalé" && s === 4)) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(style === "amapiano" ? 115 : 140, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.19);
      }
      // Rim / clave syncopée
      if (s === 2 || s === 5 || s === 7) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(style === "amapiano" ? 520 : 780, now);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.07);
      }
      step += 1;
    };

    playStep();
    timerRef.current = setInterval(playStep, stepMs);
    setPlaying(true);

    if ("speechSynthesis" in window && meta.brand) {
      window.speechSynthesis.cancel();
      const hook = `${meta.brand}, ${meta.brand} ! ${meta.mood ?? "La qualité sans se prendre la tête"} — c'est chez ${meta.brand}, on est ensemble !`;
      const u = new SpeechSynthesisUtterance(hook);
      u.lang = "fr-FR";
      u.rate = 1.05;
      window.speechSynthesis.speak(u);
    }
  }

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-pink-400/30 bg-pink-500/10 px-4 py-3">
      <div className="text-xs">
        <span className="font-bold text-pink-200">🥁 Démo rythmique {style}</span>
        <span className="ml-2 text-mut">{bpm} BPM + refrain vocal</span>
      </div>
      <button
        type="button"
        onClick={() => (playing ? stopBeat() : startBeat())}
        className="btn-primary !px-3.5 !py-1.5 text-xs"
      >
        {playing ? "⏹ Arrêter le beat" : "▶ Écouter beat + jingle"}
      </button>
    </div>
  );
}