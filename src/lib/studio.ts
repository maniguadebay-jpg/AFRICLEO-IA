import { escapeHtml } from "@/lib/utils";

export type StudioToolId =
  | "poster"
  | "logo"
  | "slides"
  | "video"
  | "voice"
  | "ad"
  | "social"
  | "website"
  | "music"
  | "agent"
  | "africa";

export type StudioField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "select";
  placeholder?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
};

export type StudioTool = {
  id: StudioToolId;
  name: string;
  icon: string;
  color: string;
  desc: string;
  outputKind: "svg" | "markdown" | "html" | "voice";
  fields: StudioField[];
};

export const STUDIO_TOOLS: StudioTool[] = [
  {
    id: "poster", name: "AI Studio · Affiches", icon: "🎨", color: "#f59e0b",
    desc: "Affiches publicitaires vectorielles, prêtes à imprimer ou publier.",
    outputKind: "svg",
    fields: [
      { key: "brand", label: "Nom de l'activité", type: "text", placeholder: "Chez Fatou — Restaurant", required: true },
      { key: "slogan", label: "Message principal", type: "text", placeholder: "Le meilleur thiéboudienne de Dakar", required: true },
      { key: "offer", label: "Offre / promo", type: "text", placeholder: "-20% cette semaine" },
      { key: "contact", label: "Contact", type: "text", placeholder: "WhatsApp +221 77 000 00 00" },
      { key: "theme", label: "Ambiance", type: "select", options: [
        { value: "sunset", label: "Sunset (ambre → rose)" }, { value: "ocean", label: "Océan (cyan → bleu)" },
        { value: "royal", label: "Royal (violet → indigo)" }, { value: "forest", label: "Forêt (émeraude)" }, { value: "night", label: "Nuit (or sur noir)" },
      ]},
      { key: "format", label: "Format", type: "select", options: [
        { value: "carre", label: "Carré 1080×1080 (feed)" }, { value: "story", label: "Story 1080×1920" },
      ]},
    ],
  },
  {
    id: "logo", name: "AI Studio · Logos", icon: "✒️", color: "#a78bfa",
    desc: "Logos monogrammes vectoriels avec palette de marque.",
    outputKind: "svg",
    fields: [
      { key: "brand", label: "Nom de la marque", type: "text", placeholder: "KILIMANJARO Coffee", required: true },
      { key: "tagline", label: "Signature", type: "text", placeholder: "Torréfié en Afrique" },
      { key: "style", label: "Style", type: "select", options: [
        { value: "hex", label: "Monogramme hexagone" }, { value: "sun", label: "Cercle soleil" }, { value: "stack", label: "Lettrage empilé" },
      ]},
      { key: "color", label: "Couleur", type: "select", options: [
        { value: "#f59e0b", label: "Ambre" }, { value: "#38bdf8", label: "Cyan" }, { value: "#a78bfa", label: "Violet" },
        { value: "#34d399", label: "Émeraude" }, { value: "#fb7185", label: "Rose" },
      ]},
    ],
  },
  {
    id: "slides", name: "AI Studio · Présentations", icon: "📊", color: "#60a5fa",
    desc: "Diaporama interactif 6 slides (pitch commercial ou exposé), navigable et téléchargeable.",
    outputKind: "html",
    fields: [
      { key: "brand", label: "Titre / organisation", type: "text", placeholder: "Exposé SVT ou Pitch Ivoire Solar", required: true },
      { key: "topic", label: "Sujet de la présentation", type: "textarea", placeholder: "Lancer une offre solaire accessible aux PME d'Abidjan", required: true },
      { key: "audience", label: "Public cible", type: "text", placeholder: "Investisseurs / clients / classe de Terminale" },
      { key: "theme", label: "Palette", type: "select", options: [
        { value: "#f59e0b", label: "Or & Nuit" }, { value: "#38bdf8", label: "Tech Cyan" },
        { value: "#a78bfa", label: " Académique Violet" }, { value: "#34d399", label: "Impact Émeraude" },
      ]},
    ],
  },
  {
    id: "ad", name: "AI Business · Publicités", icon: "📣", color: "#fbbf24",
    desc: "Campagne AIDA complète : accroches, argumentaire, script radio.",
    outputKind: "markdown",
    fields: [
      { key: "brand", label: "Activité", type: "text", placeholder: "Hôtel Teranga, Saly", required: true },
      { key: "sector", label: "Secteur", type: "text", placeholder: "Hôtellerie / restaurant / boutique…" },
      { key: "offer", label: "Offre à promouvoir", type: "textarea", placeholder: "2 nuits achetées = petit-déjeuner offert pour 2", required: true },
      { key: "audience", label: "Client cible", type: "text", placeholder: "Familles dakaroises, week-end" },
      { key: "tone", label: "Ton", type: "select", options: [
        { value: "chaleureux", label: "Chaleureux" }, { value: "premium", label: "Premium" }, { value: "energique", label: "Énergique" }, { value: "humour", label: "Humour" },
      ]},
    ],
  },
  {
    id: "social", name: "AI Social · Réseaux", icon: "📱", color: "#38bdf8",
    desc: "3 posts prêts à publier + hashtags + calendrier de semaine.",
    outputKind: "markdown",
    fields: [
      { key: "brand", label: "Activité / compte", type: "text", placeholder: "AfroStyle Boutique", required: true },
      { key: "topic", label: "Sujet de la campagne", type: "textarea", placeholder: "Nouvelle collection wax, livraison 24h à Abidjan", required: true },
      { key: "network", label: "Réseau principal", type: "select", options: [
        { value: "facebook", label: "Facebook" }, { value: "instagram", label: "Instagram" }, { value: "tiktok", label: "TikTok" }, { value: "linkedin", label: "LinkedIn" }, { value: "whatsapp", label: "WhatsApp Status" },
      ]},
    ],
  },
  {
    id: "website", name: "AI Website · Sites web", icon: "🌐", color: "#34d399",
    desc: "Site vitrine one-page complet (HTML), téléchargeable et hébergeable.",
    outputKind: "html",
    fields: [
      { key: "brand", label: "Nom de l'activité", type: "text", placeholder: "Garage AutoPlus", required: true },
      { key: "sector", label: "Secteur", type: "text", placeholder: "Garage automobile", required: true },
      { key: "description", label: "Description", type: "textarea", placeholder: "Mécanique générale, diagnostic électronique et entretien rapide à Cotonou." },
      { key: "contact", label: "Contact", type: "text", placeholder: "+229 97 00 00 00 · Douala…", required: false },
      { key: "color", label: "Couleur dominante", type: "select", options: [
        { value: "#f59e0b", label: "Ambre" }, { value: "#0ea5e9", label: "Bleu" }, { value: "#8b5cf6", label: "Violet" }, { value: "#10b981", label: "Vert" }, { value: "#e11d48", label: "Rouge" },
      ]},
    ],
  },
  {
    id: "video", name: "AI Video · Scripts pub", icon: "🎬", color: "#fb7185",
    desc: "Script vidéo publicitaire plan par plan, prêt à tourner au téléphone.",
    outputKind: "markdown",
    fields: [
      { key: "brand", label: "Activité", type: "text", placeholder: "Jus Bissap Fresh", required: true },
      { key: "goal", label: "Objectif de la vidéo", type: "textarea", placeholder: "Faire connaître notre bissap pastèque livré frais", required: true },
      { key: "duration", label: "Durée", type: "select", options: [
        { value: "15", label: "15 s (TikTok/Reels)" }, { value: "30", label: "30 s (pub)" }, { value: "60", label: "60 s (présentation)" },
      ]},
    ],
  },
  {
    id: "voice", name: "AI Voice · Voix off", icon: "🎙️", color: "#22d3ee",
    desc: "Script voix off optimisé + lecture vocale instantanée (synthèse du navigateur).",
    outputKind: "voice",
    fields: [
      { key: "brand", label: "Activité", type: "text", placeholder: "Radio Teranga FM", required: true },
      { key: "text", label: "Message à dire (ou laisse vide, je l'écris)", type: "textarea", placeholder: "Spot de 20 secondes pour notre promo de rentrée" },
      { key: "tone", label: "Ton", type: "select", options: [
        { value: "dynamique", label: "Dynamique" }, { value: "posé", label: "Posé / premium" }, { value: "chaleureux", label: "Chaleureux" },
      ]},
      { key: "lang", label: "Langue de lecture", type: "select", options: [
        { value: "fr-FR", label: "Français" }, { value: "en-US", label: "Anglais" },
        { value: "es-ES", label: "Espagnol" }, { value: "pt-PT", label: "Portugais" }, { value: "ar-SA", label: "Arabe" },
      ]},
    ],
  },
  {
    id: "music", name: "AI Music · Jingles", icon: "🎵", color: "#f472b6",
    desc: "Paroles de jingle publicitaire + structure de production.",
    outputKind: "markdown",
    fields: [
      { key: "brand", label: "Marque / artiste", type: "text", placeholder: "MoMo Market", required: true },
      { key: "style", label: "Style musical", type: "select", options: [
        { value: "afrobeats", label: "Afrobeats" }, { value: "amapiano", label: "Amapiano" }, { value: "coupé-décalé", label: "Coupé-décalé" }, { value: "rumba", label: "Rumba" }, { value: "hip-hop", label: "Hip-hop" },
      ]},
      { key: "mood", label: "Message", type: "text", placeholder: "La fraîcheur livrée en 10 minutes" },
    ],
  },
  {
    id: "agent", name: "AI Agent · Missions", icon: "🤖", color: "#94a3b8",
    desc: "Objectif → plan d'exécution avec checklist et livrables.",
    outputKind: "markdown",
    fields: [
      { key: "goal", label: "Objectif à exécuter", type: "textarea", placeholder: "Lancer la campagne de rentrée de ma papeterie en 7 jours", required: true },
      { key: "budget", label: "Budget (FCFA)", type: "text", placeholder: "50000" },
    ],
  },
  {
    id: "africa", name: "AI Africa · Pack Sectoriel", icon: "🌍", color: "#10b981",
    desc: "IA spécialisée entreprises africaines : restaurants, commerçants, hôtels, artistes & agences.",
    outputKind: "markdown",
    fields: [
      { key: "brand", label: "Nom de l'entreprise ou d'artiste", type: "text", placeholder: "Maquis Chez Aïcha / Studio Kora", required: true },
      { key: "sector", label: "Métier", type: "select", options: [
        { value: "restaurant", label: "🍲 Restaurant / Maquis / Traiteur" },
        { value: "commercant", label: "🛍️ Commerçant / Boutique / Mode" },
        { value: "hotel", label: "🏨 Hôtel / Résidence / Tourisme" },
        { value: "artiste", label: "🎤 Artiste / Musicien / Créateur" },
        { value: "agence", label: "📣 Agence de communication / Freelance" },
        { value: "entreprise", label: "🏢 PME / Services / Établissement" },
      ]},
      { key: "city", label: "Ville & pays", type: "text", placeholder: "Abidjan (Cocody), Côte d'Ivoire", required: true },
      { key: "offer", label: "Produit phare ou actualité", type: "textarea", placeholder: "Menu midi attiéké poisson braisé livré en 30 min", required: true },
      { key: "budget", label: "Budget promo en FCFA", type: "text", placeholder: "25000" },
    ],
  },
];

export function getTool(id: string): StudioTool | null {
  return STUDIO_TOOLS.find((t) => t.id === id) ?? null;
}

/* ------------------------------------------------------------------ */
/* Générateurs                                                         */
/* ------------------------------------------------------------------ */

const THEMES: Record<string, { a: string; b: string; c: string; text: string }> = {
  sunset: { a: "#7c2d12", b: "#f97316", c: "#e11d48", text: "#fff7ed" },
  ocean: { a: "#0c4a6e", b: "#0ea5e9", c: "#22d3ee", text: "#f0f9ff" },
  royal: { a: "#312e81", b: "#7c3aed", c: "#d946ef", text: "#faf5ff" },
  forest: { a: "#064e3b", b: "#10b981", c: "#a3e635", text: "#ecfdf5" },
  night: { a: "#0a0a0a", b: "#27272a", c: "#f59e0b", text: "#fef3c7" },
};

function wrapText(s: string, maxChars: number): string[] {
  const words = s.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) {
      lines.push(cur.trim());
      cur = w;
    } else cur += " " + w;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines.slice(0, 4);
}

const xml = (s: string) => escapeHtml(s).replace(/'/g, "&apos;");

export function posterSVG(p: Record<string, string>): string {
  const theme = THEMES[p.theme ?? "sunset"] ?? THEMES.sunset;
  const story = p.format === "story";
  const W = 1080, H = story ? 1920 : 1080;
  const brand = (p.brand ?? "Votre marque").slice(0, 40);
  const sloganLines = wrapText(p.slogan ?? "Votre message ici", story ? 20 : 22);
  const offer = (p.offer ?? "").slice(0, 40);
  const contact = (p.contact ?? "").slice(0, 60);
  const titleSize = story ? 92 : 84;
  const titleY = story ? 640 : 400;

  let pattern = "";
  for (let i = 0; i < 14; i++) {
    const x = (i * 97) % W;
    const y = story ? 1500 + (i % 3) * 90 : 800 + (i % 3) * 70;
    pattern += `<path d="M ${x} ${y} l 34 58 l -68 0 z" fill="${theme.text}" opacity="0.07"/>`;
  }
  for (let i = 0; i < 10; i++) {
    pattern += `<circle cx="${(i * 131 + 60) % W}" cy="${(i * 53 + 40) % 240}" r="${10 + (i % 3) * 8}" fill="${theme.text}" opacity="0.08"/>`;
  }

  const sloganTspans = sloganLines
    .map((l, i) => `<tspan x="80" dy="${i === 0 ? 0 : titleSize + 14}">${xml(l)}</tspan>`)
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${theme.a}"/><stop offset="0.55" stop-color="${theme.b}"/><stop offset="1" stop-color="${theme.c}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.85" cy="0.12" r="0.9">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.28"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <circle cx="${W - 140}" cy="${story ? 320 : 180}" r="190" fill="${theme.text}" opacity="0.1"/>
  <circle cx="${W - 140}" cy="${story ? 320 : 180}" r="120" fill="${theme.text}" opacity="0.12"/>
  ${pattern}
  <rect x="80" y="${story ? 420 : 220}" width="120" height="14" rx="7" fill="${theme.text}" opacity="0.9"/>
  <text x="80" y="${titleY}" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="${titleSize}" fill="${theme.text}">${sloganTspans}</text>
  ${offer ? `<g>
    <rect x="80" y="${titleY + sloganLines.length * (titleSize + 14) + 40}" width="${Math.min(offer.length * 34 + 90, 900)}" height="110" rx="55" fill="${theme.text}"/>
    <text x="125" y="${titleY + sloganLines.length * (titleSize + 14) + 112}" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="54" fill="${theme.a}">${xml(offer.toUpperCase())}</text>
  </g>` : ""}
  <text x="80" y="${H - 160}" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="46" fill="${theme.text}">${xml(brand)}</text>
  ${contact ? `<text x="80" y="${H - 100}" font-family="Arial, Helvetica, sans-serif" font-size="34" fill="${theme.text}" opacity="0.85">${xml(contact)}</text>` : ""}
  <text x="${W - 80}" y="${H - 48}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="${theme.text}" opacity="0.55">Créé avec AFRILEO AI</text>
</svg>`;
}

export function logoSVG(p: Record<string, string>): string {
  const brand = (p.brand ?? "MA MARQUE").slice(0, 30);
  const tagline = (p.tagline ?? "").slice(0, 44);
  const color = /^#[0-9a-fA-F]{6}$/.test(p.color ?? "") ? p.color! : "#f59e0b";
  const words = brand.split(/\s+/).filter(Boolean);
  const mono = (words.length >= 2 ? words[0][0] + words[1][0] : brand.slice(0, 2)).toUpperCase();
  const style = p.style ?? "hex";

  let mark = "";
  if (style === "hex") {
    mark = `<polygon points="400,70 530,145 530,295 400,370 270,295 270,145" fill="none" stroke="${color}" stroke-width="18"/>
    <polygon points="400,112 494,166 494,274 400,328 306,274 306,166" fill="${color}" opacity="0.16"/>
    <text x="400" y="256" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="116" fill="${color}">${xml(mono)}</text>`;
  } else if (style === "sun") {
    let rays = "";
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      rays += `<line x1="${400 + Math.cos(a) * 126}" y1="${220 + Math.sin(a) * 126}" x2="${400 + Math.cos(a) * 156}" y2="${220 + Math.sin(a) * 156}" stroke="${color}" stroke-width="12" stroke-linecap="round"/>`;
    }
    mark = `${rays}<circle cx="400" cy="220" r="102" fill="${color}"/>
    <text x="400" y="254" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="96" fill="#0b0f1a">${xml(mono)}</text>`;
  } else {
    mark = `<rect x="250" y="100" width="270" height="104" rx="18" fill="${color}"/>
    <rect x="290" y="224" width="270" height="104" rx="18" fill="none" stroke="${color}" stroke-width="12"/>
    <text x="385" y="176" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="68" fill="#0b0f1a">${xml((words[0] ?? brand).slice(0, 8).toUpperCase())}</text>
    <text x="425" y="298" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="60" fill="${color}">${xml((words[1] ?? "STUDIO").slice(0, 8).toUpperCase())}</text>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="#0b0f1a"/>
  ${mark}
  <text x="400" y="470" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="38" letter-spacing="2" fill="#e2e8f0">${xml(brand.toUpperCase())}</text>
  ${tagline ? `<text x="400" y="518" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#94a3b8">${xml(tagline)}</text>` : ""}
</svg>`;
}

const TONES: Record<string, { hook: string; style: string }> = {
  chaleureux: { hook: "On est ensemble !", style: "proche, familial, souriant" },
  premium: { hook: "L'excellence, tout simplement.", style: "sobre, élégant, valorisant" },
  energique: { hook: "C'est maintenant ou jamais !", style: "rythmé, urgent, direct" },
  humour: { hook: "Votre quartier va en parler 😄", style: "léger, complice, décalé" },
};

export function adCopy(p: Record<string, string>): string {
  const brand = p.brand ?? "Votre activité";
  const offer = p.offer ?? "votre offre exceptionnelle";
  const audience = p.audience ?? "vos clients du quartier";
  const sector = p.sector ?? "votre secteur";
  const tone = TONES[p.tone ?? "chaleureux"] ?? TONES.chaleureux;
  return [
    `# 📣 Campagne publicitaire — ${brand}`,
    `*Secteur : ${sector} · Cible : ${audience} · Ton : ${tone.style}*`,
    ``,
    `## 1. Accroches (teste les 3)`,
    `1. **« ${tone.hook} ${offer} chez ${brand}. »**`,
    `2. « ${audience}, vous méritez mieux. ${brand} vous le prouve cette semaine. »`,
    `3. « Pourquoi payer plus ? ${offer} — seulement chez ${brand}. »`,
    ``,
    `## 2. Argumentaire AIDA`,
    `- **Attention** — ${tone.hook} Une question qui pique : « Et si ${sector.includes("restaurant") ? "votre pause déjeuner devenait le meilleur moment de la journée" : "votre solution habituelle vous coûtait 2 fois trop cher"} ? »`,
    `- **Intérêt** — ${brand} propose ${offer}. Explique en 2 phrases ce qui te rend différent : qualité, rapidité, proximité, prix justes.`,
    `- **Désir** — Preuve sociale : « Déjà +100 clients satisfaits ce mois-ci » + photo/vidéo réelle de ${audience} en train d'en profiter.`,
    `- **Action** — « Écris-nous sur WhatsApp maintenant — offre valable 7 jours. » Un seul bouton, un seul numéro.`,
    ``,
    `## 3. Script radio / vocal (30 s)`,
    `> *(musique montante)* ${tone.hook} Ici ${brand} ! Cette semaine, profitez de ${offer}. ${brand}, c'est la qualité que ${audience} attendent, au prix juste. Contactez-nous sur WhatsApp ou passez nous voir. ${brand} — on est ensemble ! *(fin musicale)*`,
    ``,
    `## 4. Déclinaisons canaux`,
    `- **WhatsApp Status :** visuel affiche (Studio IA) + « ${offer} · Réponds à ce statut pour réserver ».`,
    `- **Facebook :** post accroche n°2 + photo réelle + boost 3 000 FCFA sur ton quartier.`,
    `- **TikTok :** vidéo 15 s « avant/après » ou coulisses, son tendance local.`,
    `- **Flyer :** affiche carrée + QR code vers ton WhatsApp.`,
    ``,
    `## 5. Mesure du succès`,
    `| Indicateur | Objectif semaine 1 |`,
    `|---|---|`,
    `| Messages WhatsApp reçus | 50+ |`,
    `| Commandes / réservations | 15+ |`,
    `| Coût par client | < 1 000 FCFA |`,
  ].join("\n");
}

const NETWORK_META: Record<string, { name: string; hashtags: string; time: string }> = {
  facebook: { name: "Facebook", hashtags: "#Afrique #BonPlan #LocalBusiness", time: "12 h – 13 h et 19 h – 21 h" },
  instagram: { name: "Instagram", hashtags: "#Reels #Africa #MadeInAfrica #Inspiration", time: "11 h – 13 h et 18 h – 20 h" },
  tiktok: { name: "TikTok", hashtags: "#PourToi #AfricaTikTok #Tendance", time: "17 h – 22 h" },
  linkedin: { name: "LinkedIn", hashtags: "#Business #Afrique #Croissance", time: "8 h – 10 h (mar. – jeu.)" },
  whatsapp: { name: "WhatsApp Status", hashtags: "(pas de hashtags — ajoute le lien catalogue)", time: "8 h, 12 h 30 et 19 h" },
};

export function socialPosts(p: Record<string, string>): string {
  const brand = p.brand ?? "Votre compte";
  const topic = p.topic ?? "votre nouveauté";
  const net = NETWORK_META[p.network ?? "facebook"] ?? NETWORK_META.facebook;
  return [
    `# 📱 Campagne ${net.name} — ${brand}`,
    `*Sujet : ${topic} · Meilleurs horaires : ${net.time}*`,
    ``,
    `## Post 1 — Annonce (lundi)`,
    `🚨 Nouveau chez ${brand} !`,
    ``,
    `${topic}.`,
    `On vous avait promis du lourd… le voilà. 😍`,
    ``,
    `👉 Écrivez-nous en privé pour être servi en premier.`,
    `${net.hashtags} #${brand.replace(/[^a-zA-Z0-9]/g, "")}`,
    ``,
    `*Visuel conseillé : affiche Studio IA, format carré, offre en gros.*`,
    ``,
    `## Post 2 — Preuve & coulisses (mercredi)`,
    `Vous êtes déjà nombreux à tester ${topic} 🔥`,
    ``,
    `« Meilleure découverte du mois » — c'est vous qui le dites 🙏`,
    `Voici les coulisses de chez ${brand} 👇 *(vidéo 15 s : préparation, équipe, sourire)*`,
    ``,
    `Tag quelqu'un qui doit voir ça ⤵️`,
    `${net.hashtags}`,
    ``,
    `## Post 3 — Urgence & offre (vendredi)`,
    `⏳ Derniers jours !`,
    ``,
    `${topic} — et ce week-end seulement, on vous gâte : livraison offerte / remise spéciale pour les 20 premiers.`,
    ``,
    `1️⃣ Commentez « JE VEUX »`,
    `2️⃣ On vous écrit en privé`,
    `3️⃣ Vous profitez avant tout le monde 😎`,
    `${net.hashtags}`,
    ``,
    `## Calendrier de la semaine`,
    `- **Lun** Post 1 + story sondage · **Mar** story coulisses · **Mer** Post 2 + réponses commentaires`,
    `- **Jeu** story témoignage client · **Ven** Post 3 + boost 2 000 FCFA · **Sam** repost clients · **Dim** bilan stats`,
    ``,
    `> 🎯 Règle d'or : réponds à CHAQUE commentaire et message en moins d'une heure. L'algorithme récompense les conversations.`,
  ].join("\n");
}

export function websiteHTML(p: Record<string, string>): string {
  const brand = p.brand ?? "Mon Activité";
  const sector = p.sector ?? "Services";
  const desc = p.description ?? `${brand} vous accompagne avec des ${sector.toLowerCase()} de qualité, pensés pour vous.`;
  const contact = p.contact ?? "contact@monactivite.africa";
  const color = /^#[0-9a-fA-F]{6}$/.test(p.color ?? "") ? p.color! : "#f59e0b";
  const e = escapeHtml;
  const services: Record<string, string[]> = {
    restaurant: ["Menu du jour", "Plats à emporter", "Livraison rapide", "Événements & traiteur"],
    hôtel: ["Chambres confortables", "Petit-déjeuner inclus", "Salle de conférence", "Navette aéroport"],
    hotel: ["Chambres confortables", "Petit-déjeuner inclus", "Salle de conférence", "Navette aéroport"],
    garage: ["Diagnostic électronique", "Vidange & entretien", "Freinage & pneus", "Dépannage"],
    boutique: ["Nouveautés chaque semaine", "Livraison 24 h", "Paiement Mobile Money", "Retours faciles"],
  };
  const key = Object.keys(services).find((k) => sector.toLowerCase().includes(k));
  const feats = services[key ?? ""] ?? ["Qualité garantie", "Prix justes", "Service rapide", "Support 7 j/7"];
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${e(brand)} — ${e(sector)}</title>
<meta name="description" content="${e(desc.slice(0, 150))}"/>
<style>
:root{--c:${color};--bg:#0b0f1a;--card:#121828;--tx:#e2e8f0;--mut:#94a3b8}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:system-ui,-apple-system,'Segoe UI',sans-serif;background:var(--bg);color:var(--tx);line-height:1.6}
.wrap{max-width:1080px;margin:0 auto;padding:0 24px}
nav{display:flex;justify-content:space-between;align-items:center;padding:20px 0}
.logo{font-weight:800;font-size:20px}.logo span{color:var(--c)}
.btn{display:inline-block;background:var(--c);color:#0b0f1a;font-weight:700;padding:14px 28px;border-radius:12px;text-decoration:none;transition:.2s}
.btn:hover{transform:translateY(-2px);filter:brightness(1.1)}
.hero{padding:90px 0 70px;text-align:center;background:radial-gradient(60% 80% at 50% 0%,color-mix(in srgb,var(--c) 18%,transparent),transparent)}
h1{font-size:clamp(34px,6vw,58px);font-weight:800;line-height:1.1;margin-bottom:20px}
h1 em{color:var(--c);font-style:normal}
.sub{color:var(--mut);font-size:19px;max-width:640px;margin:0 auto 34px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px;padding:50px 0}
.card{background:var(--card);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:26px}
.card h3{margin-bottom:8px;font-size:17px}.card p{color:var(--mut);font-size:14px}
.dot{width:38px;height:38px;border-radius:10px;background:color-mix(in srgb,var(--c) 22%,transparent);display:flex;align-items:center;justify-content:center;margin-bottom:14px;color:var(--c);font-weight:800}
section h2{font-size:30px;font-weight:800;text-align:center;margin-bottom:6px}
.center{text-align:center;color:var(--mut)}
.cta{margin:60px 0;background:linear-gradient(120deg,color-mix(in srgb,var(--c) 25%,var(--card)),var(--card));border:1px solid color-mix(in srgb,var(--c) 35%,transparent);border-radius:22px;padding:50px;text-align:center}
footer{border-top:1px solid rgba(255,255,255,.07);padding:28px 0;color:var(--mut);font-size:13px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px}
</style>
</head>
<body>
<div class="wrap">
<nav><div class="logo">${e(brand.split(" ")[0])}<span>.</span></div><a class="btn" href="#contact">Nous contacter</a></nav>
</div>
<header class="hero"><div class="wrap">
<h1>${e(brand)}<br/><em>${e(sector)}</em> d'excellence</h1>
<p class="sub">${e(desc)}</p>
<a class="btn" href="#contact">Demander un devis gratuit</a>
</div></header>
<main class="wrap">
<section><h2>Nos services</h2><p class="center">Ce que nous faisons de mieux, pour vous.</p>
<div class="grid">
${feats.map((f, i) => `<div class="card"><div class="dot">${i + 1}</div><h3>${e(f)}</h3><p>Un service pensé pour votre quotidien, avec le souci du détail qui fait la différence.</p></div>`).join("\n")}
</div></section>
<section class="cta" id="contact">
<h2>Parlons de votre besoin</h2>
<p class="center" style="margin:10px 0 26px">Réponse rapide, devis gratuit, sans engagement.</p>
<a class="btn" href="tel:${e(contact.replace(/[^+0-9]/g, ""))}">${e(contact)}</a>
</section>
</main>
<div class="wrap"><footer><span>© ${new Date().getFullYear()} ${e(brand)} — Tous droits réservés.</span><span>Site généré avec ⚡ AFRILEO AI</span></footer></div>
</body>
</html>`;
}

export function videoScript(p: Record<string, string>): string {
  const brand = p.brand ?? "Votre marque";
  const goal = p.goal ?? "votre offre";
  const dur = parseInt(p.duration ?? "30", 10);
  const scenes = dur <= 15
    ? [
        ["0–3 s", "Hook visuel : gros plan produit / situation problème", "« Stop ! Regarde ça 👀 »", "Texte écran : LE PROBLÈME"],
        ["3–9 s", "Solution en action, 2 cuts rapides, coulisses", `« ${brand} règle ça en un clin d'œil. »`, "Texte écran : LA SOLUTION"],
        ["9–15 s", "Offre + logo + geste vers le bouton", "« Écris-nous maintenant, places limitées ! »", "CTA : COMMANDER"],
      ]
    : dur <= 30
    ? [
        ["0–4 s", "Hook : question face caméra, énergie haute", "« Et si vous arrêtiez de perdre du temps avec ça ? »", "LE PROBLÈME"],
        ["4–12 s", "Démonstration produit/service, plans serrés", `« Chez ${brand}, voilà comment on fait… »`, "3 BÉNÉFICES"],
        ["12–20 s", "Témoignage client réel ou avant/après", "« Depuis que j'ai découvert ${brand}, tout a changé. »", "PREUVE SOCIALE"],
        ["20–30 s", "Offre + contact + logo animé", `« ${goal}. Cette semaine seulement. Contactez ${brand} ! »`, "CTA + CONTACT"],
      ]
    : [
        ["0–5 s", "Hook cinématique : lieu emblématique + visage", "« Ceci est l'histoire de ${brand}. »", "TITRE"],
        ["5–20 s", "Le problème vécu par la cible, mises en situation", "« Chaque jour, ${goal} semblait impossible… »", "CONTEXTE"],
        ["20–38 s", "La solution : équipe, savoir-faire, détails qui rassurent", `« ${brand} a pensé à tout : qualité, rapidité, prix justes. »`, "BÉNÉFICES"],
        ["38–50 s", "Preuves : clients, chiffres, coulisses", "« Ils nous font déjà confiance. »", "TÉMOIGNAGES"],
        ["50–60 s", "Offre + appel à l'action + logo", "« Rejoignez-les. Écrivez-nous aujourd'hui. »", "CTA FINAL"],
      ];
  return [
    `# 🎬 Script vidéo ${dur} s — ${brand}`,
    `*Objectif : ${goal} · Tournage possible au smartphone, lumière du jour, micro-cravate à 5 000 FCFA.*`,
    ``,
    `## Découpage plan par plan`,
    ...scenes.flatMap(([t, visual, vo, screen]) => [
      `### ⏱ ${t}`,
      `- **Image :** ${visual}`,
      `- **Voix off :** ${vo}`,
      `- **Texte écran :** ${screen}`,
      ``,
    ]),
    `## Checklist de tournage`,
    `- [ ] Filmer en vertical 9:16 (TikTok/Reels/Status).`,
    `- [ ] 3 prises minimum par plan, garder la plus naturelle.`,
    `- [ ] Son tendance local en fond à -18 dB sous la voix.`,
    `- [ ] Sous-titres brûlés (85 % regardent sans le son).`,
    `- [ ] Générer la voix off dans **AI Voice** puis monter avec CapCut (gratuit).`,
    ``,
    `> 🎯 Publie 3 variantes du hook les 3 premiers jours : garde celle qui retient le plus (rétention > 60 % à 3 s).`,
  ].join("\n").replaceAll("${brand}", brand);
}

export function voiceScript(p: Record<string, string>): { script: string; markdown: string } {
  const brand = p.brand ?? "votre activité";
  const tone = p.tone ?? "dynamique";
  const raw = (p.text ?? "").trim();
  const script = raw.length > 20
    ? raw
    : `${tone === "posé" ? "Bienvenue chez" : "Hey, c'est"} ${brand} ! ${tone === "dynamique" ? "Cette semaine, on vous gâte :" : "Nous vous proposons"} une offre exceptionnelle, pensée pour vous. Qualité, rapidité, et le sourire en bonus. Contactez ${brand} dès maintenant sur WhatsApp, ou passez nous voir. ${brand} — on est ensemble !`;
  const markdown = [
    `# 🎙️ Voix off — ${brand}`,
    `*Ton : ${tone} · Durée estimée : ${Math.max(10, Math.round(script.split(/\s+/).length / 2.6))} s*`,
    ``,
    `## Script optimisé (lis-le ou clique sur « Écouter »)`,
    `> ${script}`,
    ``,
    `## Direction d'enregistrement`,
    `- **Rythme :** ${tone === "dynamique" ? "170 mots/min, sourire dans la voix, attaque franche" : tone === "posé" ? "130 mots/min, pauses nettes, voix basse et posée" : "150 mots/min, chaleur et proximité"}.`,
    `- **Respiration :** une pause de 0,4 s après chaque phrase courte.`,
    `- **Musique :** fond ${tone === "posé" ? "piano/afro-soul" : "afrobeats instrumental"} à -18 dB.`,
    `- **Matériel :** smartphone + app dictaphone, pièce avec rideaux (anti-écho), à 15 cm de la bouche.`,
    ``,
    `> 💡 La lecture vocale utilise la synthèse de ton appareil (gratuite, hors-ligne). Pour une voix studio multilingue, connecte une clé API voix dans une prochaine version.`,
  ].join("\n");
  return { script, markdown };
}

export function musicJingle(p: Record<string, string>): string {
  const brand = p.brand ?? "Ma Marque";
  const style = p.style ?? "afrobeats";
  const mood = p.mood ?? "la qualité au meilleur prix";
  const bpm: Record<string, number> = { afrobeats: 104, amapiano: 112, "coupé-décalé": 128, rumba: 92, "hip-hop": 90 };
  return [
    `# 🎵 Jingle ${style} — ${brand}`,
    `*BPM conseillé : ${bpm[style] ?? 104} · Durée : 20–30 s · Message : ${mood}*`,
    ``,
    `## Refrain (le hook — à répéter 2×)`,
    `🎶 ${brand}, ${brand} ! (eh eh !)`,
    `🎶 ${mood} — c'est chez ${brand} ! (on est ensemble !)`,
    `🎶 ${brand}, ${brand} ! (tout le monde !)`,
    `🎶 La qualité sans se prendre la tête, yeah !`,
    ``,
    `## Couplet (8 mesures)`,
    `Tu cherchais, tu tournais, tu perdais ton temps,`,
    `Maintenant tu sais où c'est, c'est ${brand} évidemment,`,
    `Du quartier jusqu'au centre, tout le monde en parle,`,
    `${mood}, y'a pas photo, y'a pas débat !`,
    ``,
    `## Structure de production`,
    `1. **Intro (2 s)** — logotipo sonore : 3 notes signature + « ${brand} ! »`,
    `2. **Refrain (10 s)** — voix lead + chœurs réponse, log drum ${style === "amapiano" ? "très présent" : "léger"}.`,
    `3. **Couplet (8 s)** — flow décontracté, basse ronde.`,
    `4. **Outro (4 s)** — refrain a cappella + CTA parlé : « Retrouvez ${brand} sur WhatsApp ! »`,
    ``,
    `## Production à petit budget`,
    `- Instrumental libre de droits style ${style} (YouTube Audio Library / BeatStars free).`,
    `- Enregistrement voix au téléphone + CapCut/BandLab (gratuit).`,
    `- Fais chanter le refrain par 3 amis = effet « tout le quartier chante ».`,
    ``,
    `> 🎯 Le jingle doit pouvoir être fredonné après UNE écoute. Si le refrain ne rentre pas, simplifie-le.`,
  ].join("\n");
}

export function agentPlan(p: Record<string, string>): string {
  const goal = p.goal ?? "votre objectif";
  const budget = parseInt((p.budget ?? "0").replace(/\D/g, ""), 10) || 0;
  const money = (ratio: number) => Math.round(budget * ratio).toLocaleString("fr-FR");
  return [
    `# 🤖 Mission : ${goal}`,
    budget ? `*Budget alloué : ${budget.toLocaleString("fr-FR")} FCFA*` : `*Budget : à définir*`,
    ``,
    `## Phase 1 — Préparer (J1)`,
    `- [ ] Écrire le résultat mesurable : « ${goal} » = terminé quand **3 indicateurs** sont atteints.`,
    `- [ ] Lister les ressources : temps disponible, contacts, outils AFRILEO.`,
    `- [ ] Bloquer 1 h/jour dans l'agenda pendant 7 jours.`,
    ``,
    `## Phase 2 — Produire les livrables (J2–J3)`,
    `- [ ] Affiche publicitaire → **Studio IA · Affiches** (2 min).`,
    `- [ ] 3 posts réseaux → **AI Social** (2 min).`,
    `- [ ] Script vidéo 15 s → **AI Video** + voix off → **AI Voice**.`,
    `- [ ] Page web si besoin → **AI Website** (téléchargeable).`,
    ``,
    `## Phase 3 — Diffuser (J4–J6)`,
    `- [ ] J4 : WhatsApp Status + catalogue + 2 groupes de quartier.`,
    `- [ ] J5 : post Facebook + boost ${budget ? money(0.5) + " FCFA" : "ciblé"} sur 5 km.`,
    `- [ ] J6 : vidéo TikTok + story coulisses + relance des prospects.`,
    ``,
    `## Phase 4 — Mesurer & itérer (J7)`,
    `- [ ] Compter : messages reçus, ventes, coût par client.`,
    `- [ ] Doubler ce qui marche, couper ce qui ne marche pas.`,
    `- [ ] Planifier la semaine 2 avec les apprentissages.`,
    ``,
    budget ? `## Répartition budget\n- 50 % (${money(0.5)} F) publicité ciblée · 30 % (${money(0.3)} F) micro-influenceurs · 20 % (${money(0.2)} F) supports & imprévus.` : ``,
    ``,
    `> ✅ Chaque livrable ci-dessus est générable immédiatement dans AFRILEO. Coche les cases au fur et à mesure : la checklist EST le plan d'exécution.`,
  ].join("\n");
}

export function slidesHTML(p: Record<string, string>): string {
  const brand = p.brand ?? "AFRILEO Présentation";
  const topic = p.topic ?? "Notre vision et plan d'action";
  const audience = p.audience ?? "Partenaires & clients";
  const color = /^#[0-9a-fA-F]{6}$/.test(p.theme ?? "") ? p.theme! : "#f59e0b";
  const e = escapeHtml;
  const slides = [
    { badge: "01 · OUVERTURE", title: brand, sub: topic, bullets: [`Présentation dédiée à : ${audience}`, "Conçue avec AFRILEO AI Studio", "Utilisez les flèches ◀ ▶ ou les boutons ci-dessous"] },
    { badge: "02 · CONSTAT & OPPORTUNITÉ", title: "Pourquoi agir maintenant ?", sub: `Le besoin concret autour de « ${topic.slice(0, 80)} »`, bullets: ["Une demande locale forte et encore mal servie", "Des solutions actuelles trop lentes ou trop coûteuses", "Une opportunité immédiate de prendre une longueur d'avance"] },
    { badge: "03 · NOTRE SOLUTION", title: `La réponse ${brand}`, sub: "Simple, accessible et pensée pour le terrain", bullets: ["1. Proposition claire et résultat mesurable dès la 1re semaine", "2. Parcours mobile-first (WhatsApp, Mobile Money, proximité)", "3. Qualité constante et accompagnement réactif"] },
    { badge: "04 · MODÈLE & IMPACT", title: "Création de valeur", sub: "Des indicateurs concrets et durables", bullets: ["Coût maîtrisé et tarification adaptée en FCFA", "Bouche-à-oreille accéléré par la preuve sociale", "Montée en puissance progressive sur 30, 60 et 90 jours"] },
    { badge: "05 · FEUILLE DE ROUTE", title: "Plan d'exécution en 3 étapes", sub: "Du lancement aux premiers résultats", bullets: ["Semaine 1 : Lancement pilote & premiers retours terrain", "Semaine 2–3 : Amplification digitale & partenariats locaux", "Mois 2+ : Fidélisation, optimisation et passage à l'échelle"] },
    { badge: "06 · CONCLUSION", title: "Passons à l'action ensemble", sub: `${brand} — prêt à démarrer dès aujourd'hui`, bullets: ["Décision rapide sur la phase pilote", "Objectifs partagés et suivi hebdomadaire", "Merci pour votre attention ! Questions & échanges"] },
  ];
  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${e(brand)} — Présentation</title>
<style>
:root{--c:${color};--bg:#070b14;--card:#101829;--tx:#f1f5f9;--mut:#94a3b8}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:system-ui,-apple-system,sans-serif;background:var(--bg);color:var(--tx);height:100vh;display:flex;flex-direction:column;overflow:hidden}
.deck{flex:1;position:relative;display:flex;align-items:center;justify-content:center;padding:28px;background:radial-gradient(70% 70% at 80% 15%,color-mix(in srgb,var(--c) 20%,transparent),transparent)}
.slide{display:none;max-width:860px;width:100%;background:var(--card);border:1px solid rgba(255,255,255,.09);border-radius:24px;padding:42px;box-shadow:0 24px 60px rgba(0,0,0,.55);animation:fade .35s ease}
.slide.active{display:block}
@keyframes fade{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.badge{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.14em;color:var(--c);background:color-mix(in srgb,var(--c) 15%,transparent);padding:5px 12px;border-radius:99px;margin-bottom:16px}
h1{font-size:clamp(24px,4vw,42px);line-height:1.15;margin-bottom:10px}
.sub{color:var(--mut);font-size:16px;margin-bottom:24px}
ul{list-style:none;display:grid;gap:12px}
li{background:rgba(255,255,255,.03);border-left:3px solid var(--c);padding:12px 16px;border-radius:0 12px 12px 0;font-size:15px}
.bar{display:flex;align-items:center;justify-content:space-between;padding:12px 24px;border-top:1px solid rgba(255,255,255,.08);background:#0b1020;font-size:13px;color:var(--mut)}
.btns{display:flex;gap:8px}
button{background:var(--c);color:#090d16;border:0;font-weight:800;padding:8px 16px;border-radius:10px;cursor:pointer}
button.sec{background:rgba(255,255,255,.08);color:var(--tx)}
</style></head><body>
<div class="deck">
${slides.map((s, i) => `<section class="slide${i === 0 ? " active" : ""}"><span class="badge">${e(s.badge)}</span><h1>${e(s.title)}</h1><p class="sub">${e(s.sub)}</p><ul>${s.bullets.map((b) => `<li>${e(b)}</li>`).join("")}</ul></section>`).join("")}
</div>
<div class="bar">
  <span>📊 ${e(brand)} · <strong id="cnt">1 / ${slides.length}</strong></span>
  <div class="btns">
    <button class="sec" onclick="go(-1)">◀ Préc.</button>
    <button onclick="go(1)">Suiv. ▶</button>
  </div>
</div>
<script>
let i=0;const sl=[...document.querySelectorAll('.slide')],cnt=document.getElementById('cnt');
function go(d){sl[i].classList.remove('active');i=(i+d+sl.length)%sl.length;sl[i].classList.add('active');cnt.textContent=(i+1)+' / '+sl.length;}
document.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key===' ')go(1);if(e.key==='ArrowLeft')go(-1);});
</script></body></html>`;
}

export function africaPack(p: Record<string, string>): string {
  const brand = p.brand ?? "Votre entreprise";
  const city = p.city ?? "Abidjan, Côte d'Ivoire";
  const offer = p.offer ?? "votre offre phare";
  const sector = p.sector ?? "commercant";
  const budget = parseInt((p.budget ?? "25000").replace(/\D/g, ""), 10) || 25000;
  const f = (r: number) => Math.round(budget * r).toLocaleString("fr-FR") + " FCFA";

  const playbooks: Record<string, { label: string; catalog: string[]; localHook: string; partner: string; radio: string }> = {
    restaurant: {
      label: "Restaurant / Maquis / Traiteur",
      catalog: ["Formule Midi Express + boisson fraîche", "Plat Signature Familial (4 pers.)", "Abonnement Semaine Bureau (5 repas = livraison offerte)"],
      localHook: `À ${city}, celui qui montre la fumée du grill à 11 h 15 gagne la commande de midi !`,
      partner: "Livreurs moto du quartier + bureaux/banques dans un rayon de 2 km",
      radio: `« Midi approche à ${city} ! Chez ${brand}, ${offer} vous attend tout chaud. Commandez sur WhatsApp, payez par Orange Money, MTN MoMo ou Wave, et savourez ! »`,
    },
    commercant: {
      label: "Commerçant / Boutique / Mode",
      catalog: ["Pack Découverte (best-seller)", "Édition Limitée de la semaine", "Offre Duo (-15 % sur le 2e article)"],
      localHook: `À ${city}, la confiance fait la vente : montre le produit porté/utilisé en vidéo réelle + paiement Mobile Money sans friction.`,
      partner: "2 créatrices TikTok/Instagram locales (5k–25k abonnés) en échange produit + commission",
      radio: `« Nouvel arrivage chez ${brand} à ${city} ! ${offer}. Quantités limitées — réservez vite sur WhatsApp, livraison express dans toute la ville ! »`,
    },
    hotel: {
      label: "Hôtel / Résidence / Tourisme",
      catalog: ["Escapade Week-end (2 nuits + petit-déjeuner offert)", "Séjour Affaires (Wi-Fi fibre + navette)", "Pack Journée Détente / Événement"],
      localHook: `À ${city}, 70 % des réservations directes se concluent sur WhatsApp quand la réponse arrive en moins de 10 minutes avec photos HD.`,
      partner: "Agences de voyage, chauffeurs VTC aéroport et organisateurs d'événements",
      radio: `« Besoin de calme et de confort à ${city} ? Découvrez ${brand} : ${offer}. Réservation immédiate par WhatsApp et Mobile Money ! »`,
    },
    artiste: {
      label: "Artiste / Musicien / Créateur",
      catalog: ["Extrait refrain 15 s (challenge danse/playback)", "Version acoustique / coulisses studio", "Pack Booking Showcase / Événement privé"],
      localHook: `Depuis ${city}, un refrain de 12 secondes repris par 10 créateurs locaux vaut plus qu'un gros panneau d'affichage.`,
      partner: "DJ de maquis/clubs, danseurs TikTok, radios campus et blogs urbains",
      radio: `« Le nouveau son qui fait bouger ${city} ! C'est ${brand} avec ${offer}. Disponible partout — écoute, partage et rejoins le mouvement ! »`,
    },
    agence: {
      label: "Agence de communication / Freelance",
      catalog: ["Pack Visibilité PME (affiche + 12 posts + WhatsApp)", "Pack Lancement Vidéo + Sponsoring", "Accompagnement mensuel clé en main"],
      localHook: `Les PME de ${city} n'achètent pas du « design » : elles achètent plus de clients sur WhatsApp dès ce mois-ci.`,
      partner: "Imprimeurs, photographes, associations de commerçants et incubateurs",
      radio: `« Entrepreneurs de ${city}, donnez à votre marque l'image qu'elle mérite ! Avec ${brand}, profitez de ${offer}. Diagnostic gratuit sur WhatsApp ! »`,
    },
    entreprise: {
      label: "PME / Services / Établissement",
      catalog: ["Diagnostic / Devis rapide gratuit", "Forfait Essentiel Mensuel", "Offre Parrainage Client (-20 %)"],
      localHook: `À ${city}, la réactivité et la preuve par les témoignages clients transforment les curieux en contrats fidèles.`,
      partner: "Entreprises complémentaires de votre zone et réseaux professionnels locaux",
      radio: `« À ${city}, faites confiance à ${brand} ! ${offer}. Qualité professionnelle, tarifs clairs et paiement Mobile Money accepté. »`,
    },
  };

  const pb = playbooks[sector] ?? playbooks.commercant;
  return [
    `# 🌍 Pack AI Africa — ${brand}`,
    `*Secteur : ${pb.label} · Zone : ${city} · Budget : ${budget.toLocaleString("fr-FR")} FCFA*`,
    ``,
    `## 1. L'angle gagnant sur ton marché`,
    `> 💡 ${pb.localHook}`,
    ``,
    `## 2. Catalogue WhatsApp Business prêt à créer`,
    ...pb.catalog.map((c, i) => `${i + 1}. **${c}** — ajoute une vraie photo lumineuse + prix affiché en FCFA + lien de commande directe.`),
    ``,
    `## 3. Message d'accueil automatique WhatsApp (à copier)`,
    `> Bonjour et bienvenue chez **${brand}** (${city}) 👋 ! Aujourd'hui : **${offer}**. Tapez **1** pour commander/réserver, **2** pour nos tarifs en FCFA, **3** pour notre localisation. Paiement accepté : Orange Money, MTN MoMo, Wave et espèces.`,
    ``,
    `## 4. Répartition optimale de tes ${budget.toLocaleString("fr-FR")} FCFA (14 jours)`,
    `| Poste d'investissement | Montant | Action terrain |`,
    `|---|---|---|`,
    `| Boost Facebook/Instagram géolocalisé (${city}) | ${f(0.45)} | Cibler 5–10 km autour de ton activité avec bouton WhatsApp |`,
    `| Micro-influenceurs & partenaires locaux | ${f(0.35)} | ${pb.partner} |`,
    `| Supports QR & bonus fidélité | ${f(0.2)} | Flyers QR WhatsApp + offre parrainage client |`,
    ``,
    `## 5. Spot Radio / Criée Vocale 20 s`,
    `> ${pb.radio}`,
    ``,
    `## 6. Plan d'attaque 14 jours`,
    `- [ ] **J1–J2** : Configurer WhatsApp Business (catalogue + réponse rapide + étiquettes clients : *Nouveau*, *Payé OM/Wave*, *À relancer*).`,
    `- [ ] **J3–J5** : Générer l'affiche dans **AI Studio** + 1 vidéo coulisses 15 s sur TikTok/Statut WhatsApp.`,
    `- [ ] **J6–J10** : Lancer le boost local (${f(0.45)}) + activer les partenaires (${pb.partner}).`,
    `- [ ] **J11–J14** : Relancer par liste de diffusion WhatsApp tous les contacts non convertis avec un bonus 48 h.`,
  ].join("\n");
}

export function buildVideoMeta(p: Record<string, string>): Record<string, string> {
  const brand = p.brand ?? "Votre marque";
  const goal = p.goal ?? "votre offre";
  const dur = p.duration ?? "30";
  const scenes = [
    { badge: "HOOK · 0-3s", headline: "Stop ! Regarde ça 👀", sub: goal, vo: `Stop ! Tu cherches ${goal} ?` },
    { badge: "SOLUTION", headline: brand, sub: "Qualité · Rapidité · Prix juste", vo: `Avec ${brand}, profite d'une solution rapide et pensée pour toi.` },
    { badge: "PREUVE", headline: "100% Approuvé 🔥", sub: "Déjà adopté par nos clients", vo: `Ils nous font déjà confiance chaque jour.` },
    { badge: "ACTION", headline: "Écris-nous sur WhatsApp !", sub: `Offre limitée · ${brand}`, vo: `Contacte ${brand} dès maintenant sur WhatsApp !` },
  ];
  return { duration: dur, brand, goal, scenes: JSON.stringify(scenes) };
}

export function runStudioTool(tool: StudioTool, params: Record<string, string>): { title: string; output: string; meta: Record<string, string> } {
  const brand = params.brand ?? params.goal ?? "Création";
  switch (tool.id) {
    case "poster":
      return { title: `Affiche — ${brand}`, output: posterSVG(params), meta: { format: params.format ?? "carre", theme: params.theme ?? "sunset" } };
    case "logo":
      return { title: `Logo — ${brand}`, output: logoSVG(params), meta: { style: params.style ?? "hex" } };
    case "slides":
      return { title: `Présentation — ${brand}`, output: slidesHTML(params), meta: { theme: params.theme ?? "#f59e0b" } };
    case "ad":
      return { title: `Campagne — ${brand}`, output: adCopy(params), meta: {} };
    case "social":
      return { title: `Posts ${params.network ?? ""} — ${brand}`, output: socialPosts(params), meta: {} };
    case "website":
      return { title: `Site web — ${brand}`, output: websiteHTML(params), meta: {} };
    case "video":
      return { title: `Vidéo pub — ${brand}`, output: videoScript(params), meta: buildVideoMeta(params) };
    case "voice": {
      const v = voiceScript(params);
      return { title: `Voix off — ${brand}`, output: v.markdown, meta: { script: v.script, tone: params.tone ?? "dynamique", lang: params.lang ?? "fr-FR" } };
    }
    case "music":
      return { title: `Jingle — ${brand}`, output: musicJingle(params), meta: { style: params.style ?? "afrobeats", brand, mood: params.mood ?? "la qualité au meilleur prix" } };
    case "agent":
      return { title: `Mission — ${brand.slice(0, 60)}`, output: agentPlan(params), meta: {} };
    case "africa":
      return { title: `AI Africa — ${brand}`, output: africaPack(params), meta: { sector: params.sector ?? "commercant", city: params.city ?? "" } };
  }
}