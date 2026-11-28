# AFRILEO AI 🦁⚡

**La suite IA qui forme, crée et propulse l'Afrique.**
SaaS tout-en-un : Academy (professeur IA vocal, examens blancs, répétition espacée, classes virtuelles) + Studio créatif (affiches, logos, pubs, sites web, voix off, jingles) + Marketplace en crédits FCFA + paiements Orange Money / MTN MoMo / Wave via CinetPay.

## Stack
- **Next.js 16** (App Router, Turbopack) · React 19 · Tailwind CSS v4
- **PostgreSQL + Drizzle ORM** (14 tables : users, sessions, cours, fiches SM-2, examens, messages, générations, marketplace, classes, paiements…)
- Auth maison : scrypt + sessions HTTP-only 30 jours
- IA : moteur pédagogique local intégré + **Gemini** optionnel (`GEMINI_API_KEY`)
- Paiements : **CinetPay** live (OM/MTN/Wave/carte) ou sandbox réaliste
- PWA installable, mode hors-ligne pour les révisions, voix (Web Speech API)

## Démarrage local
```bash
npm install
# .env → DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
npx drizzle-kit push --force
node --env-file=.env scripts/seed.mjs      # comptes + contenus démo
node --env-file=.env scripts/seed-v2.mjs   # marketplace + classe démo
npm run dev
```

## Comptes de démonstration
| Rôle | E-mail | Mot de passe |
|---|---|---|
| Élève Premium | demo@afrileo.ai | Demo1234! |
| Enseignant Pro | prof@afrileo.ai | Prof1234! |
| Admin | admin@afrileo.ai | Admin123! |
| Parent | parent@afrileo.ai | Parent123! |

Code classe démo : `CL-DEMO01` · Code parent démo : `AF-DEMO01`

## Scripts
- `npm run build` / `npm run start` — production
- `node --env-file=.env scripts/preflight.mjs` — vérification pré-déploiement
- `npx drizzle-kit push` — appliquer le schéma

## Mise en ligne
👉 Guide complet : **[DEPLOY.md](./DEPLOY.md)** (Vercel + Neon, CinetPay, checklist sécurité).
Checklist live aussi disponible dans l'app : **Administration → 🚀 Mise en ligne**.

## Contact
📞 +225 01 70 62 49 09 · 💬 WhatsApp — configurable dans `src/lib/site.ts`.