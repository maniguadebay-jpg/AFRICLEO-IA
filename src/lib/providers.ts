/** Métadonnées des moyens de paiement (client-safe). */
export type MomoProvider = {
  id: string;
  name: string;
  icon: string;
  color: string;
  ussd: string;
};

export const MOMO_PROVIDERS: MomoProvider[] = [
  {
    id: "orange",
    name: "Orange Money",
    icon: "🟠",
    color: "#f97316",
    ussd: "Compose #144# puis valide le paiement marchand, ou confirme la notification reçue sur ton téléphone.",
  },
  {
    id: "mtn",
    name: "MTN MoMo",
    icon: "🟡",
    color: "#facc15",
    ussd: "Compose *133# puis choisis « Paiement de services », ou valide le push MTN MoMo reçu.",
  },
  {
    id: "wave",
    name: "Wave",
    icon: "🔵",
    color: "#38bdf8",
    ussd: "Ouvre ton application Wave : une demande de paiement t'attend, confirme-la en un tap.",
  },
  {
    id: "card",
    name: "Carte bancaire",
    icon: "💳",
    color: "#94a3b8",
    ussd: "Saisis ta carte sur la page de paiement sécurisée (vérification 3-D Secure).",
  },
];

export function providerMeta(id: string): MomoProvider {
  return MOMO_PROVIDERS.find((p) => p.id === id) ?? MOMO_PROVIDERS[0];
}