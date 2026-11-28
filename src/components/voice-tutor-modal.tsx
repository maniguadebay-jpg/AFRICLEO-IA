"use client";

import { useEffect, useRef, useState } from "react";
import { Markdown, Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";

type SpeechRecInstance = {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechWindow = {
  SpeechRecognition?: new () => SpeechRecInstance;
  webkitSpeechRecognition?: new () => SpeechRecInstance;
};

function cleanForSpeech(md: string): string {
  return md
    .replace(/[#>*`|_]/g, "")
    .replace(/\[|\]/g, "")
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, " ")
    .slice(0, 950);
}

const ORAL_PROMPTS = [
  "Interroge-moi à l'oral sur mon dernier cours et corrige-moi",
  "Explique-moi le point le plus important de mon cours comme à l'oral",
  "Pose-moi une question piège d'examen pour vérifier si j'ai compris",
  "Donne-moi une astuce de mémoire rapide à réciter à voix haute",
];

export default function VoiceTutorModal({
  assistantId,
  assistantName,
  assistantIcon,
  micSupported,
  onClose,
  onExchange,
}: {
  assistantId: string;
  assistantName: string;
  assistantIcon: string;
  micSupported: boolean;
  onClose: () => void;
  onExchange: (userText: string, reply: { id?: string; role: string; content: string; engine?: string }, usage: { messagesToday: number; coursesTotal: number; examsToday: number; studioToday: number }) => void;
}) {
  const [phase, setPhase] = useState<"idle" | "listening" | "thinking" | "speaking">("idle");
  const [transcript, setTranscript] = useState("");
  const [lastReply, setLastReply] = useState<string>(
    "Je t'écoute ! Appuie sur l'orbe pour me parler à voix haute (ou choisis une amorce orale ci-dessous) : je t'explique, je t'interroge et je corrige tes réponses."
  );
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<SpeechRecInstance | null>(null);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  function speakBack(text: string) {
    if (!("speechSynthesis" in window)) {
      setPhase("idle");
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(cleanForSpeech(text));
    u.lang = "fr-FR";
    u.rate = 1.03;
    const fr = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith("fr"));
    if (fr) u.voice = fr;
    u.onstart = () => setPhase("speaking");
    u.onend = () => setPhase("idle");
    u.onerror = () => setPhase("idle");
    setPhase("speaking");
    window.speechSynthesis.speak(u);
  }

  async function askLeo(spoken: string) {
    const clean = spoken.trim();
    if (!clean) return;
    setTranscript(clean);
    setError(null);
    setPhase("thinking");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assistant: assistantId, message: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Limite atteinte ou erreur.");
        setPhase("idle");
        return;
      }
      setLastReply(data.reply.content);
      onExchange(clean, data.reply, data.usage);
      speakBack(data.reply.content);
    } catch {
      setError("Connexion indisponible.");
      setPhase("idle");
    }
  }

  function toggleOrb() {
    if (phase === "speaking") {
      window.speechSynthesis?.cancel();
      setPhase("idle");
      return;
    }
    if (phase === "listening") {
      recRef.current?.stop();
      setPhase("idle");
      return;
    }
    if (phase === "thinking") return;

    const w = window as unknown as SpeechWindow;
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setError("Ton navigateur ne supporte pas la dictée micro directe — clique sur une amorce orale ci-dessous pour entendre Leo te répondre !");
      return;
    }
    setError(null);
    const rec = new Ctor();
    rec.lang = "fr-FR";
    rec.interimResults = false;
    rec.onresult = (e) => {
      const text = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join(" ");
      if (text.trim()) askLeo(text);
    };
    rec.onerror = () => {
      setPhase("idle");
      setError("Micro non autorisé ou silencieux — réessaie ou clique sur une amorce orale ci-dessous.");
    };
    rec.onend = () => {
      setPhase((p) => (p === "listening" ? "idle" : p));
    };
    recRef.current = rec;
    setPhase("listening");
    rec.start();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-night/90 backdrop-blur-md"
        onClick={() => {
          window.speechSynthesis?.cancel();
          recRef.current?.stop();
          onClose();
        }}
      />
      <div className="card anim relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border-brand/35 bg-gradient-to-b from-deep to-night p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/15 text-lg">{assistantIcon}</span>
            <div>
              <div className="font-display text-sm font-extrabold">
                AFRILEO ACADEMY · Session Vocale ({assistantName})
              </div>
              <div className="text-[11px] text-mut">
                {phase === "listening"
                  ? "🔴 Je t'écoute… parle naturellement"
                  : phase === "thinking"
                    ? "🧠 Analyse pédagogique en cours…"
                    : phase === "speaking"
                      ? "🔊 Leo te répond à l'oral (clique sur l'orbe pour interrompre)"
                      : "Prêt pour l'échange oral"}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              window.speechSynthesis?.cancel();
              recRef.current?.stop();
              onClose();
            }}
            className="btn-ghost !px-3 !py-1.5 text-xs"
          >
            ✕ Quitter
          </button>
        </div>

        {/* Orbe vocal interactif */}
        <div className="my-6 flex flex-col items-center">
          <button
            type="button"
            onClick={toggleOrb}
            className={cn(
              "relative flex h-32 w-32 cursor-pointer items-center justify-center rounded-full transition-all duration-300",
              phase === "listening"
                ? "scale-110 bg-gradient-to-br from-rose-500 to-amber-500 shadow-[0_0_70px_rgba(244,63,94,0.65)]"
                : phase === "speaking"
                  ? "scale-105 bg-gradient-to-br from-cyan-400 via-brand to-rose-500 shadow-[0_0_70px_rgba(34,211,238,0.55)]"
                  : phase === "thinking"
                    ? "bg-gradient-to-br from-violet-500 to-amber-500 shadow-[0_0_50px_rgba(167,139,250,0.5)]"
                    : "bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 shadow-[0_0_45px_rgba(245,158,11,0.45)] hover:scale-105"
            )}
          >
            {(phase === "listening" || phase === "speaking") && (
              <span className="absolute inset-0 animate-ping rounded-full border-2 border-white/40" />
            )}
            <span className="text-4xl text-night">
              {phase === "listening" ? "🎙️" : phase === "thinking" ? <Spinner className="h-8 w-8 border-night/30 border-t-night" /> : phase === "speaking" ? "🔊" : "🎤"}
            </span>
          </button>
          <span className="mt-3 text-xs font-semibold text-mut">
            {phase === "speaking"
              ? "Appuie pour couper la voix"
              : phase === "listening"
                ? "Appuie pour terminer ta phrase"
                : micSupported
                  ? "Appuie sur l'orbe et parle à ton professeur"
                  : "Choisis une amorce ci-dessous pour dialoguer à l'oral"}
          </span>
        </div>

        {transcript && (
          <div className="mb-3 rounded-xl border border-brand/25 bg-brand/10 px-4 py-2 text-xs text-snow">
            <span className="font-bold text-brand">Toi :</span> « {transcript} »
          </div>
        )}

        <div className="max-h-48 flex-1 overflow-y-auto rounded-2xl border border-line bg-white/[0.03] p-4">
          <Markdown content={lastReply} />
        </div>

        {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}

        <div className="mt-4">
          <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-mut">
            ⚡ Pratiquer à l&apos;oral en 1 clic
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ORAL_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                disabled={phase === "thinking"}
                onClick={() => askLeo(p)}
                className="chip cursor-pointer transition hover:!border-brand/50 hover:!text-brand"
              >
                🗣️ {p}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}