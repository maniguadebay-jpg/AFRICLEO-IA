"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const AUDIENCES = [
  {
    id: "scolaire",
    badge: "🎒 Collège & Lycée",
    brand: "AFRILEO ACADEMY AI",
    headline: "Du premier cours jusqu'à la mention au BEPC & au Bac",
    desc: "Photographie ton cahier, dialogue à l'oral avec ton professeur IA, révise tes fiches même sans connexion et rassure tes parents grâce au code de suivi.",
    bullets: [
      "🎙️ Professeur vocal qui explique avec des exemples du quotidien africain",
      "📸 Photo vers cours → leçon + fiches SM-2 + examen blanc noté",
      "🌍 Pont pédagogique en français, dioula, baoulé, wolof, swahili…",
      "👨‍👩‍👧 Code Parent connecté (AF-XXXXXX) pour suivre les progrès",
    ],
    sampleQuestion: "« Leo, explique-moi le théorème de Pythagore simplement ! »",
    sampleVoice:
      "Bonjour ! Imagine un artisan à Abidjan qui pose une échelle de 5 mètres à 3 mètres d'un mur. Avec le théorème de Pythagore, 5 au carré moins 3 au carré égale 16, donc l'échelle touche le mur à 4 mètres exactement ! À toi : que vaut l'hypoténuse d'un triangle de côtés 6 et 8 ?",
    planHint: "Plan Gratuit (0 FCFA) ou Starter (2 500 FCFA/mois)",
  },
  {
    id: "superieur",
    badge: "🎓 Université & Grandes Écoles",
    brand: "AFRILEO ACADEMY AI",
    headline: "Maîtrise tes polycopiés, réussis tes partiels & prépare ta carrière",
    desc: "Synthétise des chapitres denses en minutes, simule des QCM chronométrés exigeants, décroche des certificats ≥ 80 % et construis ton plan d'orientation.",
    bullets: [
      "📝 Examinateur IA chronométré + correction détaillée + certificat officiel",
      "📊 Générateur de présentations interactives pour tes exposés et soutenances",
      "🧭 Orientation Pro IA : INP-HB, ENSEA, ESP Dakar, CESAG, 2iE, droit OHADA",
      "⚔️ Duels quiz entre étudiants et classement XP hebdomadaire",
    ],
    sampleQuestion: "« Leo, résume-moi la différence entre SARL et SAS en droit OHADA ! »",
    sampleVoice:
      "En droit OHADA, la SARL encadre strictement la cession des parts et protège les petites et moyennes entreprises familiales, tandis que la SAS offre une liberté statutaire idéale pour accueillir des investisseurs et créer des actions de préférence. Veux-tu un quiz de 5 questions sur l'Acte uniforme ?",
    planHint: "Plan Premium recommandé (5 000 FCFA/mois)",
  },
  {
    id: "enseignant",
    badge: "🧑‍🏫 Enseignants & Établissements",
    brand: "AFRILEO ACADEMY PRO",
    headline: "Générez vos séquences, partagez vos cours et suivez toute votre classe",
    desc: "Divisez par cinq votre temps de préparation : créez des exercices différenciés, ouvrez une classe virtuelle par code et suivez la moyenne de chaque élève.",
    bullets: [
      "🏫 Créateur de cours IA : objectifs, déroulé 55 min, 3 niveaux d'exercices & barème",
      "🔑 Classes virtuelles (code CL-XXXXXX) avec partage de cours en 1 clic",
      "📈 Tableau de suivi : XP, régularité et scores d'examens par élève",
      "🏛️ Offre Établissement sur devis avec déploiement multi-classes",
    ],
    sampleQuestion: "« Prépare une séquence de 55 minutes sur la photosynthèse avec barème. »",
    sampleVoice:
      "Chers collègues, votre séquence est prête : 5 minutes d'accroche sur la croissance d'un manguier, 15 minutes d'analyse des chloroplastes, trace écrite structurée et trois exercices différenciés avec ticket de sortie noté sur 4 points.",
    planHint: "Enseignant Pro (7 500 FCFA/mois) ou Établissement (sur devis)",
  },
  {
    id: "pro",
    badge: "🚀 Entreprises, Artistes & Commerçants",
    brand: "AFRILEO STUDIO & AI AFRICA",
    headline: "Une agence créative et marketing complète, pensée pour nos marchés",
    desc: "Restaurants, boutiques, hôtels, artistes et agences : produisez affiches, vidéos pub, voix off, sites web, jingles afrobeats et tunnels WhatsApp + Mobile Money.",
    bullets: [
      "🌍 Pack AI Africa : catalogue WhatsApp, budget FCFA, radio locale & influenceurs",
      "🎨 Affiches vectorielles PNG/SVG, logos, sites vitrines .html & diaporamas",
      "🎬 Vidéos pub animées + voix off multilingue + jingles Afrobeats / Amapiano",
      "🛒 AI Marketplace : vendez vos modèles et encaissez en crédits FCFA",
    ],
    sampleQuestion: "« Lance la campagne de mon restaurant à Cocody avec 25 000 FCFA ! »",
    sampleVoice:
      "Plan AI Africa activé ! À 11 heures 15, publie la vidéo fumante du plat du jour en Statut WhatsApp. Consacre 11 000 francs CFA au boost Facebook géolocalisé à 5 kilomètres avec bouton WhatsApp direct, et propose la livraison offerte dès 5 repas commandés par Orange Money ou Wave !",
    planHint: "Plan Premium (5 000 FCFA/mois) + AI Marketplace inclus",
  },
];

export default function LandingShowcase({ appHref }: { appHref: string }) {
  const [selected, setSelected] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const cur = AUDIENCES[selected];

  function toggleVoiceDemo() {
    if (!("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(cur.sampleVoice);
    u.lang = "fr-FR";
    u.rate = 1.03;
    const fr = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith("fr"));
    if (fr) u.voice = fr;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 pb-6 md:px-8">
      <div className="text-center">
        <span className="chip !border-brand/35 !bg-brand/10 !text-brand">
          ✨ Tous les apprenants & professionnels · Une seule plateforme
        </span>
        <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">
          Choisis ton profil et <span className="text-gradient">teste AFRILEO en direct</span>
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-mut">
          Collège, lycée, université, enseignants ou entrepreneurs : sélectionne ton univers et écoute une démonstration vocale immédiate.
        </p>
      </div>

      <div className="mt-7 flex flex-wrap justify-center gap-2">
        {AUDIENCES.map((a, i) => (
          <button
            key={a.id}
            type="button"
            onClick={() => {
              if ("speechSynthesis" in window) window.speechSynthesis.cancel();
              setSpeaking(false);
              setSelected(i);
            }}
            className={cn(
              "rounded-xl px-4 py-2.5 text-xs font-bold transition md:text-sm",
              selected === i
                ? "bg-gradient-to-r from-brand to-ember text-night shadow-[0_10px_28px_-8px_rgba(249,115,22,0.65)]"
                : "border border-line bg-white/[0.03] text-mut hover:bg-white/[0.07] hover:text-snow"
            )}
          >
            {a.badge}
          </button>
        ))}
      </div>

      <div key={cur.id} className="card anim mt-6 grid gap-6 border-brand/25 p-6 md:grid-cols-[1.15fr_0.85fr] md:p-8">
        <div>
          <span className="chip !border-cyana/40 !py-0.5 text-[10px] !text-cyana">{cur.brand}</span>
          <h3 className="font-display mt-3 text-2xl font-extrabold leading-snug">{cur.headline}</h3>
          <p className="mt-2 text-sm leading-relaxed text-mut">{cur.desc}</p>
          <ul className="mt-4 space-y-2 text-xs text-snow/90 md:text-sm">
            {cur.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href={appHref} className="btn-primary !py-2.5 text-xs md:text-sm">
              Démarrer ce parcours →
            </Link>
            <span className="text-xs text-mut">{cur.planHint}</span>
          </div>
        </div>

        {/* Démo vocale interactive */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-deep/90 p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand">🎙️ Démo Vocale Interactive</span>
              <span className="chip !py-0.5 text-[10px]">{speaking ? "🔊 En lecture…" : "Prêt"}</span>
            </div>
            <div className="mt-3 rounded-xl border border-brand/20 bg-brand/10 px-3.5 py-2.5 text-xs font-semibold text-brand">
              {cur.sampleQuestion}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-snow/90">« {cur.sampleVoice} »</p>
          </div>

          <button
            type="button"
            onClick={toggleVoiceDemo}
            className={cn(
              "mt-5 flex w-full items-center justify-center gap-2.5 rounded-xl px-4 py-3 text-xs font-extrabold transition cursor-pointer",
              speaking
                ? "bg-rosea/20 text-rose-200 border border-rosea/50"
                : "bg-white/[0.07] text-snow border border-line hover:border-brand/50 hover:bg-brand/15 hover:text-brand"
            )}
          >
            <span className={cn("inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand text-night", speaking && "animate-pulse")}>
              {speaking ? "⏹" : "🔊"}
            </span>
            {speaking ? "Arrêter la voix du Professeur IA" : "Écouter la réponse vocale de Leo"}
          </button>
        </div>
      </div>
    </section>
  );
}