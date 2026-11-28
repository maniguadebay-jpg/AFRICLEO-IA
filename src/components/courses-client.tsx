"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Empty, Markdown, Spinner } from "@/components/ui";
import { LEVELS, getPlan } from "@/lib/plans";
import { cn, timeAgoFr } from "@/lib/utils";
import { OFFLINE_COURSES_KEY, type OfflineCoursePack } from "@/components/course-actions";

type CourseRow = { id: string; title: string; subject: string; level: string; sourceKind: string; createdAt: string; cards: number };

const SAMPLE_TEMPLATES = [
  {
    badge: "🎒 Collège (4e)",
    title: "Les fractions et priorités opératoires",
    subject: "Mathématiques",
    level: "college",
    text: "Une fraction est le quotient de deux nombres entiers a/b avec b non nul. Pour additionner deux fractions de même dénominateur, on additionne les numérateurs et on conserve le dénominateur. Pour multiplier deux fractions, on multiplie les numérateurs entre eux et les dénominateurs entre eux. La priorité opératoire impose d'effectuer les parenthèses d'abord, puis les multiplications et divisions, et enfin les additions et soustractions.",
  },
  {
    badge: "🏫 Lycée (Terminale)",
    title: "La respiration cellulaire et l'ATP",
    subject: "SVT",
    level: "lycee",
    text: "La respiration cellulaire est la dégradation complète du glucose en présence de dioxygène pour produire de l'ATP. La glycolyse se déroule dans le hyaloplasme et transforme le glucose en pyruvate. Le cycle de Krebs a lieu dans la matrice mitochondriale et libère du CO2. La chaîne respiratoire est située dans la membrane interne des mitochondries et produit la majorité de l'ATP cellulaire.",
  },
  {
    badge: "🎓 Université",
    title: "Droit des affaires OHADA — Les sociétés commerciales",
    subject: "Économie",
    level: "universite",
    text: "L'Acte uniforme OHADA régit les sociétés commerciales dans 17 États africains. La SARL est une société dans laquelle les associés ne sont responsables des dettes sociales qu'à concurrence de leurs apports. La SAS offre une grande souplesse statutaire pour les startups et investisseurs. Le RCCM est le Registre du Commerce et du Crédit Mobilier qui confère la personnalité morale à la société dès son immatriculation.",
  },
  {
    badge: "💼 Professionnel",
    title: "Marketing WhatsApp & Mobile Money en Afrique",
    subject: "Économie",
    level: "pro",
    text: "Le commerce conversationnel repose sur un tunnel court entre découverte sociale et messagerie instantanée. Le taux de conversion dépend de la rapidité de réponse (moins de 10 minutes) et de la clarté du catalogue WhatsApp Business. L'encaissement par Orange Money, MTN MoMo et Wave réduit les abandons de panier. La relance segmentée par listes de diffusion augmente la valeur vie client.",
  },
];

function getOfflinePacks(): OfflineCoursePack[] {
  try {
    const raw = localStorage.getItem(OFFLINE_COURSES_KEY);
    return raw ? (JSON.parse(raw) as OfflineCoursePack[]) : [];
  } catch {
    return [];
  }
}

export default function CoursesClient({ plan, defaultLevel }: { plan: string; defaultLevel: string }) {
  const router = useRouter();
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"cloud" | "offline">("cloud");
  const [offlineRead, setOfflineRead] = useState<OfflineCoursePack | null>(null);
  const [offlineTick, setOfflineTick] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [level, setLevel] = useState(defaultLevel);
  const [sourceText, setSourceText] = useState("");
  const [image, setImage] = useState<{ mimeType: string; data: string; preview: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quotaHit, setQuotaHit] = useState(false);
  const limits = getPlan(plan).limits;

  const offlineCourses = useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      return () => window.removeEventListener("storage", cb);
    },
    () => {
      void offlineTick;
      return JSON.stringify(getOfflinePacks());
    },
    () => "[]"
  );
  const parsedOffline: OfflineCoursePack[] = JSON.parse(offlineCourses);

  useEffect(() => {
    let active = true;
    fetch("/api/courses")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (active && ok) setCourses(data.courses);
      })
      .catch(() => {
        if (active) setTab("offline");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choisis une image (photo de la page du cours).");
      return;
    }
    if (file.size > 2_000_000) {
      setError("Photo trop lourde (max 2 Mo).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      const base64 = url.split(",")[1] ?? "";
      setImage({ mimeType: file.type, data: base64, preview: url });
      if (!title.trim()) setTitle("Cours photographié — " + new Date().toLocaleDateString("fr-FR"));
      setError(null);
    };
    reader.readAsDataURL(file);
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setQuotaHit(false);
    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subject,
          level,
          sourceText,
          image: image ? { mimeType: image.mimeType, data: image.data } : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erreur.");
        setQuotaHit(Boolean(data.quota));
        setBusy(false);
        return;
      }
      router.push(`/app/cours/${data.id}`);
    } catch {
      setError("Réseau indisponible.");
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Supprimer ce cours, ses fiches et ses examens ?")) return;
    await fetch(`/api/courses/${id}`, { method: "DELETE" });
    setCourses((c) => c.filter((x) => x.id !== id));
  }

  function removeOffline(id: string) {
    const next = parsedOffline.filter((x) => x.id !== id);
    localStorage.setItem(OFFLINE_COURSES_KEY, JSON.stringify(next));
    if (offlineRead?.id === id) setOfflineRead(null);
    setOfflineTick((t) => t + 1);
  }

  return (
    <div className="anim">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("cloud");
              setOfflineRead(null);
            }}
            className={cn(
              "rounded-xl px-3.5 py-2 text-xs font-bold transition",
              tab === "cloud" ? "bg-brand/15 text-brand shadow-[inset_0_0_0_1px_rgba(245,158,11,0.4)]" : "border border-line text-mut hover:bg-white/[0.04]"
            )}
          >
            📚 Bibliothèque ({courses.length}/{limits.coursesTotal})
          </button>
          <button
            type="button"
            onClick={() => setTab("offline")}
            className={cn(
              "rounded-xl px-3.5 py-2 text-xs font-bold transition",
              tab === "offline" ? "bg-cyana/15 text-cyana shadow-[inset_0_0_0_1px_rgba(34,211,238,0.4)]" : "border border-line text-mut hover:bg-white/[0.04]"
            )}
          >
            📴 Hors-ligne ({parsedOffline.length})
          </button>
        </div>
        <button onClick={() => setShowForm((s) => !s)} className="btn-primary !py-2.5">
          {showForm ? "✕ Fermer" : "＋ Importer / Photo vers cours"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={create} className="card anim mb-6 border-brand/25 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold">📸 Photo vers cours & Import IA</h2>
              <p className="mt-0.5 text-xs text-mut">
                Photographie ton cahier ou colle ton cours : AFRILEO génère la leçon interactive, les fiches mémoire et le quiz.
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-mut mr-1">Exemples 1-clic :</span>
            {SAMPLE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.badge}
                type="button"
                onClick={() => {
                  setTitle(tpl.title);
                  setSubject(tpl.subject);
                  setLevel(tpl.level);
                  setSourceText(tpl.text);
                }}
                className="chip cursor-pointer !py-0.5 text-[10px] transition hover:!border-brand/50 hover:!text-brand"
              >
                {tpl.badge}
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <label className="label">Titre du cours *</label>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. La photosynthèse — chapitre 3" required minLength={3} />
            </div>
            <div>
              <label className="label">Niveau</label>
              <select className="input" value={level} onChange={(e) => setLevel(e.target.value)}>
                {Object.entries(LEVELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Matière (auto-détectée si vide)</label>
              <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Ex. SVT, Maths, Droit…" />
            </div>
            <div className="md:col-span-2">
              <label className="label">📷 Photo vers cours (caméra ou galerie)</label>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="btn-soft cursor-pointer !py-2.5 text-xs">
                  📸 Prendre en photo
                  <input type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
                </label>
                <label className="btn-ghost cursor-pointer !py-2.5 text-xs">
                  🖼 Importer une image
                  <input type="file" accept="image/*" className="hidden" onChange={onFile} />
                </label>
                {image && (
                  <span className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image.preview} alt="Aperçu du cours" className="h-11 w-11 rounded-lg border border-line object-cover" />
                    <button type="button" onClick={() => setImage(null)} className="text-xs text-mut hover:text-rose-300">
                      Retirer
                    </button>
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="mt-4">
            <label className="label">Texte du cours (colle ta leçon ou tes notes)</label>
            <textarea
              className="input min-h-36 resize-y"
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Colle le texte de ton cours, tes notes ou clique sur un exemple ci-dessus. Avec une photo + GEMINI_API_KEY, l'IA transcrit directement l'image."
            />
          </div>
          {error && (
            <div className="mt-3 rounded-xl border border-rosea/40 bg-rosea/10 px-4 py-2.5 text-sm text-rose-300">
              {error}{" "}
              {quotaHit && (
                <Link href="/app/abonnement" className="font-bold underline">
                  Passer au plan supérieur →
                </Link>
              )}
            </div>
          )}
          <div className="mt-4 flex items-center gap-3">
            <button type="submit" disabled={busy} className="btn-primary">
              {busy ? (
                <>
                  <Spinner className="border-night/30 border-t-night" /> Génération de la leçon…
                </>
              ) : (
                "⚡ Générer ma leçon interactive"
              )}
            </button>
            <span className="text-xs text-mut">+20 XP</span>
          </div>
        </form>
      )}

      {tab === "offline" ? (
        offlineRead ? (
          <div className="anim">
            <button type="button" onClick={() => setOfflineRead(null)} className="text-xs font-semibold text-mut hover:text-cyana">
              ← Retour aux cours hors-ligne
            </button>
            <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_280px]">
              <div className="card p-6 md:p-8">
                <span className="chip !border-cyana/40 !text-cyana mb-4">📴 Lecture hors-ligne garantie</span>
                <Markdown content={offlineRead.content} />
              </div>
              <div className="card h-fit p-5">
                <h3 className="font-display mb-3 text-sm font-bold">🧠 Fiches embarquées ({offlineRead.cards.length})</h3>
                <div className="space-y-2">
                  {offlineRead.cards.map((c, i) => (
                    <details key={i} className="rounded-xl border border-line bg-white/[0.02] px-3 py-2.5">
                      <summary className="cursor-pointer list-none text-xs font-semibold">{c.front}</summary>
                      <p className="mt-2 border-t border-line/60 pt-2 text-xs text-mut">{c.back}</p>
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : parsedOffline.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {parsedOffline.map((c) => (
              <div key={c.id} className="card card-hover flex flex-col border-cyana/25 p-5">
                <div className="flex items-center justify-between">
                  <span className="chip !border-cyana/40 !py-0.5 text-[10px] !text-cyana">📴 Hors-ligne</span>
                  <button type="button" onClick={() => removeOffline(c.id)} className="text-xs text-mut hover:text-rose-300" title="Retirer de l'appareil">
                    🗑
                  </button>
                </div>
                <button type="button" onClick={() => setOfflineRead(c)} className="mt-3 flex-1 text-left">
                  <h3 className="font-display font-bold leading-snug hover:text-cyana">{c.title}</h3>
                  <p className="mt-1 text-xs text-mut">
                    {c.subject} · {LEVELS[c.level] ?? c.level} · {c.cards.length} fiches
                  </p>
                </button>
                <button type="button" onClick={() => setOfflineRead(c)} className="btn-ghost mt-4 w-full !py-2 text-xs">
                  Lire sans connexion →
                </button>
              </div>
            ))}
          </div>
        ) : (
          <Empty
            icon="📴"
            title="Aucun cours enregistré sur cet appareil"
            desc="Ouvre n'importe quel cours de ta bibliothèque et clique sur « 📴 Télécharger hors-ligne » pour pouvoir le réviser même sans connexion internet."
          >
            <button type="button" onClick={() => setTab("cloud")} className="btn-primary mt-2">
              Voir ma bibliothèque
            </button>
          </Empty>
        )
      ) : loading ? (
        <div className="card flex items-center justify-center gap-2 p-14 text-sm text-mut">
          <Spinner /> Chargement de ta bibliothèque…
        </div>
      ) : courses.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <div key={c.id} className="card card-hover group relative flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <span className="chip !py-0.5 text-[10px]">{c.sourceKind === "photo" ? "📷 Photo" : c.sourceKind === "text" ? "📄 Texte" : "✨ IA"}</span>
                <button onClick={() => remove(c.id)} className="text-xs text-mut opacity-0 transition hover:text-rose-300 group-hover:opacity-100" title="Supprimer">
                  🗑
                </button>
              </div>
              <Link href={`/app/cours/${c.id}`} className="mt-3 flex-1">
                <h3 className="font-display font-bold leading-snug transition group-hover:text-brand">{c.title}</h3>
                <p className="mt-1 text-xs text-mut">
                  {c.subject} · {LEVELS[c.level] ?? c.level} · {timeAgoFr(c.createdAt)}
                </p>
              </Link>
              <div className="mt-4 flex items-center justify-between border-t border-line/60 pt-3 text-xs">
                <span className="text-mut">🧠 {c.cards} fiches</span>
                <Link href={`/app/cours/${c.id}`} className="font-semibold text-brand hover:underline">
                  Ouvrir →
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty
          icon="📚"
          title="Ta bibliothèque est vide"
          desc="Importe ton premier cours (texte ou photo) : AFRILEO le transforme en leçon interactive avec fiches mémoire et examen blanc."
        >
          <button onClick={() => setShowForm(true)} className="btn-primary mt-2">
            Importer mon premier cours
          </button>
        </Empty>
      )}
    </div>
  );
}