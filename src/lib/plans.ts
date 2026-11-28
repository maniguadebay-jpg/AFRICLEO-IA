export type PlanId = "free" | "starter" | "premium" | "teacher" | "school";

export type PlanLimits = {
  messagesPerDay: number;
  coursesTotal: number;
  examsPerDay: number;
  studioPerDay: number;
};

export type Plan = {
  id: PlanId;
  name: string;
  price: number | null; // FCFA / mois, null = sur devis
  tagline: string;
  features: string[];
  limits: PlanLimits;
  accent: string;
  popular?: boolean;
};

export const PLANS: Record<PlanId, Plan> = {
  free: {
    id: "free",
    name: "Gratuit",
    price: 0,
    tagline: "Pour découvrir AFRILEO",
    features: [
      "15 messages IA / jour",
      "3 cours importés",
      "2 examens blancs / jour",
      "3 créations Studio / jour",
      "Révisions espacées & voix",
      "Communauté & défis",
    ],
    limits: { messagesPerDay: 15, coursesTotal: 3, examsPerDay: 2, studioPerDay: 3 },
    accent: "#94a3b8",
  },
  starter: {
    id: "starter",
    name: "Starter",
    price: 2500,
    tagline: "Pour les élèves sérieux",
    features: [
      "60 messages IA / jour",
      "15 cours importés",
      "6 examens blancs / jour",
      "10 créations Studio / jour",
      "Photo vers cours",
      "Statistiques détaillées",
    ],
    limits: { messagesPerDay: 60, coursesTotal: 15, examsPerDay: 6, studioPerDay: 10 },
    accent: "#38bdf8",
  },
  premium: {
    id: "premium",
    name: "Premium",
    price: 5000,
    tagline: "Le meilleur pour réussir & créer",
    features: [
      "200 messages IA / jour",
      "100 cours importés",
      "20 examens blancs / jour",
      "40 créations Studio / jour",
      "Tous les assistants spécialisés",
      "Mode hors-ligne & suivi parent",
      "Support prioritaire",
    ],
    limits: { messagesPerDay: 200, coursesTotal: 100, examsPerDay: 20, studioPerDay: 40 },
    accent: "#f59e0b",
    popular: true,
  },
  teacher: {
    id: "teacher",
    name: "Enseignant Pro",
    price: 7500,
    tagline: "Créez cours & évaluations en masse",
    features: [
      "300 messages IA / jour",
      "400 cours & fiches",
      "40 examens blancs / jour",
      "80 créations Studio / jour",
      "Créateur de cours IA",
      "Suivi des apprenants",
    ],
    limits: { messagesPerDay: 300, coursesTotal: 400, examsPerDay: 40, studioPerDay: 80 },
    accent: "#a78bfa",
  },
  school: {
    id: "school",
    name: "Établissement",
    price: null,
    tagline: "Écoles, universités & entreprises",
    features: [
      "Comptes illimités",
      "Tableau de bord direction",
      "Contenus alignés programmes",
      "Facturation centralisée",
      "Accompagnement dédié",
      "SLA & formation des équipes",
    ],
    limits: { messagesPerDay: 2000, coursesTotal: 5000, examsPerDay: 500, studioPerDay: 1000 },
    accent: "#34d399",
  },
};

export const PLAN_ORDER: PlanId[] = ["free", "starter", "premium", "teacher", "school"];

export function getPlan(id: string | null | undefined): Plan {
  return PLANS[(id as PlanId) in PLANS ? (id as PlanId) : "free"];
}

export function fmtFCFA(n: number): string {
  return new Intl.NumberFormat("fr-FR").format(n) + " FCFA";
}

export const XP_TITLES: { min: number; title: string }[] = [
  { min: 0, title: "Novice" },
  { min: 150, title: "Explorateur" },
  { min: 500, title: "Érudit" },
  { min: 1500, title: "Maître" },
  { min: 4000, title: "Légende AFRILEO" },
];

export function xpTitle(xp: number): { current: string; next: string | null; progress: number } {
  let idx = 0;
  for (let i = 0; i < XP_TITLES.length; i++) if (xp >= XP_TITLES[i].min) idx = i;
  const cur = XP_TITLES[idx];
  const nxt = XP_TITLES[idx + 1] ?? null;
  const progress = nxt ? Math.min(100, Math.round(((xp - cur.min) / (nxt.min - cur.min)) * 100)) : 100;
  return { current: cur.title, next: nxt?.title ?? null, progress };
}

export const LEVELS: Record<string, string> = {
  college: "Collège",
  lycee: "Lycée",
  universite: "Université",
  pro: "Professionnel",
};

export const ROLES: Record<string, string> = {
  student: "Apprenant",
  teacher: "Enseignant",
  parent: "Parent",
  admin: "Administrateur",
};