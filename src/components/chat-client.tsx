"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Markdown, Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";
import { getPlan } from "@/lib/plans";
import VoiceTutorModal from "@/components/voice-tutor-modal";

type AssistantMeta = { id: string; name: string; icon: string; color: string; desc: string; greeting: string; suggestions: string[] };
type Msg = { id?: string; role: string; content: string; engine?: string };
type Usage = { messagesToday: number; coursesTotal: number; examsToday: number; studioToday: number };

function stripMd(s: string): string {
  return s.replace(/[#>*`|_]/g, "").replace(/\[|\]/g, "").replace(/\n{2,}/g, ". ").replace(/\n/g, " ").slice(0, 1200);
}

export default function ChatClient({ plan }: { plan: string }) {
  const [assistants, setAssistants] = useState<AssistantMeta[]>([]);
  const [active, setActive] = useState("professeur");
  const [history, setHistory] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quotaHit, setQuotaHit] = useState(false);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [gemini, setGemini] = useState(false);
  const [voiceOut, setVoiceOut] = useState(false);
  const [voiceCall, setVoiceCall] = useState(false);
  const [listening, setListening] = useState(false);
  const micSupported = useSyncExternalStore(
    () => () => {},
    () => {
      const w = window as unknown as { webkitSpeechRecognition?: new () => unknown; SpeechRecognition?: new () => unknown };
      return Boolean(w.webkitSpeechRecognition || w.SpeechRecognition);
    },
    () => false
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const limits = getPlan(plan).limits;

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(stripMd(text));
    u.lang = "fr-FR";
    u.rate = 1.02;
    const voices = window.speechSynthesis.getVoices();
    const fr = voices.find((v) => v.lang.startsWith("fr"));
    if (fr) u.voice = fr;
    window.speechSynthesis.speak(u);
  }, []);

  useEffect(() => {
    let alive = true;
    fetch(`/api/chat?assistant=${active}`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!alive) return;
        if (!ok) throw new Error(data.error);
        setAssistants(data.assistants);
        setHistory(data.history);
        setUsage(data.usage);
        setGemini(data.gemini);
      })
      .catch(() => {
        if (alive) setError("Impossible de charger la conversation (hors-ligne ?).");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [active]);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      recognitionRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history, sending]);

  function toggleMic() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as { webkitSpeechRecognition?: new () => any; SpeechRecognition?: new () => any };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "fr-FR";
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      const text = Array.from(e.results as ArrayLike<{ 0: { transcript: string } }>)
        .map((r) => r[0].transcript)
        .join(" ");
      setInput((prev) => (prev ? prev + " " : "") + text);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  }

  async function send(text?: string) {
    const message = (text ?? input).trim();
    if (!message || sending) return;
    setInput("");
    setError(null);
    setQuotaHit(false);
    setHistory((h) => [...h, { role: "user", content: message }]);
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assistant: active, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erreur.");
        setQuotaHit(Boolean(data.quota));
        setHistory((h) => h.slice(0, -1));
        setInput(message);
        return;
      }
      setHistory((h) => [...h, data.reply]);
      setUsage(data.usage);
      if (voiceOut) speak(data.reply.content);
    } catch {
      setError("Réseau indisponible — réessaie.");
      setHistory((h) => h.slice(0, -1));
      setInput(message);
    } finally {
      setSending(false);
    }
  }

  const meta = assistants.find((a) => a.id === active);

  return (
    <div className="anim grid gap-4 lg:grid-cols-[240px_1fr]">
      {/* Assistants */}
      <div className="card h-fit p-3 lg:sticky lg:top-6">
        <div className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-mut/70">Assistants spécialisés</div>
        <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
          {(assistants.length ? assistants : []).map((a) => (
            <button
              key={a.id}
              onClick={() => {
                if (a.id === active) return;
                window.speechSynthesis?.cancel();
                setLoading(true);
                setError(null);
                setActive(a.id);
              }}
              className={cn(
                "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-all",
                active === a.id ? "bg-white/[0.07] font-semibold shadow-[inset_0_0_0_1px_rgba(245,158,11,0.35)]" : "text-mut hover:bg-white/[0.04] hover:text-snow"
              )}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg text-base" style={{ backgroundColor: a.color + "1c" }}>{a.icon}</span>
              <span className="whitespace-nowrap lg:whitespace-normal">{a.name}</span>
            </button>
          ))}
          {!assistants.length && <div className="p-3 text-sm text-mut"><Spinner /> Chargement…</div>}
        </div>
      </div>

      {/* Conversation */}
      <div className="card flex min-h-[70vh] flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/60 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl text-lg" style={{ backgroundColor: (meta?.color ?? "#f59e0b") + "1c" }}>{meta?.icon ?? "🎓"}</span>
            <div>
              <div className="font-display text-sm font-bold">{meta?.name ?? "Professeur IA"}</div>
              <div className="text-[11px] text-mut">{meta?.desc ?? ""}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn("chip !py-0.5 text-[10px]", gemini ? "!border-mint/40 !text-mint" : "")}>
              {gemini ? "⚡ Gemini connecté" : "⚙️ Moteur local (démo)"}
            </span>
            {usage && (
              <span className="chip !py-0.5 text-[10px]">{usage.messagesToday}/{limits.messagesPerDay} auj.</span>
            )}
            <button
              type="button"
              onClick={() => { setVoiceOut((v) => !v); if (voiceOut) window.speechSynthesis?.cancel(); }}
              className={cn("chip !py-1 cursor-pointer text-[11px] transition", voiceOut && "!border-brand/50 !bg-brand/15 !text-brand")}
              title="Lecture vocale des réponses"
            >
              {voiceOut ? "🔊 Voix ON" : "🔇 Voix OFF"}
            </button>
            <button
              type="button"
              onClick={() => setVoiceCall(true)}
              className="btn-primary !px-3.5 !py-1.5 text-xs"
            >
              🎙️ Dialogue vocal
            </button>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5" style={{ maxHeight: "62vh" }}>
          {loading ? (
            <div className="flex h-full items-center justify-center gap-2 text-sm text-mut"><Spinner /> Chargement de la conversation…</div>
          ) : (
            <>
              {/* Message d'accueil */}
              <div className="flex gap-3">
                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base" style={{ backgroundColor: (meta?.color ?? "#f59e0b") + "1c" }}>{meta?.icon ?? "🎓"}</span>
                <div className="card max-w-[85%] !rounded-2xl !rounded-tl-md bg-panel2/80 px-4 py-3">
                  <Markdown content={meta?.greeting ?? "Bonjour !"} />
                </div>
              </div>
              {history.map((m, i) =>
                m.role === "user" ? (
                  <div key={m.id ?? i} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-gradient-to-br from-brand/25 to-ember/15 px-4 py-3 text-sm shadow-[inset_0_0_0_1px_rgba(245,158,11,0.25)]">
                      {m.content}
                    </div>
                  </div>
                ) : (
                  <div key={m.id ?? i} className="flex gap-3">
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base" style={{ backgroundColor: (meta?.color ?? "#f59e0b") + "1c" }}>{meta?.icon ?? "🎓"}</span>
                    <div className="card group relative max-w-[85%] !rounded-2xl !rounded-tl-md bg-panel2/80 px-4 py-3">
                      <Markdown content={m.content} />
                      <button
                        onClick={() => speak(m.content)}
                        className="absolute -right-2 -top-2 hidden h-7 w-7 items-center justify-center rounded-full border border-line bg-deep text-xs group-hover:flex"
                        title="Écouter"
                      >
                        🔊
                      </button>
                    </div>
                  </div>
                )
              )}
              {sending && (
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg text-base" style={{ backgroundColor: (meta?.color ?? "#f59e0b") + "1c" }}>{meta?.icon ?? "🎓"}</span>
                  <div className="card flex items-center gap-1.5 !rounded-2xl px-4 py-3.5">
                    <span className="typing-dot h-2 w-2 rounded-full bg-brand" />
                    <span className="typing-dot h-2 w-2 rounded-full bg-brand" style={{ animationDelay: "0.15s" }} />
                    <span className="typing-dot h-2 w-2 rounded-full bg-brand" style={{ animationDelay: "0.3s" }} />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Suggestions */}
        {!loading && history.length === 0 && meta && (
          <div className="flex flex-wrap gap-2 px-4 pb-3">
            {meta.suggestions.map((s) => (
              <button key={s} onClick={() => send(s)} className="chip cursor-pointer transition hover:!border-brand/50 hover:!text-brand">
                {s}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="mx-4 mb-3 rounded-xl border border-rosea/40 bg-rosea/10 px-4 py-2.5 text-sm text-rose-300">
            {error} {quotaHit && <Link href="/app/abonnement" className="font-bold underline">Voir les plans →</Link>}
          </div>
        )}

        {/* Composeur */}
        <div className="border-t border-line/60 p-3">
          <div className="flex items-end gap-2">
            {micSupported && (
              <button
                onClick={toggleMic}
                className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-lg transition", listening ? "animate-pulse border-rosea/60 bg-rosea/20" : "border-line bg-white/[0.04] hover:bg-white/[0.08]")}
                title={listening ? "Arrêter la dictée" : "Dicter ma question"}
              >
                🎤
              </button>
            )}
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder={listening ? "Je t'écoute… parle maintenant" : "Pose ta question… (Entrée pour envoyer)"}
              className="input max-h-32 min-h-[44px] flex-1 resize-none !py-3"
            />
            <button onClick={() => send()} disabled={sending || !input.trim()} className="btn-primary h-11 !px-5">
              {sending ? <Spinner className="border-night/30 border-t-night" /> : "Envoyer"}
            </button>
          </div>
          <p className="mt-1.5 px-1 text-[10px] text-mut/70">
            {micSupported ? "🎤 Dictée vocale disponible · " : ""}🎙️ Clique sur « Dialogue vocal » pour parler en direct avec Leo · Les réponses s&apos;appuient sur tes cours importés.
          </p>
        </div>
      </div>

      {voiceCall && (
        <VoiceTutorModal
          assistantId={active}
          assistantName={meta?.name ?? "Professeur IA"}
          assistantIcon={meta?.icon ?? "🎓"}
          micSupported={micSupported}
          onClose={() => setVoiceCall(false)}
          onExchange={(userText, reply, nextUsage) => {
            setHistory((h) => [...h, { role: "user", content: userText }, reply]);
            setUsage(nextUsage);
          }}
        />
      )}
    </div>
  );
}