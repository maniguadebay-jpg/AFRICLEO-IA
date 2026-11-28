/** Contact officiel et URL publique de la plateforme AFRILEO AI (Côte d'Ivoire). */
export const SITE_CONTACT = {
  phone: "+2250170624909",
  phoneDisplay: "+225 01 70 62 49 09",
  telHref: "tel:+2250170624909",
  whatsapp: "https://wa.me/2250170624909",
  whatsappHello:
    "https://wa.me/2250170624909?text=" + encodeURIComponent("Bonjour AFRILEO AI 👋 Je souhaite des informations."),
  whatsappQuote:
    "https://wa.me/2250170624909?text=" +
    encodeURIComponent("Bonjour AFRILEO AI 👋 Je souhaite un devis pour mon établissement."),
};

export function getConfiguredSiteUrl(): string {
  const explicit = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelProd) return `https://${vercelProd}`;
  const vercel = process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}