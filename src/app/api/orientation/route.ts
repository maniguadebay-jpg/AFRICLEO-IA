import { NextRequest } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { generations, users } from "@/db/schema";
import { getCurrentUser, awardXp } from "@/lib/auth";
import { callGemini, hasGemini } from "@/lib/ai";
import { LEVELS } from "@/lib/plans";

type TrackInfo = {
  label: string;
  careers: [string, string][];
  schools: string[];
  skills: string[];
};

const TRACKS: Record<string, TrackInfo> = {
  tech: {
    label: "Numérique, IA, Data & Cybersécurité",
    careers: [
      ["Ingénieur·e Logiciel / IA", "450 000 – 1 800 000 FCFA/mois"],
      ["Data Analyst / Fintech", "400 000 – 1 400 000 FCFA/mois"],
      ["Spécialiste Cybersécurité & Cloud", "550 000 – 2 000 000 FCFA/mois"],
    ],
    schools: ["INP-HB (Yamoussoukro) & ESATIC (Abidjan)", "ESP Dakar & UCAD (Sénégal)", "ENSEA Abidjan (Statistique & Data)", "UM6P / 1337 (Maroc) & Bootcamps + Portfolio GitHub"],
    skills: ["Algorithmique & Python/TypeScript", "Anglais technique", "Résolution de problèmes réels (projets visibles)"],
  },
  sante: {
    label: "Médecine, Santé publique & Biotechnologies",
    careers: [
      ["Médecin / Spécialiste", "500 000 – 2 200 000 FCFA/mois"],
      ["Pharmacien·ne / Industrie & Qualité", "450 000 – 1 600 000 FCFA/mois"],
      ["Épidémiologiste / E-santé", "400 000 – 1 500 000 FCFA/mois"],
    ],
    schools: ["UFR Sciences Médicales (UFHB Abidjan, UCAD Dakar)", " Facultés de Pharmacie & Odontostomatologie", "Instituts Nationaux de Formation des Agents de Santé (INFAS)", "Masters Santé Publique & Biomédical"],
    skills: ["Excellence en SVT & Physique-Chimie", "Rigueur, endurance et empathie", "Stage d'observation en clinique ou centre de santé"],
  },
  ingenierie: {
    label: "Génie Civil, Énergie Solaire & Industrie",
    careers: [
      ["Ingénieur·e Énergies Renouvelables / Solaire", "450 000 – 1 700 000 FCFA/mois"],
      ["Ingénieur·e BTP & Infrastructures", "450 000 – 1 800 000 FCFA/mois"],
      ["Responsable Maintenance & Automatisme", "350 000 – 1 200 000 FCFA/mois"],
    ],
    schools: ["INP-HB Yamoussoukro (Classes prépas & Écoles d'ingénieurs)", "2iE Ouagadougou (Eau, Énergie, Environnement)", "École Polytechnique de Thiès / Yaoundé", "BTS/DUT Électrotechnique & Génie Civil"],
    skills: ["Mathématiques & Physique appliquée", "Conception assistée (AutoCAD, dimensionnement solaire)", "Gestion de chantier et sécurité"],
  },
  business: {
    label: "Commerce, Finance, Droit OHADA & Entrepreneuriat",
    careers: [
      ["Analyste Financier / Audit & Contrôle", "400 000 – 1 600 000 FCFA/mois"],
      ["Responsable Croissance & E-commerce", "350 000 – 1 300 000 FCFA/mois"],
      ["Juriste d'Affaires OHADA / Fiscaliste", "450 000 – 1 800 000 FCFA/mois"],
    ],
    schools: ["CESAG Dakar & ISM", "CAE / INP-HB & Grandes écoles de commerce d'Abidjan", "ENCG (Maroc) & Filières DSCG / Expertise comptable", "Facultés de Droit & Sciences Économiques (parcours OHADA)"],
    skills: ["Maîtrise d'Excel, comptabilité et analyse financière", "Vente, négociation et communication écrite", "Lancer un premier micro-projet rentable pendant les études"],
  },
  agri: {
    label: "Agro-industrie, Climat & Transformation",
    careers: [
      ["Ingénieur·e Agronome & Agro-transformation", "350 000 – 1 400 000 FCFA/mois"],
      ["Entrepreneur·e Agroalimentaire (cacao, cajou, mangue…)", "Revenus évolutifs PME"],
      ["Expert·e Climat, Carbone & Irrigation", "450 000 – 1 700 000 FCFA/mois"],
    ],
    schools: ["ESA / INP-HB Yamoussoukro", "ENSA Thiès & IAV Hassan II", "2iE & Instituts agronomiques régionaux", "Formations courtes transformation & qualité certifiée"],
    skills: ["Biologie végétale, chimie alimentaire et gestion", "Transformation locale à forte valeur ajoutée", "Maîtrise des normes qualité et distribution"],
  },
  creatif: {
    label: "Design, Médias, Communication & Industries Créatives",
    careers: [
      ["Product Designer (UI/UX) & Brand Director", "350 000 – 1 500 000 FCFA/mois"],
      ["Réalisateur·rice Vidéo / Motion & Pub", "300 000 – 1 300 000 FCFA/mois"],
      ["Producteur·rice Musical / Chef·fe d'Agence Digitale", "Revenus projets & retainers"],
    ],
    schools: ["INSAAC Abidjan & Écoles supérieures de Design/Multimédia", "ESMA / Sup'InfoCom & cursus Arts numériques", "Certifications internationales + Portfolio de 10 réalisations réelles"],
    skills: ["Direction artistique, montage vidéo et storytelling", "Maîtrise des outils IA créatifs (AFRILEO Studio)", "Construction d'une audience et d'un portfolio client"],
  },
};

function buildLocalOrientation(opts: {
  name: string;
  level: string;
  domain: string;
  strengths: string;
  country: string;
  goal: string;
}): string {
  const t = TRACKS[opts.domain] ?? TRACKS.tech;
  const lvl = LEVELS[opts.level] ?? opts.level;
  return [
    `# 🧭 Bilan d'Orientation IA — ${opts.name}`,
    `*Profil : ${lvl} · Pays/Zone : ${opts.country} · Domaine : ${t.label}*`,
    opts.goal ? `*Objectif personnel : « ${opts.goal} »*` : "",
    ``,
    `## 1. Pourquoi cette voie te correspond`,
    `En croisant ton niveau (**${lvl}**), tes points forts (**${opts.strengths || "curiosité et régularité"}**) et la dynamique économique en **${opts.country}**, la filière **${t.label}** offre un excellent équilibre entre employabilité rapide, impact concret sur le continent et potentiel d'évolution.`,
    ``,
    `## 2. Top 3 métiers d'avenir & rémunérations indicatives`,
    `| Métier cible | Fourchette indicative ( Afrique francophone ) |`,
    `|---|---|`,
    ...t.careers.map(([m, s]) => `| **${m}** | ${s} |`),
    ``,
    `## 3. Écoles, universités & parcours recommandés`,
    ...t.schools.map((s) => `- 🎓 ${s}`),
    ``,
    `## 4. Compétences clés à bâtir dès maintenant`,
    ...t.skills.map((s) => `- ⚡ ${s}`),
    ``,
    `## 5. Ton plan d'action sur 90 jours`,
    `- [ ] **Jours 1–30** : Consolider tes matières fondamentales sur **AFRILEO Academy** (objectif ≥ 80 % aux examens blancs + certificat).`,
    `- [ ] **Jours 31–60** : Réaliser 1 projet concret ou stage d'immersion et documenter ce que tu as appris.`,
    `- [ ] **Jours 61–90** : Contacter 2 professionnels ou anciens élèves des écoles visées et préparer ton dossier d'admission / candidature.`,
    ``,
    `> 💡 Discute avec l'assistant **Orientation IA** dans *Mon professeur IA* pour comparer deux écoles ou préparer un entretien de motivation !`,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const reports = await db
    .select()
    .from(generations)
    .where(and(eq(generations.userId, user.id), eq(generations.tool, "orientation")))
    .orderBy(desc(generations.createdAt))
    .limit(10);
  return Response.json({
    profile: { name: user.name, level: user.level, goal: user.goal ?? "", role: user.role },
    reports: reports.map((r) => ({ id: r.id, title: r.title, output: r.output, createdAt: r.createdAt })),
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const body = (await req.json()) as {
    level?: string;
    goal?: string;
    domain?: string;
    strengths?: string;
    country?: string;
    profileOnly?: boolean;
  };

  const level = ["college", "lycee", "universite", "pro"].includes(body.level ?? "") ? body.level! : user.level;
  const goal = (body.goal ?? user.goal ?? "").trim().slice(0, 200);

  await db
    .update(users)
    .set({ level, goal: goal || null })
    .where(eq(users.id, user.id));

  if (body.profileOnly) {
    return Response.json({ ok: true, message: "Profil et objectif mis à jour !" });
  }

  const domain = body.domain ?? "tech";
  const strengths = (body.strengths ?? "").trim().slice(0, 240);
  const country = (body.country ?? "Côte d'Ivoire").trim().slice(0, 80) || "Côte d'Ivoire";

  let output = buildLocalOrientation({ name: user.name, level, domain, strengths, country, goal });
  if (hasGemini()) {
    const gem = await callGemini(
      "Tu es AFRILEO Orientation Professionnelle IA, expert des études supérieures (collège, lycée, université, grandes écoles africaines et internationales) et du marché de l'emploi en Afrique. Rédige en français un bilan structuré en markdown avec tableau des métiers et salaires indicatifs en FCFA, écoles recommandées et plan 90 jours.",
      `Apprenant : ${user.name}\nNiveau : ${LEVELS[level] ?? level}\nPays : ${country}\nDomaine d'intérêt : ${domain}\nForces & matières : ${strengths}\nObjectif : ${goal}`
    );
    if (gem) output = gem;
  }

  const title = `Bilan d'orientation — ${(TRACKS[domain] ?? TRACKS.tech).label.split(",")[0]}`;
  const inserted = await db
    .insert(generations)
    .values({ userId: user.id, tool: "orientation", title, output, meta: { domain, country, level } })
    .returning({ id: generations.id, createdAt: generations.createdAt });

  await awardXp(user.id, "chat", 15);
  return Response.json({
    ok: true,
    report: { id: inserted[0]!.id, title, output, createdAt: inserted[0]!.createdAt },
  });
}