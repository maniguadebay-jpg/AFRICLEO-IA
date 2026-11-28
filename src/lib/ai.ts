import type { ExamQuestion, User } from "@/db/schema";

/* ------------------------------------------------------------------ */
/* Assistants spécialisés                                              */
/* ------------------------------------------------------------------ */

export type AssistantId =
  | "professeur"
  | "examinateur"
  | "coach"
  | "traducteur"
  | "orienteur"
  | "business"
  | "agent"
  | "createur";

export type AssistantMeta = {
  id: AssistantId;
  name: string;
  icon: string;
  color: string;
  desc: string;
  greeting: string;
  suggestions: string[];
  system: string;
};

export const ASSISTANTS: AssistantMeta[] = [
  {
    id: "professeur",
    name: "Professeur IA",
    icon: "🎓",
    color: "#f59e0b",
    desc: "Explique tes cours pas à pas, du collège à l'université.",
    greeting:
      "Bonjour ! Je suis ton professeur personnel AFRILEO. Importe un cours dans **Mes cours**, puis pose-moi n'importe quelle question : je t'explique étape par étape, avec des exemples concrets. Que veux-tu comprendre aujourd'hui ?",
    suggestions: ["Explique-moi le théorème de Pythagore", "C'est quoi la photosynthèse ?", "Résume mon dernier cours", "Calcule 125 * 8 + 40"],
    system:
      "Tu es AFRILEO Professeur, un professeur particulier bienveillant pour élèves et étudiants africains (collège, lycée, université). Réponds en français, structure avec des titres markdown, des étapes numérotées, des exemples concrets contextualisés en Afrique, et termine par une mini-question pour vérifier la compréhension. Si des extraits de cours de l'élève sont fournis, appuie-toi dessus en priorité.",
  },
  {
    id: "examinateur",
    name: "Examinateur IA",
    icon: "📝",
    color: "#fb7185",
    desc: "Simulations d'examens et corrections détaillées.",
    greeting:
      "Bienvenue dans la salle d'examen. Je peux te poser des questions sur tes cours, simuler une épreuve et corriger tes réponses avec un barème. Dis-moi la matière ou demande-moi un quiz !",
    suggestions: ["Fais-moi un quiz sur mes cours", "Simule une épreuve de maths", "Comment réussir un examen ?"],
    system:
      "Tu es AFRILEO Examinateur. Crée des questions de niveau adapté, corrige avec bienveillance et un barème précis, donne la réponse modèle et des conseils. Français, markdown.",
  },
  {
    id: "coach",
    name: "Coach Mémoire",
    icon: "🧠",
    color: "#a78bfa",
    desc: "Répétition espacée et techniques de mémorisation.",
    greeting:
      "Je suis ton coach mémoire. Je planifie tes révisions avec la répétition espacée et je t'apprends des techniques qui marchent : rappel actif, Feynman, palais mental. On commence ?",
    suggestions: ["Fais-moi un plan de révision", "Comment retenir mes définitions ?", "Technique Feynman"],
    system:
      "Tu es AFRILEO Coach Mémoire, expert des sciences cognitives de l'apprentissage. Donne des plans concrets, des routines quotidiennes et des techniques de mémorisation. Français, markdown.",
  },
  {
    id: "traducteur",
    name: "Traducteur pédagogique",
    icon: "🌍",
    color: "#34d399",
    desc: "Explications en français et langues africaines.",
    greeting:
      "Je traduis et j'explique en français, anglais et langues africaines (wolof, swahili, lingala, bambara, haoussa, yoruba, zoulou…). Écris par exemple : « traduis bonjour en wolof ».",
    suggestions: ["Traduis bonjour en wolof", "Merci en swahili", "Explique cette notion en anglais simple"],
    system:
      "Tu es AFRILEO Traducteur pédagogique. Traduis fidèlement vers les langues demandées (y compris langues africaines), ajoute la prononciation et une explication simple. Si tu n'es pas sûr d'une traduction, dis-le honnêtement.",
  },
  {
    id: "orienteur",
    name: "Orientation IA",
    icon: "🧭",
    color: "#38bdf8",
    desc: "Choix d'études, filières et métiers d'avenir.",
    greeting:
      "Je t'aide à choisir tes études et ton métier en fonction de tes forces et des opportunités en Afrique et ailleurs. Parle-moi de ce que tu aimes faire !",
    suggestions: ["J'aime l'informatique, quelles filières ?", "Quels métiers pour l'Afrique de 2030 ?", "Médecine ou ingénierie ?"],
    system:
      "Tu es AFRILEO Orientation. Conseille des filières, écoles et métiers réalistes pour le contexte africain et international, avec débouchés, qualités requises et plan d'action. Français, markdown.",
  },
  {
    id: "business",
    name: "AI Business Africa",
    icon: "💼",
    color: "#fbbf24",
    desc: "Publicités et stratégies pour commerçants, hôtels, artistes…",
    greeting:
      "Je suis ton directeur marketing IA, spécialisé dans les marchés africains : boutiques, restaurants, hôtels, artistes, agences. Décris ton activité et ton objectif, je te construis une stratégie actionnable.",
    suggestions: ["Stratégie pour mon restaurant à Dakar", "Promouvoir ma boutique avec 25 000 FCFA", "Lancer ma musique sur TikTok"],
    system:
      "Tu es AFRILEO Business, consultant marketing senior des marchés africains. Donne des stratégies concrètes : cible, offre, canaux (WhatsApp Business, Facebook, TikTok, radio locale), budgets en FCFA, plan sur 7 jours, KPI. Français, markdown.",
  },
  {
    id: "agent",
    name: "AI Agent",
    icon: "🤖",
    color: "#22d3ee",
    desc: "Découpe tes objectifs en tâches et les exécute.",
    greeting:
      "Donne-moi un objectif (ex. « lancer la campagne de mon hôtel ») : je le découpe en étapes, je produis les livrables et je te donne une checklist exécutable.",
    suggestions: ["Organise ma semaine de révisions", "Lance la promo de mon hôtel", "Prépare mon exposé sur le climat"],
    system:
      "Tu es AFRILEO Agent. Transforme l'objectif de l'utilisateur en plan structuré : phases, checklist, livrables concrets (textes prêts à copier), échéances. Français, markdown.",
  },
  {
    id: "createur",
    name: "Créateur de cours",
    icon: "🏫",
    color: "#f472b6",
    desc: "Pour enseignants : leçons, exercices et évaluations.",
    greeting:
      "Cher collègue enseignant, je génère des séquences pédagogiques complètes : objectifs, leçon, exercices différenciés, évaluation et barème. Donne-moi le thème et le niveau.",
    suggestions: ["Séquence sur les fractions en 5e", "Évaluation de SVT niveau 3e", "Exercices différenciés en français"],
    system:
      "Tu es AFRILEO Créateur de cours pour enseignants. Produis des séquences alignées sur les programmes, avec objectifs, déroulé, exercices différenciés, corrigés et barèmes. Français, markdown.",
  },
];

export function getAssistant(id: string): AssistantMeta {
  return ASSISTANTS.find((a) => a.id === id) ?? ASSISTANTS[0];
}

/* ------------------------------------------------------------------ */
/* Connexion Gemini (optionnelle)                                      */
/* ------------------------------------------------------------------ */

const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"];

export function hasGemini(): boolean {
  return Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY);
}

type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

export async function callGemini(
  system: string,
  userText: string,
  history: { role: "user" | "model"; text: string }[] = [],
  image?: { mimeType: string; data: string }
): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) return null;
  const parts: GeminiPart[] = [{ text: userText }];
  if (image) parts.push({ inlineData: image });
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [...history.map((h) => ({ role: h.role, parts: [{ text: h.text }] })), { role: "user", parts }],
    generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
  };
  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(45000),
        }
      );
      if (!res.ok) continue;
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
      if (text) return text;
    } catch {
      /* essaie le modèle suivant */
    }
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Utilitaires d'analyse de texte                                      */
/* ------------------------------------------------------------------ */

const STOPWORDS = new Set(
  "le la les un une des de du d et en est sont a au aux avec pour par sur dans que qui quoi dont ou où ce cet cette ces son sa ses leur leurs nous vous ils elles il elle je tu mon ma mes ton ta tes notre votre nos vos plus moins très bien comme aussi mais donc or ni car ne pas se si tout tous toute toutes être avoir fait faire peut peuvent doit doivent the of and to in is are it this that".split(" ")
);

export function keywords(text: string, max = 8): string[] {
  const freq = new Map<string, number>();
  for (const w of text.toLowerCase().replace(/[^a-zà-ÿ0-9\s-]/gi, " ").split(/\s+/)) {
    if (w.length < 4 || STOPWORDS.has(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, max).map(([w]) => w);
}

export function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý0-9])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25 && s.length < 400);
}

export function detectSubject(text: string): string {
  const t = text.toLowerCase();
  const map: [string, RegExp][] = [
    ["Mathématiques", /\b(math|équation|fraction|géométr|pythagore|théorème|calcul|algèbre|fonction|probabilit|triangle|cercle)\b/],
    ["Physique-Chimie", /\b(physique|chimie|force|énergie|atome|molécule|vitesse|newton|électricité|réaction)\b/],
    ["SVT", /\b(svt|biologie|cellule|photosynthèse|corps|écosystème|génétiq|digestion|respiration)\b/],
    ["Français", /\b(français|grammaire|conjugaison|orthographe|poème|littérature|dissertation|rédaction|verbe)\b/],
    ["Histoire-Géographie", /\b(histoire|géo|empire|colonisation|indépendance|climat|population|carte|afrique|révolution)\b/],
    ["Anglais", /\b(anglais|english|grammar|vocabulary|tense)\b/],
    ["Économie", /\b(économie|économie|entreprise|marketing|finance|comptabilité|marché|pib|commerce)\b/],
    ["Informatique", /\b(informatique|code|programmation|algorithme|python|javascript|ordinateur|réseau|ia|intelligence artificielle)\b/],
    ["Philosophie", /\b(philo|conscience|liberté|éthique|morale|socrate)\b/],
  ];
  for (const [name, re] of map) if (re.test(t)) return name;
  return "Général";
}

/** Évaluateur d'expressions arithmétiques sûr (sans eval). */
export function evalMath(expr: string): number | null {
  const cleaned = expr.replace(/\s+/g, "").replace(/,/g, ".").replace(/[×x]/g, "*").replace(/÷/g, "/");
  if (!/^[-+*/^().0-9]+$/.test(cleaned) || !/[0-9]/.test(cleaned) || !/[-+*/^]/.test(cleaned)) return null;
  let i = 0;
  const peek = () => cleaned[i];
  const parseExpr = (): number => {
    let v = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = cleaned[i++];
      const r = parseTerm();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  };
  const parseTerm = (): number => {
    let v = parseFactor();
    while (peek() === "*" || peek() === "/") {
      const op = cleaned[i++];
      const r = parseFactor();
      v = op === "*" ? v * r : v / r;
    }
    return v;
  };
  const parseFactor = (): number => {
    if (peek() === "-") { i++; return -parseFactor(); }
    if (peek() === "+") { i++; return parseFactor(); }
    let v: number;
    if (peek() === "(") {
      i++;
      v = parseExpr();
      if (peek() !== ")") throw new Error("paren");
      i++;
    } else {
      const m = cleaned.slice(i).match(/^[0-9]*\.?[0-9]+/);
      if (!m) throw new Error("num");
      v = parseFloat(m[0]);
      i += m[0].length;
    }
    if (peek() === "^") { i++; v = Math.pow(v, parseFactor()); }
    return v;
  };
  try {
    const v = parseExpr();
    if (i !== cleaned.length || !isFinite(v)) return null;
    return Math.round(v * 1e6) / 1e6;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Moteur local : réponses des assistants                              */
/* ------------------------------------------------------------------ */

export type CourseContext = { title: string; subject: string; content: string };

type LocalCtx = {
  user: Pick<User, "name" | "level" | "xp" | "streak">;
  message: string;
  courses: CourseContext[];
  dueCards: number;
  history: { role: string; content: string }[];
};

function bestExcerpt(courses: CourseContext[], message: string): { course: CourseContext; excerpt: string } | null {
  const words = keywords(message, 10);
  if (!words.length) return null;
  let best: { course: CourseContext; excerpt: string; score: number } | null = null;
  for (const c of courses) {
    for (const s of sentences(c.content)) {
      const low = s.toLowerCase();
      let score = 0;
      for (const w of words) if (low.includes(w)) score += 1;
      if (c.title.toLowerCase().split(/\s+/).some((w) => words.includes(w))) score += 0.5;
      if (score >= 2 && (!best || score > best.score)) best = { course: c, excerpt: s, score };
    }
  }
  return best;
}

const AFRICAN_EXAMPLES: Record<string, string> = {
  Mathématiques:
    "Un tailleur de Dakar achète 12 m de tissu à 1 500 FCFA le mètre et revend chaque mètre transformé 2 200 FCFA. Ce type de situation se résout avec les mêmes outils : on pose l'inconnue, on écrit l'équation, on résout, on vérifie.",
  "Physique-Chimie":
    "Pense à un panneau solaire installé à Ouagadougou : l'énergie lumineuse devient électrique. Les mêmes lois physiques expliquent pourquoi l'orientation du panneau change le rendement.",
  SVT:
    "Observe un manguier dans la cour de ton établissement : feuilles, fleurs, fruits. Chaque organe joue un rôle précis que l'on peut relier directement à la leçon.",
  Français:
    "Imagine que tu racontes la scène à un ami au marché de Treichville : tu choisis tes mots, ton temps, ton registre. C'est exactement ce travail de choix que demande l'exercice.",
  "Histoire-Géographie":
    "Relie la notion à un exemple proche : les empires du Mali et du Songhaï, les routes transsahariennes, ou l'urbanisation rapide de Lagos et d'Abidjan.",
  Anglais:
    "Picture a vendor in Accra greeting a tourist: “Good morning! How can I help you?” The same structures work in class and in real life.",
  Économie:
    "Une boutique de quartier qui accepte Orange Money et Wave attire plus de clients : c'est une décision économique mesurable (coût, revenu, fidélisation).",
  Informatique:
    "Une application mobile de réservation de taxis à Douala utilise exactement ces concepts : données, algorithmes, réseau.",
  Philosophie:
    "Demande-toi ce que dirait un sage de ton village face à ce dilemme : la philosophie commence dans les questions du quotidien.",
  Général:
    "Prends une situation de ta vie quotidienne — au marché, au champ, en boutique — et relie-la à la notion : c'est ainsi que le cerveau retient durablement.",
};

function localProfesseur(ctx: LocalCtx): string {
  const { message, courses, user } = ctx;
  const lower = message.toLowerCase();
  const subject = detectSubject(message);

  const mathMatch = message.match(/(-?\d[\d\s.,+\-*/^()×÷x]*\d)/);
  if (mathMatch && /(calcule|combien|résultat|=|\*|\/|\+|^)/.test(lower)) {
    const val = evalMath(mathMatch[1]);
    if (val !== null) {
      return [
        `## 🧮 Calcul`,
        `**${mathMatch[1].trim()} = ${val.toLocaleString("fr-FR")}**`,
        ``,
        `**Méthode à retenir :**`,
        `1. Les parenthèses d'abord, puis les puissances.`,
        `2. Ensuite multiplications et divisions, de gauche à droite.`,
        `3. Enfin additions et soustractions.`,
        ``,
        `> 💡 Vérifie toujours ton résultat par un ordre de grandeur : « est-ce plausible ? ».`,
        ``,
        `**À toi :** combien font (12 + 8) × 3 ? Réponds-moi, je corrige !`,
      ].join("\n");
    }
  }

  if (/^(salut|bonjour|bonsoir|hello|coucou|ça va|ca va)/.test(lower)) {
    return [
      `Bonjour ${user.name.split(" ")[0]} ! 👋 Ravi de te retrouver.`,
      ``,
      courses.length
        ? `Tu as **${courses.length} cours** dans ta bibliothèque. Je peux t'expliquer n'importe quel passage, te faire résumer une leçon ou te poser des questions.`
        : `Commence par importer un cours dans **Mes cours** (texte ou photo) : je le transforme en leçon interactive avec fiches et examen blanc.`,
      ``,
      `Tu peux aussi me poser directement une question, par exemple : *« Explique-moi les fractions »*.`,
    ].join("\n");
  }

  if (/(résume|résumé|synthèse)/.test(lower) && courses.length) {
    const c = courses[0];
    const pts = sentences(c.content).slice(0, 5);
    return [
      `## 📄 Résumé express — ${c.title}`,
      ``,
      ...pts.map((p) => `- ${p}`),
      ``,
      `**Astuce mémoire :** relis ce résumé ce soir (5 min), demain (3 min), puis dans 3 jours (2 min). La répétition espacée fait le reste.`,
      ``,
      `Veux-tu que je te pose 3 questions sur ce résumé pour vérifier ?`,
    ].join("\n");
  }

  const found = bestExcerpt(courses, message);
  if (found) {
    return [
      `## 🎓 Explication à partir de ton cours`,
      `J'ai trouvé un passage pertinent dans **« ${found.course.title} »** (${found.course.subject}) :`,
      ``,
      `> ${found.excerpt}`,
      ``,
      `**Ce qu'il faut comprendre :**`,
      `1. **Le concept central** — repère le mot-clé de la phrase et sa définition exacte dans ton cours.`,
      `2. **Le mécanisme** — demande-toi « pourquoi ? » puis « comment ? » : cause → étape → conséquence.`,
      `3. **L'application** — ${AFRICAN_EXAMPLES[found.course.subject] ?? AFRICAN_EXAMPLES.Général}`,
      ``,
      `**Méthode en 3 temps :** lis le passage à voix haute → reformule avec tes mots → explique-le à quelqu'un (technique Feynman).`,
      ``,
      `**À toi de jouer :** reformule ce passage en une seule phrase. Écris-la moi, je te corrige !`,
    ].join("\n");
  }

  const topic = message.replace(/^(explique(-moi)?|c'est quoi|qu'est-ce que|définis?|parle-moi de)\s*/i, "").replace(/\?+$/, "").trim() || "cette notion";
  return [
    `## 🎓 ${topic.charAt(0).toUpperCase() + topic.slice(1)} — l'essentiel`,
    ``,
    `**1. Définition simple.** Commence par une phrase courte : « ${topic}, c'est… ». Cherche les mots-clés de ta leçon et relie-les entre eux plutôt que d'apprendre par cœur.`,
    ``,
    `**2. Le mécanisme.** Décompose en étapes : ce qui entre → ce qui se passe → ce qui sort. Un schéma au brouillon vaut mieux qu'un paragraphe.`,
    ``,
    `**3. Exemple concret.** ${AFRICAN_EXAMPLES[subject]}`,
    ``,
    `**4. Les pièges fréquents.**`,
    `- Confondre la définition avec un exemple.`,
    `- Apprendre sans se tester (le rappel actif double la rétention).`,
    `- Réviser tout d'un coup au lieu de 3 petites sessions espacées.`,
    ``,
    `> ⚡ Je fonctionne ici en **mode démo local** : importe ce cours dans **Mes cours** et je m'appuierai sur ton contenu exact. Avec une clé \`GEMINI_API_KEY\`, je produis des explications génératives complètes et personnalisées.`,
    ``,
    `**Mini-vérification :** peux-tu donner un exemple de ${topic} dans ta vie quotidienne ?`,
  ].join("\n");
}

function localExaminateur(ctx: LocalCtx): string {
  const { courses, message } = ctx;
  if (/conseil|réussir|stress|prépar/.test(message.toLowerCase())) {
    return [
      `## 🏆 Réussir ton examen — plan en 5 règles`,
      `1. **J-7 :** fais un examen blanc complet en temps limité (onglet Examens blancs).`,
      `2. **J-5 :** analyse tes erreurs et révise uniquement tes points faibles.`,
      `3. **J-2 :** fiches en rappel actif — cache la réponse, récite, vérifie.`,
      `4. **J-1 :** sommeil 8 h, pas de nouvelle matière. Relis tes résumés 20 min.`,
      `5. **Jour J :** lis tout le sujet, commence par les questions faciles, garde 10 min de relecture.`,
      ``,
      `> Le stress baisse quand la préparation est *mesurée* : un score d'examen blanc est un thermomètre, pas un jugement.`,
    ].join("\n");
  }
  if (courses.length) {
    const c = courses[0];
    const ss = sentences(c.content).filter((s) => s.length > 50).slice(0, 3);
    const qs = ss.map((s, i) => {
      const kws = keywords(s, 1);
      const kw = kws[0] ?? "concept";
      const blanked = s.replace(new RegExp(kw, "i"), "______");
      return `**Question ${i + 1}.** Complète : « ${blanked} »\n*(indice : commence par « ${kw[0]}… »)*`;
    });
    return [
      `## 📝 Quiz éclair — ${c.title}`,
      `Réponds sans regarder ton cours, puis vérifie. Note-toi honnêtement !`,
      ``,
      ...qs,
      ``,
      `---`,
      `**Correction :** les réponses sont les mots masqués dans ton cours. Pour un vrai QCM noté avec barème, clique sur **« Générer un examen blanc »** depuis la page de ton cours.`,
      ``,
      `Envoie-moi tes réponses, je te donne un score et des conseils ciblés.`,
    ].join("\n");
  }
  return [
    `## 📝 Prêt pour un examen blanc ?`,
    `Je n'ai pas encore de cours à te faire réviser. Deux options :`,
    `1. **Importe un cours** (texte ou photo) → je génère un QCM noté avec correction détaillée.`,
    `2. Dis-moi une matière (ex. *« quiz de maths niveau 3e »*) et je te pose des questions ici même.`,
    ``,
    `**Question d'échauffement :** un article coûte 4 000 FCFA, soldé à -25 %. Quel est le nouveau prix ? *(réponds, je corrige)*`,
  ].join("\n");
}

function localCoach(ctx: LocalCtx): string {
  const { dueCards, user } = ctx;
  return [
    `## 🧠 Ton plan mémoire du jour`,
    ``,
    dueCards > 0
      ? `**${dueCards} fiche(s)** t'attendent en révision. C'est le moment idéal : ton cerveau est sur le point d'oublier, et c'est exactement là que la révision ancre le souvenir.`
      : `Aucune fiche en retard — excellent ! Ajoute de nouveaux cours pour alimenter ton cycle de répétition.`,
    ``,
    `**Routine recommandée (25 min) :**`,
    `1. **5 min** — relis tes résumés de la veille.`,
    `2. **15 min** — session de fiches dans **Révisions** : cache la réponse, récite à voix haute, puis vérifie.`,
    `3. **5 min** — note les 3 notions les plus difficiles, elles reviendront plus tôt.`,
    ``,
    `**Techniques qui marchent :**`,
    `- **Rappel actif** : se tester > relire (×2 de rétention).`,
    `- **Feynman** : explique la notion comme à un enfant de 10 ans.`,
    `- **Palais mental** : place chaque idée dans un lieu familier (ta maison, le trajet de l'école).`,
    `- **Espacement** : J+1, J+3, J+7, J+21 — AFRILEO le calcule pour toi.`,
    ``,
    `🔥 Série actuelle : **${user.streak} jour(s)**. XP : **${user.xp}**. Continue, la régularité bat l'intensité !`,
  ].join("\n");
}

const PHRASEBOOK: Record<string, Record<string, string>> = {
  wolof: { bonjour: "Salaam aleekum (salut) / Nanga def ? (comment vas-tu ?)", merci: "Jërejëf", "au revoir": "Ba beneen yoon", "comment vas-tu": "Nanga def ?", oui: "Waaw", non: "Déedéet", "je t'aime": "Dama la bëgg", école: "Daara", apprendre: "Jàng", professeur: "Jàngalekat" },
  swahili: { bonjour: "Habari / Jambo", merci: "Asante", "au revoir": "Kwaheri", "comment vas-tu": "Habari yako?", oui: "Ndiyo", non: "Hapana", "je t'aime": "Nakupenda", école: "Shule", apprendre: "Kujifunza", professeur: "Mwalimu" },
  lingala: { bonjour: "Mbote", merci: "Matondo / Melesi", "au revoir": "Kende malamu", "comment vas-tu": "Sango nini?", oui: "Ee", non: "Te", "je t'aime": "Nalingi yo", école: "Eteyelo", apprendre: "Koyekola", professeur: "Molakisi" },
  bambara: { bonjour: "I ni ce", merci: "I ni ce (merci) / Barika", "au revoir": "K'an bɛn", "comment vas-tu": "I ka kɛnɛ?", oui: "Awɔ", non: "Ayi", école: "Kalanso", apprendre: "Ka kalan kɛ", professeur: "Karamɔgɔ" },
  dioula: { bonjour: "I ni sɔgɔma (matin) / I ni ce", merci: "I ni ce / Allah ka barika don", "au revoir": "An bɛ sini", "comment vas-tu": "I ka kɛnɛ wa ?", oui: "Ɔwɔ", non: "Ayi", école: "Kalanso", apprendre: "Kalan", professeur: "Karamɔgɔ" },
  baoule: { bonjour: "Aniou (salut) / Nja, a mo !", merci: "Mo / Yako", "au revoir": "É wun é klun", "comment vas-tu": "A ti kpa ?", oui: "Èhè", non: "Cɛcɛ", école: "Suklu", apprendre: "Fluwa suanlɛ", professeur: "Like klefuɛ" },
  haoussa: { bonjour: "Sannu", merci: "Na gode", "au revoir": "Sai an jima", "comment vas-tu": "Yaya kake?", oui: "Eh", non: "A'a", école: "Makaranta", apprendre: "Koyo", professeur: "Malami" },
  yoruba: { bonjour: "Ẹ káàrọ̀ (matin) / Ẹ káàsán (après-midi)", merci: "Ẹ ṣé", "au revoir": "Ó dàbọ̀", "comment vas-tu": "Báwo ni?", oui: "Bẹ́ẹ̀ni", non: "Rárá", école: "Ilé-ìwé", apprendre: "Kẹ́kọ̀ọ́", professeur: "Olùkọ́" },
  zoulou: { bonjour: "Sawubona", merci: "Ngiyabonga", "au revoir": "Hamba kahle", "comment vas-tu": "Unjani?", oui: "Yebo", non: "Cha", école: "Isikole", apprendre: "Ukufunda", professeur: "Uthisha" },
  anglais: { bonjour: "Hello / Good morning", merci: "Thank you", "au revoir": "Goodbye", "comment vas-tu": "How are you?", oui: "Yes", non: "No", "je t'aime": "I love you", école: "School", apprendre: "To learn", professeur: "Teacher" },
};

function localTraducteur(ctx: LocalCtx): string {
  const lower = ctx.message.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const lang = Object.keys(PHRASEBOOK).find((l) => lower.includes(l)) ?? null;
  if (!lang) {
    return [
      `## 🌍 Traducteur pédagogique`,
      `Dis-moi **la langue cible** et **le mot ou la phrase**, par exemple :`,
      `- « Traduis *apprendre* en **dioula** »`,
      `- « *Bonjour* en **baoulé** ou **wolof** »`,
      ``,
      `Langues disponibles en mode démo : **dioula, baoulé, wolof, bambara, swahili, lingala, haoussa, yoruba, zoulou, anglais**.`,
      ``,
      `> Avec une clé \`GEMINI_API_KEY\`, je traduis des phrases complètes avec prononciation et explications grammaticales.`,
    ].join("\n");
  }
  const book = PHRASEBOOK[lang];
  const phrase = Object.keys(book).find((p) => lower.includes(p));
  const rows = Object.entries(book).map(([fr, tr]) => `| ${fr} | ${tr} |`).join("\n");
  return [
    `## 🌍 ${lang.charAt(0).toUpperCase() + lang.slice(1)}`,
    phrase
      ? `**« ${phrase} » se dit : ${book[phrase]}**`
      : `Je n'ai pas trouvé cette expression exacte dans mon lexique de démo. Voici l'essentiel pour commencer :`,
    ``,
    `**Lexique de base :**`,
    ``,
    `| Français | ${lang} |`,
    `|---|---|`,
    rows,
    ``,
    `> ⚡ Mode démo local : lexique vérifié pour les expressions courantes. Pour des phrases longues et la nuance grammaticale, connecte une clé \`GEMINI_API_KEY\`.`,
    ``,
    `**Astuce :** colle la traduction sur ta fiche de révision et répète-la à voix haute 3 fois — l'oreille mémorise avant les yeux.`,
  ].join("\n");
}

const CAREERS: Record<string, { regex: RegExp; body: string }> = {
  tech: {
    regex: /informatique|code|tech|programm|ordinateur|numérique|digital/,
    body: `**Filières :** licence informatique / génie logiciel, écoles d'ingénieurs (ESP Dakar, INP-HB Yamoussoukro, 2iE, INSAT Tunis…), ou bootcamps + portfolio.\n**Métiers porteurs en Afrique :** développeur web/mobile, data analyst, cybersécurité, DevOps, product designer.\n**Marché :** forte demande des fintechs (Wave, Orange Money), e-commerce et administrations qui se digitalisent.\n**Plan 90 jours :** 1) apprendre les bases (HTML/Python) 2) 3 projets concrets sur GitHub 3) stage ou freelance local.`,
  },
  sante: {
    regex: /médecine|medecine|santé|sante|docteur|infirmier|pharma|biologie/,
    body: `**Filières :** médecine (7 ans), pharmacie, soins infirmiers, santé publique, biomédical.\n**Métiers porteurs :** médecin généraliste, sage-femme, épidémiologiste, technicien de laboratoire, e-santé.\n**Réalité :** études longues et sélectives — un excellent niveau en SVT/physique-chimie est indispensable.\n**Plan :** renforce tes sciences dès maintenant, fais du bénévolat en centre de santé pour valider ta vocation.`,
  },
  business: {
    regex: /commerce|business|entreprise|marketing|vente|entrepreneur|gestion|finance|compta/,
    body: `**Filières :** licence gestion / AES, écoles de commerce (CESAG Dakar, ISM, ENCG Maroc…), comptabilité (DCG), ou apprentissage sur le terrain.\n**Métiers porteurs :** commercial B2B, growth marketer, comptable, entrepreneur e-commerce, gestionnaire de microfinance.\n**Atout Afrique :** les PME se structurent et les marchés de consommation explosent — ceux qui savent vendre et compter sont rares et précieux.\n**Plan :** monte un micro-projet de vente (même 10 000 FCFA) pendant tes études : rien ne remplace l'expérience.`,
  },
  art: {
    regex: /art|musique|dessin|design|cinéma|cinema|mode|artiste|chanteur|créa/,
    body: `**Filières :** écoles d'art et de design, métiers du multimédia, conservatoires, ou autodidacte + communauté.\n**Métiers porteurs :** designer graphique/UI, motion designer, producteur de contenus, sound engineer, styliste.\n**Marché :** l'afrobeats, le Nollywood et la mode africaine rayonnent mondialement ; les marques paient pour des créatifs qui comprennent les cultures locales.\n**Plan :** construis un portfolio de 10 pièces (AFRILEO Studio peut t'aider), publie 3×/semaine, collabore avec 2 artistes locaux.`,
  },
  agri: {
    regex: /agricol|agriculture|champ|élevage|elevage|agro|environnement|climat/,
    body: `**Filières :** agronomie, agroéconomie, génie rural (2iE, ENSA), environnement et climat.\n**Métiers porteurs :** agronome conseil, agri-preneur irrigué, transformation agroalimentaire, expert climat/énergie solaire.\n**Marché :** l'Afrique possède 60 % des terres arables non cultivées du monde — la souveraineté alimentaire est LE chantier du siècle.\n**Plan :** stage dans une exploitation moderne + formation en irrigation/gestion ; les financements verts se multiplient.`,
  },
  droit: {
    regex: /droit|avocat|justice|juridique|politique|diplomat/,
    body: `**Filières :** licence droit → master (affaires, OHADA, droits humains), sciences politiques, ENA/écoles d'administration.\n**Métiers porteurs :** juriste d'entreprise OHADA, avocat d'affaires, compliance officer, diplomate, ONG.\n**Atout :** l'harmonisation du droit des affaires (OHADA, ZLECAf) crée une demande énorme de juristes bilingues.\n**Plan :** soigne ton français écrit, lis l'actualité juridique, vise l'anglais juridique en bonus.`,
  },
};

function localOrienteur(ctx: LocalCtx): string {
  const key = Object.keys(CAREERS).find((k) => CAREERS[k].regex.test(ctx.message.toLowerCase()));
  if (key) {
    return [
      `## 🧭 Ton chemin possible`,
      ``,
      CAREERS[key].body,
      ``,
      `**Questions pour affiner :** Quelles matières te réussissent le plus ? Préfères-tu travailler seul ou en équipe ? Veux-tu rester dans ton pays, bouger en Afrique, ou viser l'international ?`,
      ``,
      `> Réponds-moi et j'affine le plan. Aucun rêve n'est trop grand s'il est découpé en étapes.`,
    ].join("\n");
  }
  return [
    `## 🧭 Trouvons ta voie`,
    `Pour te conseiller sérieusement, j'ai besoin de 3 informations :`,
    `1. **Tes matières préférées** (celles où tu réussis ET que tu aimes).`,
    `2. **Ce que tu aimes faire** hors cours : réparer, vendre, dessiner, aider, organiser, coder…`,
    `3. **Ton horizon :** études courtes et emploi rapide, ou études longues ?`,
    ``,
    `**Grandes familles de métiers d'avenir en Afrique :**`,
    `- 💻 Numérique & data — chaque secteur se digitalise.`,
    `- 🏥 Santé — besoin massif et constant.`,
    `- 🌾 Agro-transformation & énergie — souveraineté alimentaire et solaire.`,
    `- 💼 Commerce, finance & logistique — la ZLECAf ouvre un marché continental.`,
    `- 🎨 Industries créatives — musique, mode, vidéo, design.`,
    ``,
    `Dis-moi par exemple : *« j'aime l'informatique et je veux des études courtes »*.`,
  ].join("\n");
}

const SECTORS: Record<string, { regex: RegExp; tips: string }> = {
  restaurant: { regex: /restaurant|maquis|nourriture|cuisine|traiteur|fast.?food/, tips: "Menu du jour en photo à 11 h sur WhatsApp Status · Offre « 5 plats achetés = 1 offert » · Partenariat livreurs moto · Avis Google + réponse à chaque avis · Combo famille le week-end." },
  hotel: { regex: /hôtel|hotel|auberge|résidence|lodging|chambre/, tips: "Photos professionnelles des chambres · Offre séjour 2 nuits = petit-déj offert · Réponse < 1 h sur WhatsApp · Partenariats agences de voyage locales · Avis TripAdvisor/Google systématiques après chaque séjour." },
  boutique: { regex: /boutique|magasin|commerce|vêtements|vetements|mode|chaussure|cosmétique|cosmetique/, tips: "Arrivages en vidéo TikTok 3×/semaine · Catalogue WhatsApp Business avec prix · Livraison moto 24 h · Programme fidélité tampon · Live vente Facebook le vendredi soir." },
  musique: { regex: /musique|chanson|artiste|chanteur|rap|album|single|clip/, tips: "Teaser 15 s du refrain sur TikTok/Reels 10 jours avant sortie · Challenge danse avec 3 micro-influenceurs locaux · WhatsApp Broadcast fan club · Lyric video simple · Concerts campus + partenariats radios locales." },
  agence: { regex: /agence|communication|freelance|graphiste|marketing|consult/, tips: "3 études de cas chiffrées en portfolio · Offre pack « lancement » pour PME · Prospection LinkedIn ciblée 10 messages/jour · Témoignages vidéo clients · Webinaire gratuit mensuel." },
  beaute: { regex: /salon|coiffure|beauté|beaute|esthétique|spa|onglerie/, tips: "Avant/après en carrousel Instagram · RDV via WhatsApp · Offre parrainage -20 % · Abonnement mensuel coiffure · Stories coulisses de l'équipe." },
};

function localBusiness(ctx: LocalCtx): string {
  const lower = ctx.message.toLowerCase();
  const sectorKey = Object.keys(SECTORS).find((k) => SECTORS[k].regex.test(lower));
  const sector = sectorKey ? SECTORS[sectorKey] : null;
  const budgetMatch = lower.match(/(\d[\d\s.]*)\s*(fcfa|f\b)/);
  const budget = budgetMatch ? parseInt(budgetMatch[1].replace(/[\s.]/g, ""), 10) : 25000;
  const split = (p: number) => Math.round((budget * p) / 100).toLocaleString("fr-FR");
  return [
    `## 💼 Stratégie express${sectorKey ? ` — secteur ${sectorKey}` : ""}`,
    ``,
    `**1. Cible.** Un client précis vaut mieux que « tout le monde » : âge, quartier, revenu, problème à résoudre. Écris une phrase : *« J'aide [qui] à [résultat] sans [frustration]. »*`,
    ``,
    `**2. Offre irrésistible.** Une promesse claire + une preuve + un bonus limité dans le temps. Exemple : « Livraison offerte cette semaine pour toute commande via WhatsApp ».`,
    ``,
    `**3. Canaux prioritaires (ordre d'attaque) :**`,
    `1. **WhatsApp Business** — catalogue, statuts quotidiens, listes de diffusion (gratuit, taux d'ouverture énorme).`,
    `2. **Facebook/Instagram** — 1 post + 1 story par jour, boost des meilleurs posts.`,
    `3. **TikTok** — vidéos courtes authentiques, coulisses, avant/après.`,
    `4. **Terrain** — flyers QR au marché, radio locale si budget, partenariats voisins.`,
    ``,
    sector ? `**4. Actions spécifiques à ton secteur :**\n${sector.tips.split(" · ").map((t) => `- ${t}`).join("\n")}` : `**4. Action sectorielle :** dis-moi ton secteur exact (restaurant, hôtel, boutique, musique, agence…) et je détaille le playbook.`,
    ``,
    `**5. Budget type ${budget.toLocaleString("fr-FR")} FCFA sur 7 jours :**`,
    `- 50 % (${split(50)} F) — boost Facebook/Instagram ciblé quartier.`,
    `- 30 % (${split(30)} F) — 2 micro-influenceurs locaux (5–20 k abonnés).`,
    `- 20 % (${split(20)} F) — visuels & flyers QR (génère-les dans **Studio IA**).`,
    ``,
    `**6. KPI à suivre chaque soir :** messages WhatsApp reçus, commandes, coût par commande, panier moyen. Ce qui ne se mesure pas ne s'améliore pas.`,
    ``,
    `> 🎯 Prochaine étape : ouvre **Studio IA** et génère ton affiche + 3 posts réseaux en 2 minutes. Dis-moi le nom de ton activité, je rédige la campagne complète.`,
  ].join("\n");
}

function localAgent(ctx: LocalCtx): string {
  const goal = ctx.message.replace(/^(aide-moi à|aide moi a|organise|prépare|prepare|lance|fais)\s*/i, "").trim() || "ton objectif";
  return [
    `## 🤖 Mission acceptée : ${goal}`,
    ``,
    `J'ai découpé l'objectif en 4 phases exécutables :`,
    ``,
    `**Phase 1 — Cadrage (jour 1)**`,
    `- [ ] Définir le résultat mesurable (« terminé » veut dire quoi ?).`,
    `- [ ] Lister les ressources : temps, budget, personnes.`,
    `- [ ] Fixer la date limite et 3 jalons intermédiaires.`,
    ``,
    `**Phase 2 — Production (jours 2–4)**`,
    `- [ ] Produire la version 1 imparfaite (mieux vaut fait que parfait).`,
    `- [ ] Utiliser AFRILEO Studio pour les visuels / textes / site.`,
    `- [ ] Faire relire par 1 personne de confiance.`,
    ``,
    `**Phase 3 — Diffusion (jours 5–6)**`,
    `- [ ] Publier sur 2 canaux maximum (WhatsApp + Facebook d'abord).`,
    `- [ ] Répondre à chaque réaction dans l'heure.`,
    ``,
    `**Phase 4 — Bilan (jour 7)**`,
    `- [ ] Mesurer : qu'est-ce qui a marché ? Doubler dessus.`,
    `- [ ] Noter 1 leçon et planifier l'itération suivante.`,
    ``,
    `**Livrables que je peux produire immédiatement :** affiche publicitaire, posts réseaux, script vidéo, page web, plan de révision. Dis-moi lequel et ouvre **Studio IA** — je l'exécute.`,
    ``,
    `> ⚡ En mode démo, je produis le plan et les modèles. Avec \`GEMINI_API_KEY\`, je personnalise chaque livrable à ton contexte exact.`,
  ].join("\n");
}

function localCreateur(ctx: LocalCtx): string {
  const topic = ctx.message.replace(/^(crée|cree|génère|genere|fais|prépare|prepare)\s*(moi)?\s*/i, "").trim() || "ta séquence";
  return [
    `## 🏫 Séquence pédagogique — ${topic}`,
    ``,
    `**Objectifs d'apprentissage (fin de séance, l'élève sait…) :**`,
    `1. Définir les 3 concepts clés avec ses mots.`,
    `2. Appliquer la notion sur un exemple guidé.`,
    `3. Résoudre seul un exercice nouveau (transfert).`,
    ``,
    `**Déroulé (55 min) :**`,
    `- 5 min — Situation-problème du quotidien (marché, champ, téléphone…).`,
    `- 10 min — Découverte en binômes, mise en commun.`,
    `- 15 min — Institutionnalisation : trace écrite structurée.`,
    `- 15 min — Exercices différenciés (3 niveaux ci-dessous).`,
    `- 10 min — Évaluation formative : ticket de sortie (2 questions).`,
    ``,
    `**Exercices différenciés :**`,
    `- 🟢 *Soutien* : application directe avec exemple résolu sous les yeux.`,
    `- 🟡 *Standard* : 3 exercices de complexité croissante.`,
    `- 🔴 *Défi* : problème ouvert contextualisé + justification écrite.`,
    ``,
    `**Barème ticket de sortie (/4) :** définition exacte 1 pt · application correcte 2 pts · justification 1 pt.`,
    ``,
    `> 💡 Importe cette séquence dans **Mes cours** : AFRILEO génère automatiquement les fiches de révision et l'examen blanc pour tes élèves. Avec \`GEMINI_API_KEY\`, la séquence est entièrement rédigée sur mesure.`,
  ].join("\n");
}

export function localReply(assistant: AssistantId, ctx: LocalCtx): string {
  switch (assistant) {
    case "professeur": return localProfesseur(ctx);
    case "examinateur": return localExaminateur(ctx);
    case "coach": return localCoach(ctx);
    case "traducteur": return localTraducteur(ctx);
    case "orienteur": return localOrienteur(ctx);
    case "business": return localBusiness(ctx);
    case "agent": return localAgent(ctx);
    case "createur": return localCreateur(ctx);
  }
}

export async function assistantReply(
  assistantId: AssistantId,
  ctx: LocalCtx
): Promise<{ content: string; engine: "local" | "gemini" }> {
  const meta = getAssistant(assistantId);
  if (hasGemini()) {
    const courseBlock = ctx.courses
      .slice(0, 3)
      .map((c) => `### Cours de l'utilisateur : ${c.title} (${c.subject})\n${c.content.slice(0, 2500)}`)
      .join("\n\n");
    const prompt = [
      courseBlock ? `Contexte — bibliothèque de l'apprenant :\n${courseBlock}\n\n---\n` : "",
      `Apprenant : ${ctx.user.name}, niveau ${ctx.user.level}, ${ctx.dueCards} fiches à réviser aujourd'hui.`,
      `Message : ${ctx.message}`,
    ].join("\n");
    const history = ctx.history.slice(-6).map((h) => ({
      role: (h.role === "user" ? "user" : "model") as "user" | "model",
      text: h.content.slice(0, 1500),
    }));
    const gem = await callGemini(meta.system, prompt, history);
    if (gem) return { content: gem, engine: "gemini" };
  }
  return { content: localReply(assistantId, ctx), engine: "local" };
}

/* ------------------------------------------------------------------ */
/* Génération de leçons + fiches + examens                             */
/* ------------------------------------------------------------------ */

export type LessonResult = { content: string; flashcards: { front: string; back: string }[]; engine: "local" | "gemini" };

function extractDefinitions(text: string): { term: string; def: string }[] {
  const out: { term: string; def: string }[] = [];
  const re = /([A-ZÀ-Ýa-zà-ÿ][^.!?\n]{2,60}?)\s+(?:est|sont|désigne|signifie|correspond à|se définit comme)\s+([^.!?\n]{15,200})[.!?]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) && out.length < 8) {
    const term = m[1].trim().replace(/^(le|la|les|l'|un|une|des)\s+/i, "");
    if (term.split(/\s+/).length > 8) continue;
    out.push({ term, def: m[2].trim() });
  }
  return out;
}

function localLesson(title: string, subject: string, level: string, sourceText: string): LessonResult {
  const cards: { front: string; back: string }[] = [];
  const ss = sentences(sourceText);
  const kws = keywords(sourceText || title, 8);
  const defs = extractDefinitions(sourceText);

  for (const d of defs.slice(0, 6)) {
    cards.push({ front: `Que signifie « ${d.term} » ?`, back: `${d.term} : ${d.def}.` });
  }
  const scored = ss
    .map((s) => ({ s, score: kws.reduce((acc, w) => acc + (s.toLowerCase().includes(w) ? 1 : 0), 0) }))
    .sort((a, b) => b.score - a.score);
  const keyPoints = scored.slice(0, 5).map((x) => x.s);

  for (const s of keyPoints) {
    if (cards.length >= 10) break;
    const kw = kws.find((w) => s.toLowerCase().includes(w));
    if (!kw) continue;
    const re = new RegExp(`\\b${kw}\\b`, "i");
    if (!re.test(s)) continue;
    cards.push({ front: `Complète : « ${s.replace(re, "______")} »`, back: kw });
  }

  const levelLabel = level === "college" ? "collège" : level === "lycee" ? "lycée" : level === "universite" ? "université" : "professionnel";

  if (ss.length >= 2) {
    const content = [
      `# ${title}`,
      `*Niveau ${levelLabel} · ${subject} · leçon interactive générée par AFRILEO*`,
      ``,
      `## 1. Vue d'ensemble`,
      ss.slice(0, 2).join(" "),
      ``,
      `## 2. Points clés à maîtriser`,
      ...keyPoints.map((p) => `- ${p}`),
      ``,
      defs.length ? `## 3. Définitions à connaître par cœur` : `## 3. Vocabulaire central`,
      defs.length
        ? defs.map((d) => `- **${d.term}** — ${d.def}.`).join("\n")
        : kws.slice(0, 6).map((k) => `- **${k}** — repère ce terme dans ton texte et reformule sa définition.`).join("\n"),
      ``,
      `## 4. Exemple d'application`,
      AFRICAN_EXAMPLES[subject] ?? AFRICAN_EXAMPLES.Général,
      ``,
      `## 5. Résumé express (à relire à J+1, J+3, J+7)`,
      ...keyPoints.slice(0, 3).map((p, i) => `${i + 1}. ${p}`),
      ``,
      `## 6. Auto-évaluation`,
      `- Peux-tu redéfinir chaque terme clé sans regarder ?`,
      `- Peux-tu donner un exemple personnel pour chaque point clé ?`,
      `- Génère l'**examen blanc** de ce cours et vise 80 % avant de passer au suivant.`,
    ].join("\n");
    if (cards.length < 4) {
      cards.push(
        { front: `Cite les ${Math.min(5, keyPoints.length)} points clés de « ${title} ».`, back: keyPoints.map((p, i) => `${i + 1}. ${p.slice(0, 90)}`).join(" · ") || "Relis la section Points clés." },
        { front: `Quelle méthode en 3 temps pour mémoriser « ${title} » ?`, back: "Lire à voix haute → reformuler avec ses mots → expliquer à quelqu'un (Feynman)." },
        { front: `Quand réviser « ${title} » pour ne jamais l'oublier ?`, back: "J+1, J+3, J+7, J+21 : c'est la répétition espacée, calculée automatiquement dans Révisions." }
      );
    }
    return { content, flashcards: cards.slice(0, 10), engine: "local" };
  }

  const content = [
    `# ${title}`,
    `*Niveau ${levelLabel} · ${subject} · trame de leçon générée par AFRILEO*`,
    ``,
    `## 1. Objectif`,
    `À la fin de cette leçon, tu sauras définir, expliquer et appliquer **« ${title} »** sur un exemple concret.`,
    ``,
    `## 2. Méthode d'étude en 4 étapes`,
    `1. **Découvrir** — lis ton support de cours et souligne les termes inconnus.`,
    `2. **Comprendre** — pour chaque terme, écris une définition en une phrase simple.`,
    `3. **Appliquer** — fais 3 exercices de difficulté croissante.`,
    `4. **Vérifier** — explique la leçon à voix haute sans notes (technique Feynman).`,
    ``,
    `## 3. Exemple contextualisé`,
    AFRICAN_EXAMPLES[subject] ?? AFRICAN_EXAMPLES.Général,
    ``,
    `## 4. Pour aller plus loin`,
    `Colle le texte complet de ton cours dans le champ « texte source » : AFRILEO extrait alors les définitions exactes, les points clés et crée des fiches sur ton contenu réel.`,
    ``,
    `## 5. Auto-évaluation`,
    `- Note de 1 à 5 ta confiance sur chaque objectif.`,
    `- Génère l'examen blanc et vise 80 %.`,
  ].join("\n");
  cards.push(
    { front: `Quel est l'objectif de la leçon « ${title} » ?`, back: `Savoir définir, expliquer et appliquer « ${title} » sur un exemple concret.` },
    { front: `Quelles sont les 4 étapes de la méthode d'étude AFRILEO ?`, back: "Découvrir → Comprendre → Appliquer → Vérifier (Feynman)." },
    { front: `Que veut dire la technique Feynman ?`, back: "Expliquer la notion avec des mots simples, comme à un enfant : si tu bloques, c'est là qu'il faut réviser." },
    { front: `Quel planning de répétition espacée appliquer ?`, back: "J+1, J+3, J+7, J+21 — AFRILEO le calcule automatiquement." }
  );
  return { content, flashcards: cards, engine: "local" };
}

function parseJsonBlock<T>(text: string): T | null {
  const cleaned = text.replace(/```json/gi, "```").split("```").join("").trim();
  const start = cleaned.search(/[[{]/);
  if (start === -1) return null;
  try {
    return JSON.parse(cleaned.slice(start)) as T;
  } catch {
    return null;
  }
}

export async function generateLesson(opts: {
  title: string;
  subject: string;
  level: string;
  sourceText: string;
  image?: { mimeType: string; data: string };
}): Promise<LessonResult> {
  if (hasGemini()) {
    const system =
      "Tu es AFRILEO, générateur de leçons pour apprenants africains. Réponds UNIQUEMENT en JSON valide : {\"content\": \"leçon complète en markdown français (titres ##, listes, exemples contextualisés Afrique, 400-700 mots)\", \"flashcards\": [{\"front\": \"question\", \"back\": \"réponse courte\"}] (8 à 10 fiches)]. Si une image de cours est fournie, transcris et structure son contenu.";
    const prompt = `Titre : ${opts.title}\nMatière : ${opts.subject}\nNiveau : ${opts.level}\nTexte source :\n${opts.sourceText.slice(0, 8000) || "(aucun texte — utilise l'image si fournie, sinon construis une leçon complète sur le titre)"}`;
    const gem = await callGemini(system, prompt, [], opts.image);
    if (gem) {
      const parsed = parseJsonBlock<{ content?: string; flashcards?: { front: string; back: string }[] }>(gem);
      if (parsed?.content && Array.isArray(parsed.flashcards) && parsed.flashcards.length >= 3) {
        return {
          content: parsed.content,
          flashcards: parsed.flashcards.slice(0, 12).filter((c) => c.front && c.back),
          engine: "gemini",
        };
      }
    }
  }
  return localLesson(opts.title, opts.subject, opts.level, opts.sourceText);
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function truncate(s: string, n: number): string {
  const clean = s.replace(/\s+/g, " ").trim();
  return clean.length > n ? clean.slice(0, n - 1).trimEnd() + "…" : clean;
}

export function localExam(
  title: string,
  _subject: string,
  content: string,
  cards: { front: string; back: string }[],
  count = 8
): ExamQuestion[] {
  const questions: ExamQuestion[] = [];
  const pool = cards.filter((c) => c.back.length > 3);
  const generic = ["Aucune de ces réponses", "Cette notion n'existe pas dans le cours", "Le contraire de la définition du cours", "Impossible à déterminer"];

  for (const card of shuffle(pool)) {
    if (questions.length >= count) break;
    const correct = truncate(card.back, 110);
    const distractors = shuffle(pool.filter((c) => c.back !== card.back).map((c) => truncate(c.back, 110)))
      .filter((d) => d !== correct)
      .slice(0, 3);
    let gi = 0;
    while (distractors.length < 3 && gi < generic.length) {
      if (!distractors.includes(generic[gi]) && generic[gi] !== correct) distractors.push(generic[gi]);
      gi++;
    }
    if (distractors.length < 3) continue;
    const options = shuffle([correct, ...distractors]);
    questions.push({
      question: truncate(card.front, 220),
      options,
      answer: options.indexOf(correct),
      explanation: card.back,
    });
  }

  if (questions.length < Math.min(count, 5)) {
    const ss = sentences(content).filter((s) => s.length > 60);
    const kws = keywords(content, 12);
    for (const s of shuffle(ss)) {
      if (questions.length >= count) break;
      const kw = kws.find((w) => new RegExp(`\\b${w}\\b`, "i").test(s));
      if (!kw) continue;
      const blanked = s.replace(new RegExp(`\\b${kw}\\b`, "i"), "______");
      const others = shuffle(kws.filter((k) => k !== kw)).slice(0, 3);
      if (others.length < 3) continue;
      const options = shuffle([kw, ...others]);
      questions.push({
        question: `Complète la phrase du cours : « ${truncate(blanked, 200)} »`,
        options,
        answer: options.indexOf(kw),
        explanation: `Phrase complète du cours : ${s}`,
      });
    }
  }

  if (!questions.length) {
    questions.push(
      {
        question: `Quelle est la première étape de la méthode d'étude AFRILEO pour « ${truncate(title, 60)} » ?`,
        options: shuffle(["Découvrir : lire le support et souligner les termes inconnus", "Passer directement à l'examen", "Recopier le cours dix fois", "Attendre la veille de l'examen"]),
        answer: 0,
        explanation: "La méthode est Découvrir → Comprendre → Appliquer → Vérifier.",
      },
      {
        question: "Que signifie la technique Feynman ?",
        options: shuffle(["Expliquer la notion avec des mots simples pour repérer ses lacunes", "Relire en surlignant", "Écouter de la musique en révisant", "Apprendre par cœur sans comprendre"]),
        answer: 0,
        explanation: "Si tu ne peux pas l'expliquer simplement, c'est que tu ne la maîtrises pas encore.",
      },
      {
        question: "Quel planning de répétition espacée est recommandé ?",
        options: shuffle(["J+1, J+3, J+7, J+21", "Tout la veille", "Une seule relecture", "Ne jamais réviser"]),
        answer: 0,
        explanation: "L'espacement combat la courbe de l'oubli d'Ebbinghaus.",
      }
    );
    // replace answer indexes after shuffle
    for (const q of questions) {
      const correctText =
        q.question.includes("première étape") ? "Découvrir : lire le support et souligner les termes inconnus"
        : q.question.includes("Feynman") ? "Expliquer la notion avec des mots simples pour repérer ses lacunes"
        : "J+1, J+3, J+7, J+21";
      q.answer = q.options.indexOf(correctText);
    }
  }
  return questions.slice(0, count);
}

export async function generateExam(opts: {
  title: string;
  subject: string;
  content: string;
  cards: { front: string; back: string }[];
  count?: number;
}): Promise<{ questions: ExamQuestion[]; engine: "local" | "gemini" }> {
  const count = opts.count ?? 8;
  if (hasGemini()) {
    const system = `Tu es AFRILEO Examinateur. Réponds UNIQUEMENT en JSON valide : un tableau de ${count} objets {"question": string, "options": [4 strings], "answer": index 0-3 de la bonne réponse, "explanation": string}. Questions variées (définition, application, piège) en français, niveau adapté, basées sur le cours fourni.`;
    const gem = await callGemini(
      system,
      `Cours : ${opts.title} (${opts.subject})\n\n${opts.content.slice(0, 7000)}`
    );
    if (gem) {
      const parsed = parseJsonBlock<ExamQuestion[]>(gem);
      if (
        Array.isArray(parsed) &&
        parsed.length >= 3 &&
        parsed.every((q) => q.question && Array.isArray(q.options) && q.options.length === 4 && typeof q.answer === "number")
      ) {
        return { questions: parsed.slice(0, count), engine: "gemini" };
      }
    }
  }
  return { questions: localExam(opts.title, opts.subject, opts.content, opts.cards, count), engine: "local" };
}