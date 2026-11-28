"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";

export const OFFLINE_COURSES_KEY = "afrileo-offline-courses-v1";

export type OfflineCoursePack = {
  id: string;
  title: string;
  subject: string;
  level: string;
  content: string;
  cards: { front: string; back: string }[];
  savedAt: string;
};

const BRIDGE_LANGS: Record<string, { label: string; intro: string; studyTip: string; encouragement: string }> = {
  dioula: {
    label: "Dioula / Bambara",
    intro: "I ni ce ! Nin kalansen in kunba ye :",
    studyTip: "Kalan kɛ ni kumakan ye siɲɛ saba (répète 3 fois à voix haute) walisa ka hakili to a la.",
    encouragement: "I bɛ se ! Wakati dɔɔnin kalan don o don bɛ ɲɛtaa lase.",
  },
  baoule: {
    label: "Baoulé",
    intro: "Aniou ! Fluwa suanlɛ nga i ndɛ cinnjin mun yɛ :",
    studyTip: "Kan ndɛ cinnjin mun nglo kpɛ nsan, kpɛkun kɛn i bo kle a wiengu.",
    encouragement: "Mo ! Sran nga i suan fluwa cɛn kwlaa, i nyrun kɔ !",
  },
  wolof: {
    label: "Wolof",
    intro: "Salaam aleekum ! Lii mooy ponk yu am solo ci jàng bii :",
    studyTip: "Tari ko ci kow ñetti yoon (3×) te firi ko ci say kàddu bopp.",
    encouragement: "Jërejëf ! Ku muñ, muande — jàng bu sew bés bu nekk moo gën !",
  },
  swahili: {
    label: "Swahili",
    intro: "Habari! Haya ndiyo mambo muhimu ya somo hili:",
    studyTip: "Soma kwa sauti mara tatu na ueleze kwa maneno yako mwenyewe.",
    encouragement: "Hongera! Kujifunza kidogo kila siku huleta ufaulu mkubwa.",
  },
  lingala: {
    label: "Lingala",
    intro: "Mbote! Oyo nde makanisi ya ntina ya liteya oyo:",
    studyTip: "Tángá na mongongo makasi mbala misato mpe limbolá na maloba na yo moko.",
    encouragement: "Matondo! Koyekola moke mokolo na mokolo ememaka elonga.",
  },
  anglais: {
    label: "English Bridge",
    intro: "Hello! Here are the core takeaways of this lesson:",
    studyTip: "Read the key points out loud 3 times, then explain them in your own words (Feynman method).",
    encouragement: "Keep going — daily spaced repetition beats last-minute cramming!",
  },
};

function readOfflineIds(): string[] {
  try {
    const raw = localStorage.getItem(OFFLINE_COURSES_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as OfflineCoursePack[];
    return Array.isArray(arr) ? arr.map((x) => x.id) : [];
  } catch {
    return [];
  }
}

export default function CourseActions({
  courseId,
  title,
  subject,
  level,
  content,
  cards,
}: {
  courseId: string;
  title: string;
  subject: string;
  level: string;
  content: string;
  cards: { front: string; back: string }[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quota, setQuota] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [savedTick, setSavedTick] = useState(0);
  const [bridgeLang, setBridgeLang] = useState<string | null>(null);

  const isSaved = useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      return () => window.removeEventListener("storage", cb);
    },
    () => {
      void savedTick;
      return readOfflineIds().includes(courseId);
    },
    () => false
  );

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  async function generateExam() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erreur.");
        setQuota(Boolean(data.quota));
        setBusy(false);
        return;
      }
      router.push(`/app/examens?run=${data.id}`);
    } catch {
      setError("Réseau indisponible.");
      setBusy(false);
    }
  }

  function toggleListen() {
    if (!("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const plain = content.replace(/[#>*`|_]/g, "").replace(/\n+/g, ". ").slice(0, 1800);
    const u = new SpeechSynthesisUtterance(plain);
    u.lang = "fr-FR";
    u.rate = 1.02;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }

  function saveOffline() {
    try {
      const raw = localStorage.getItem(OFFLINE_COURSES_KEY);
      const list: OfflineCoursePack[] = raw ? JSON.parse(raw) : [];
      const filtered = list.filter((x) => x.id !== courseId);
      filtered.unshift({
        id: courseId,
        title,
        subject,
        level,
        content,
        cards,
        savedAt: new Date().toISOString(),
      });
      localStorage.setItem(OFFLINE_COURSES_KEY, JSON.stringify(filtered.slice(0, 25)));
      setSavedTick((t) => t + 1);
    } catch {
      setError("Stockage local saturé sur cet appareil.");
    }
  }

  const bridge = bridgeLang ? BRIDGE_LANGS[bridgeLang] : null;

  return (
    <div className="space-y-2.5">
      <button onClick={generateExam} disabled={busy} className="btn-primary w-full">
        {busy ? (
          <>
            <Spinner className="border-night/30 border-t-night" /> Création du sujet…
          </>
        ) : (
          "📝 Générer un examen blanc"
        )}
      </button>
      <button type="button" onClick={toggleListen} className={cn("btn-ghost w-full", speaking && "!border-brand/50 !text-brand")}>
        {speaking ? "⏹ Arrêter la lecture vocale" : "🔊 Écouter la leçon à l'oral"}
      </button>
      <button type="button" onClick={saveOffline} className={cn("btn-ghost w-full", isSaved && "!border-mint/40 !text-mint")}>
        {isSaved ? "✓ Disponible hors-ligne (MAJ)" : "📴 Télécharger hors-ligne"}
      </button>
      <Link href="/app/revisions" className="btn-ghost w-full">
        🧠 Révisions vocales ({cards.length})
      </Link>
      <Link href="/app/professeur" className="btn-ghost w-full">
        🎓 Dialoguer avec le prof IA
      </Link>

      {/* Passerelle Traducteur pédagogique */}
      <div className="rounded-xl border border-line bg-white/[0.02] p-3 pt-2.5">
        <div className="text-[10px] font-bold uppercase tracking-wider text-mut">🌍 Pont langues africaines</div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {Object.entries(BRIDGE_LANGS).map(([k, v]) => (
            <button
              key={k}
              type="button"
              onClick={() => setBridgeLang((cur) => (cur === k ? null : k))}
              className={cn("chip cursor-pointer !py-0.5 text-[10px]", bridgeLang === k && "!border-brand/50 !text-brand")}
            >
              {v.label}
            </button>
          ))}
        </div>
        {bridge && (
          <div className="mt-2.5 space-y-1.5 rounded-lg border border-brand/25 bg-brand/5 p-2.5 text-xs">
            <p className="font-semibold text-brand">{bridge.intro}</p>
            <p className="text-snow/90">
              « <strong>{title}</strong> » ({subject}) — {cards[0]?.back ?? "Retiens la définition centrale et l'exemple concret du cours."}
            </p>
            <p className="text-[11px] text-mut">💡 {bridge.studyTip}</p>
            <p className="text-[11px] font-medium text-mint">✨ {bridge.encouragement}</p>
          </div>
        )}
      </div>

      {error && (
        <p className="rounded-xl border border-rosea/40 bg-rosea/10 px-3 py-2 text-xs text-rose-300">
          {error} {quota && <Link href="/app/abonnement" className="font-bold underline">Plans →</Link>}
        </p>
      )}
    </div>
  );
}