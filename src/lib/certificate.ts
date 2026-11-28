import { escapeHtml } from "@/lib/utils";

const xml = (s: string) => escapeHtml(s).replace(/'/g, "&apos;");

export function certificateSVG(opts: {
  name: string;
  examTitle: string;
  score: number;
  total: number;
  date: Date;
  reference: string;
}): string {
  const pct = Math.round((opts.score / Math.max(1, opts.total)) * 100);
  const dateFr = opts.date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const title = opts.examTitle.replace(/^Examen blanc — /, "");
  const mention = pct >= 95 ? "avec les Félicitations du Jury" : pct >= 90 ? "avec la mention Très Bien" : "avec la mention Bien";

  let rays = "";
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    rays += `<line x1="${1210 + Math.cos(a) * 66}" y1="${790 + Math.sin(a) * 66}" x2="${1210 + Math.cos(a) * 82}" y2="${790 + Math.sin(a) * 82}" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>`;
  }

  let pattern = "";
  for (let i = 0; i < 16; i++) {
    pattern += `<path d="M ${90 + i * 82} 905 l 20 34 l -40 0 z" fill="#f59e0b" opacity="0.10"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="990" viewBox="0 0 1400 990">
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbbf24"/><stop offset="0.55" stop-color="#f97316"/><stop offset="1" stop-color="#f43f5e"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0" r="1">
      <stop offset="0" stop-color="#f97316" stop-opacity="0.16"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1400" height="990" fill="#0b1020"/>
  <rect width="1400" height="990" fill="url(#glow)"/>
  <rect x="28" y="28" width="1344" height="934" rx="18" fill="none" stroke="url(#gold)" stroke-width="4"/>
  <rect x="44" y="44" width="1312" height="902" rx="12" fill="none" stroke="#f59e0b" stroke-opacity="0.35" stroke-width="1.5"/>
  ${pattern}
  <text x="700" y="150" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="26" letter-spacing="10" fill="#f59e0b">AFRILEO ACADEMY</text>
  <text x="700" y="235" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="64" fill="#e8edf6">Certificat de Réussite</text>
  <rect x="560" y="268" width="280" height="5" rx="2.5" fill="url(#gold)"/>
  <text x="700" y="345" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#8b96ab">Ce certificat est décerné à</text>
  <text x="700" y="440" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="72" fill="#fbbf24">${xml(opts.name)}</text>
  <rect x="380" y="472" width="640" height="2" fill="#f59e0b" opacity="0.4"/>
  <text x="700" y="545" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#c6cfdd">pour avoir réussi l'épreuve</text>
  <text x="700" y="605" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="38" fill="#e8edf6">« ${xml(title.slice(0, 60))} »</text>
  <text x="700" y="668" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#c6cfdd">avec le score de ${opts.score}/${opts.total} (${pct} %) ${xml(mention)}</text>
  <text x="140" y="800" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#8b96ab">Délivré le ${xml(dateFr)}</text>
  <text x="140" y="836" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#8b96ab">Réf. ${xml(opts.reference)}</text>
  <text x="140" y="884" font-family="Arial, Helvetica, sans-serif" font-size="16" fill="#8b96ab" opacity="0.7">Vérifiable dans l'espace AFRILEO de l'apprenant · Certificat généré (démo)</text>
  ${rays}
  <circle cx="1210" cy="790" r="56" fill="url(#gold)"/>
  <path d="M1210 762 L1233 812 H1223 L1210 782 L1197 812 H1187 Z" fill="#140d02"/>
  <circle cx="1210" cy="806" r="6" fill="#140d02"/>
  <text x="1210" y="880" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="22" fill="#c6cfdd">Le Professeur IA</text>
  <text x="1210" y="908" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="14" fill="#8b96ab">AFRILEO AI — Academy</text>
</svg>`;
}