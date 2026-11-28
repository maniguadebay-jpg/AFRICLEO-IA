import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth";
import { PLANS, PLAN_ORDER, fmtFCFA } from "@/lib/plans";
import { STUDIO_TOOLS } from "@/lib/studio";
import { SITE_CONTACT } from "@/lib/site";
import { Logo } from "@/components/ui";
import LandingShowcase from "@/components/landing-showcase";

export const dynamic = "force-dynamic";

const ACADEMY_FEATURES = [
  { icon: "🎙️", title: "Professeur vocal", desc: "Dialogue à l'oral avec ton professeur IA : il explique, tu parles, il corrige. Synthèse et reconnaissance vocales intégrées." },
  { icon: "📝", title: "Examinateur IA", desc: "Examens blancs générés depuis TES cours, chronométrés, notés, corrigés — et certificat de réussite téléchargeable dès 80 %." },
  { icon: "🧠", title: "Coach mémoire", desc: "Répétition espacée (algorithme SM-2) : chaque fiche revient au moment exact où ton cerveau allait l'oublier." },
  { icon: "🌍", title: "Traducteur pédagogique", desc: "Explications en français, anglais et langues africaines : dioula, baoulé, wolof, bambara, swahili, lingala, haoussa, yoruba, zoulou." },
  { icon: "📸", title: "Photo vers cours", desc: "Photographie une page de ton cahier ou manuel : AFRILEO la transforme en leçon interactive, fiches et quiz." },
  { icon: "📴", title: "Mode hors-ligne", desc: "Tes fiches et leçons déjà chargées restent révisables sans connexion. Installe l'app sur ton téléphone (PWA)." },
  { icon: "⚔️", title: "Défis entre apprenants", desc: "Défi hebdomadaire, classement XP, badges et séries de jours : la régularité devient un jeu." },
  { icon: "👨‍👩‍👧", title: "Parent connecté", desc: "Un code sécurisé permet au parent de suivre les progrès, scores et assiduité de son enfant." },
  { icon: "🏫", title: "Créateur de cours IA", desc: "Pour les enseignants : séquences complètes, exercices différenciés, barèmes et évaluations en minutes." },
  { icon: "🧭", title: "Orientation pro IA", desc: "Filières, écoles et métiers d'avenir conseillés selon tes forces et les opportunités du continent." },
];

const PERSONAS = [
  { icon: "🎒", t: "Collège & lycée", d: "Comprendre chaque leçon, viser la mention." },
  { icon: "🎓", t: "Université & grandes écoles", d: "Résumer, mémoriser, réussir les partiels." },
  { icon: "🧑‍🏫", t: "Enseignants", d: "Classes virtuelles, cours partagés, suivi des élèves." },
  { icon: "👨‍👩‍👧", t: "Parents", d: "Suivi des progrès en temps réel." },
  { icon: "🛍️", t: "Commerçants & PME", d: "Pubs, affiches, sites et stratégies locales." },
  { icon: "🎤", t: "Artistes & agences", d: "Jingles, clips, identités, campagnes." },
];

const FAQ = [
  { q: "Mes données sont-elles sécurisées ?", a: "Oui. Comptes avec mots de passe chiffrés (scrypt), sessions HTTP-only, base PostgreSQL dédiée, et chaque utilisateur n'accède qu'à ses propres contenus. L'espace administration est protégé par rôle." },
  { q: "Ça marche sans connexion ?", a: "AFRILEO est une PWA installable : les pages et fiches déjà chargées restent accessibles hors-ligne, et tes révisions sont gardées en cache local. La génération IA nécessite une connexion." },
  { q: "Comment l'IA est-elle propulsée ?", a: "La plateforme embarque un moteur pédagogique local qui fonctionne immédiatement (leçons, fiches, examens, studio). En production, branche une clé GEMINI_API_KEY côté serveur pour activer la génération Gemini complète, y compris la lecture de photos." },
  { q: "Les paiements Mobile Money sont-ils réels ?", a: "Le parcours complet est en place : initiation, guichet sécurisé, confirmation opérateur, webhook et activation — via l'agrégateur CinetPay (Orange Money, MTN MoMo, Wave, carte). Sans clés marchand, la plateforme tourne en sandbox réaliste ; ajoute CINETPAY_API_KEY et CINETPAY_SITE_ID côté serveur pour encaisser réellement." },
  { q: "Puis-je annuler à tout moment ?", a: "Oui. Chaque abonnement est mensuel, sans engagement, et le retour au plan Gratuit est immédiat depuis la page Abonnement." },
  { q: "Comment contacter l'équipe AFRILEO ?", a: `Par téléphone ou WhatsApp au ${SITE_CONTACT.phoneDisplay} — devis Établissement, aide à l'installation, partenariats écoles et agences. Réponse rapide, du lundi au samedi.` },
];

export default async function Landing() {
  const user = await getCurrentUser();
  const appHref = user ? "/app" : "/register";

  return (
    <div className="min-h-screen bg-night">
      {/* NAV */}
      <header className="sticky top-0 z-50 border-b border-line/60 bg-night/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
          <Link href="/"><Logo /></Link>
          <nav className="hidden items-center gap-7 text-sm text-mut md:flex">
            <a href="#academy" className="transition hover:text-snow">Academy</a>
            <a href="#studio" className="transition hover:text-snow">Studio</a>
            <a href="#tarifs" className="transition hover:text-snow">Tarifs</a>
            <a href="#faq" className="transition hover:text-snow">FAQ</a>
          </nav>
          <div className="flex items-center gap-2.5">
            {user ? (
              <Link href="/app" className="btn-primary !px-4 !py-2.5">Ouvrir mon espace →</Link>
            ) : (
              <>
                <Link href="/login" className="btn-ghost !px-4 !py-2.5">Se connecter</Link>
                <Link href="/register" className="btn-primary !px-4 !py-2.5">Commencer gratuit</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -top-32 left-1/2 h-96 w-[52rem] -translate-x-1/2 rounded-full bg-ember/15 blur-[120px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:px-8 md:py-24">
          <div className="anim">
            <span className="chip !border-brand/30 !bg-brand/10 !text-brand">🚀 Nouveau · Academy + Studio créatif dans une seule app</span>
            <h1 className="font-display mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight md:text-[3.4rem]">
              L&apos;IA qui enseigne, crée et <span className="text-gradient">fait grandir l&apos;Afrique.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-mut md:text-lg">
              Un professeur IA personnel qui t&apos;accompagne du premier cours jusqu&apos;à la réussite,
              plus un studio complet pour produire affiches, publicités, sites web, voix off et campagnes.
              Un seul abonnement, en FCFA.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={appHref} className="btn-primary !px-7 !py-3.5 !text-base">
                {user ? "Reprendre ma session" : "Créer mon compte gratuit"} →
              </Link>
              <a href="#tarifs" className="btn-ghost !px-6 !py-3.5">Voir les offres</a>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-2 text-xs text-mut">
              <span className="chip">✓ Gratuit pour commencer</span>
              <span className="chip">📱 Ordi · tablette · mobile</span>
              <span className="chip">🟠 Orange Money · MTN MoMo · Wave</span>
            </div>
          </div>
          <div className="anim-2 relative">
            <div className="glow-amber relative overflow-hidden rounded-3xl border border-line">
              <Image src="/images/hero.jpg" alt="AFRILEO AI — apprendre et créer avec l'IA" width={1280} height={720} className="h-auto w-full object-cover" priority />
              <div className="absolute inset-0 bg-gradient-to-t from-night/60 via-transparent to-transparent" />
            </div>
            <div className="card floaty absolute -left-3 top-6 hidden items-center gap-2 !rounded-xl px-3.5 py-2.5 text-xs font-semibold shadow-xl md:flex">
              🎓 Leçon générée <span className="text-mint">+20 XP</span>
            </div>
            <div className="card floaty absolute -right-3 bottom-16 hidden items-center gap-2 !rounded-xl px-3.5 py-2.5 text-xs font-semibold shadow-xl md:flex" style={{ animationDelay: "1.2s" }}>
              🎨 Affiche prête <span className="text-brand">en 8 s</span>
            </div>
            <div className="card floaty absolute -bottom-4 left-8 hidden items-center gap-2 !rounded-xl px-3.5 py-2.5 text-xs font-semibold shadow-xl md:flex" style={{ animationDelay: "2s" }}>
              📝 Examen blanc <span className="text-cyana">16/20</span>
            </div>
          </div>
        </div>
        <div className="relative border-y border-line/60 bg-deep/60">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-6 text-center md:grid-cols-4 md:px-8">
            {[["11", "outils Studio & AI Africa"], ["8", "assistants IA vocaux"], ["10", "fonctions Academy exclusives"], ["0 F", "pour commencer, sans carte"]].map(([n, l]) => (
              <div key={l}>
                <div className="font-display text-2xl font-extrabold text-gradient md:text-3xl">{n}</div>
                <div className="mt-1 text-xs text-mut md:text-sm">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DÉMO INTERACTIVE PAR PUBLIC CIBLE */}
      <LandingShowcase appHref={appHref} />

      {/* ACADEMY */}
      <section id="academy" className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <div className="mb-10 max-w-2xl">
          <span className="chip !border-viol/30 !bg-viol/10 !text-viol">🎓 AFRILEO Academy</span>
          <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">
            Ton professeur personnel, <span className="text-gradient-cool">du premier cours à la mention.</span>
          </h2>
          <p className="mt-3 text-mut">
            Pas un simple chatbot : un système d&apos;apprentissage complet qui transforme tes cours en leçons interactives,
            fiches mémoire et examens corrigés — et qui te fait progresser chaque jour.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {ACADEMY_FEATURES.map((f) => (
            <div key={f.title} className="card card-hover p-5">
              <div className="text-2xl">{f.icon}</div>
              <h3 className="font-display mt-3 text-sm font-bold">{f.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-mut">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* STUDIO */}
      <section id="studio" className="border-y border-line/60 bg-deep/40">
        <div className="mx-auto max-w-7xl px-4 py-20 md:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="chip !border-brand/30 !bg-brand/10 !text-brand">🎨 AFRILEO Studio</span>
            <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">
              Produis comme une agence. <span className="text-gradient">Seul, en minutes.</span>
            </h2>
            <p className="mt-3 text-mut">
              Affiches vectorielles téléchargeables, logos, sites web complets, scripts vidéo, voix off, jingles,
              campagnes sociales et stratégies commerciales — avec une IA entraînée pour les réalités des marchés africains.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STUDIO_TOOLS.map((t) => (
              <div key={t.id} className="card card-hover flex items-start gap-4 p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl" style={{ backgroundColor: t.color + "1e", border: `1px solid ${t.color}40` }}>
                  {t.icon}
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold">{t.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-mut">{t.desc}</p>
                </div>
              </div>
            ))}
            <Link href={user ? "/app/marketplace" : "/register"} className="card card-hover flex items-start gap-4 border-mint/30 bg-mint/5 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint/15 text-xl">🛒</div>
              <div>
                <h3 className="font-display text-sm font-bold">AI Marketplace <span className="chip ml-1 !border-mint/40 !py-0.5 text-[10px] !text-mint">nouveau</span></h3>
                <p className="mt-1 text-xs leading-relaxed text-mut">Vends tes créations et modèles à la communauté : affiches, templates, jingles, sites. Portefeuille FCFA, revenus à chaque vente.</p>
              </div>
            </Link>
          </div>
          <div className="card mt-8 flex flex-wrap items-center justify-between gap-4 border-brand/25 bg-gradient-to-r from-brand/10 via-transparent to-rosea/10 p-6">
            <div>
              <h3 className="font-display text-lg font-extrabold">🌍 AI Africa — l&apos;avantage qui change tout</h3>
              <p className="mt-1 max-w-2xl text-sm text-mut">
                Des conseils pensés pour les commerçants, restaurants, hôtels, artistes et agences du continent :
                WhatsApp Business d&apos;abord, budgets en FCFA, micro-influenceurs locaux, Mobile Money, réalités du terrain.
              </p>
            </div>
            <Link href={appHref} className="btn-soft">Essayer AI Business →</Link>
          </div>
        </div>
      </section>

      {/* PERSONAS + HOW */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <h2 className="font-display text-center text-3xl font-extrabold tracking-tight">Pour qui ? <span className="text-gradient">Pour toi.</span></h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PERSONAS.map((p) => (
            <div key={p.t} className="card card-hover flex items-center gap-4 p-5">
              <span className="text-3xl">{p.icon}</span>
              <div>
                <h3 className="font-display text-sm font-bold">{p.t}</h3>
                <p className="text-xs text-mut">{p.d}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            ["1", "Crée ton compte gratuit", "30 secondes, sans carte bancaire. Choisis ton profil : apprenant, enseignant ou parent."],
            ["2", "Importe ou décris", "Tes cours (texte ou photo) pour apprendre, ton activité pour créer. L'IA structure tout instantanément."],
            ["3", "Progresse et produis", "Révise avec la voix, passe tes examens blancs, génère tes campagnes — et gagne des XP chaque jour."],
          ].map(([n, t, d]) => (
            <div key={n} className="relative pl-14">
              <div className="font-display absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-rosea text-lg font-extrabold text-night">{n}</div>
              <h3 className="font-display font-bold">{t}</h3>
              <p className="mt-1 text-sm text-mut">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="tarifs" className="border-y border-line/60 bg-deep/40">
        <div className="mx-auto max-w-7xl px-4 py-20 md:px-8">
          <div className="mb-10 text-center">
            <span className="chip">💳 Tarifs de lancement</span>
            <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">
              Un prix juste, <span className="text-gradient">en FCFA, sans engagement.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-mut">
              Commence gratuitement. Passe au niveau supérieur quand tu en as besoin — Orange Money, MTN MoMo, Wave ou carte.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {PLAN_ORDER.map((id) => {
              const p = PLANS[id];
              return (
                <div key={id} className={`card relative flex flex-col p-6 ${p.popular ? "border-brand/50 shadow-[0_0_50px_-12px_rgba(245,158,11,0.4)]" : ""}`}>
                  {p.popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-brand to-rosea px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-night">
                      Le plus choisi
                    </span>
                  )}
                  <h3 className="font-display text-lg font-extrabold" style={{ color: p.accent }}>{p.name}</h3>
                  <p className="mt-0.5 text-xs text-mut">{p.tagline}</p>
                  <div className="mt-4">
                    {p.price === null ? (
                      <span className="font-display text-2xl font-extrabold">Sur devis</span>
                    ) : (
                      <>
                        <span className="font-display text-3xl font-extrabold">{p.price === 0 ? "0" : fmtFCFA(p.price).replace(" FCFA", "")}</span>
                        <span className="ml-1 text-xs text-mut">FCFA/mois</span>
                      </>
                    )}
                  </div>
                  <ul className="mt-5 flex-1 space-y-2 text-xs text-mut">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2"><span style={{ color: p.accent }}>✓</span>{f}</li>
                    ))}
                  </ul>
                  <Link href={user ? "/app/abonnement" : "/register"} className={`mt-6 w-full ${p.popular ? "btn-primary" : "btn-ghost"} !py-2.5 text-center`}>
                    {p.price === null ? "Demander un devis" : p.price === 0 ? "Commencer" : "Choisir " + p.name}
                  </Link>
                  {p.price === null && (
                    <a href={SITE_CONTACT.whatsappQuote} target="_blank" rel="noopener noreferrer" className="mt-2 text-center text-[11px] font-semibold text-mint hover:underline">
                      💬 WhatsApp direct : {SITE_CONTACT.phoneDisplay}
                    </a>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-6 text-center text-xs text-mut">
            Prix indicatifs de lancement. Paiements en mode sandbox dans cette version — factures et références générées, agrégateur Mobile Money à brancher pour la production.
          </p>
          <p className="mt-2 text-center text-xs text-mut">
            Une question sur les offres ? Écris-nous sur{" "}
            <a href={SITE_CONTACT.whatsappHello} target="_blank" rel="noopener noreferrer" className="font-bold text-mint hover:underline">
              WhatsApp {SITE_CONTACT.phoneDisplay}
            </a>{" "}
            ou appelle le{" "}
            <a href={SITE_CONTACT.telHref} className="font-bold text-brand hover:underline">{SITE_CONTACT.phoneDisplay}</a>.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-20 md:px-8">
        <h2 className="font-display mb-8 text-center text-3xl font-extrabold tracking-tight">Questions fréquentes</h2>
        <div className="space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} className="card group p-5">
              <summary className="cursor-pointer list-none font-display text-sm font-bold marker:hidden">
                <span className="mr-2 text-brand transition group-open:rotate-90 inline-block">▸</span>
                {f.q}
              </summary>
              <p className="mt-3 pl-5 text-sm leading-relaxed text-mut">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 md:px-8">
        <div className="card relative overflow-hidden border-brand/25 p-10 text-center md:p-16">
          <div className="absolute -top-24 left-1/2 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-ember/20 blur-[100px]" />
          <div className="relative">
            <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
              Prêt à apprendre plus vite<br />et à créer <span className="text-gradient">plus grand</span> ?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-mut">
              Rejoins AFRILEO aujourd&apos;hui. Ton premier cours, ta première affiche et ton premier examen blanc t&apos;attendent — gratuitement.
            </p>
            <Link href={appHref} className="btn-primary mt-7 !px-8 !py-4 !text-base">
              {user ? "Ouvrir mon espace" : "Créer mon compte gratuit"} →
            </Link>
            <p className="mt-4 text-xs text-mut">
              Ou parle à un humain :{" "}
              <a href={SITE_CONTACT.whatsappHello} target="_blank" rel="noopener noreferrer" className="font-bold text-mint hover:underline">
                💬 WhatsApp {SITE_CONTACT.phoneDisplay}
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-line/60 bg-deep/60">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-10 md:px-8">
          <div>
            <Logo />
            <p className="mt-2 max-w-xs text-xs text-mut">La suite IA tout-en-un qui forme, crée et propulse l&apos;Afrique. Studio + Academy, dès 0 FCFA.</p>
          </div>
          <div className="flex gap-10 text-xs text-mut">
            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-snow">Produit</div>
              <a href="#academy" className="block hover:text-snow">Academy</a>
              <a href="#studio" className="block hover:text-snow">Studio</a>
              <a href="#tarifs" className="block hover:text-snow">Tarifs</a>
            </div>
            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-snow">Compte</div>
              <Link href="/login" className="block hover:text-snow">Connexion</Link>
              <Link href="/register" className="block hover:text-snow">Inscription</Link>
              <Link href="/app" className="block hover:text-snow">Mon espace</Link>
            </div>
            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-snow">Contact</div>
              <a href={SITE_CONTACT.telHref} className="block hover:text-snow">📞 {SITE_CONTACT.phoneDisplay}</a>
              <a href={SITE_CONTACT.whatsappHello} target="_blank" rel="noopener noreferrer" className="block font-semibold text-mint hover:underline">💬 WhatsApp direct</a>
              <span className="block text-mut/70">Devis écoles & agences · Abidjan</span>
            </div>
          </div>
          <div className="text-xs text-mut">
            <div>© 2026 AFRILEO AI — Tous droits réservés.</div>
            <div className="mt-1">Fait avec ❤️ pour l&apos;Afrique · Next.js · PostgreSQL · Gemini-ready</div>
          </div>
        </div>
      </footer>
    </div>
  );
}