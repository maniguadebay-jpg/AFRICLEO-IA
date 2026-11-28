# 🚀 Mettre AFRILEO AI en ligne — Guide de production

L'application est un **Next.js 16 (App Router) + PostgreSQL (Drizzle ORM)** standard : elle se déploie telle quelle sur Vercel, Railway, Render ou un VPS.

---

## ✅ Option A (recommandée) : Vercel + Neon — gratuit pour démarrer

### 1. Pousser le code sur GitHub
```bash
git init && git add -A && git commit -m "AFRILEO AI v2"
git remote add origin https://github.com/<toi>/afrileo-ai.git
git push -u origin main
```

### 2. Créer la base PostgreSQL (Neon)
1. Crée un compte sur **neon.tech** → nouveau projet → région Europe (Francfort).
2. Copie la connection string `postgresql://…?sslmode=require`.

### 3. Importer sur Vercel
1. **vercel.com** → Add New → Project → importe le dépôt GitHub.
2. Framework détecté automatiquement : **Next.js**. Aucune commande à changer (`npm run build`).

### 4. Variables d'environnement (Vercel → Settings → Environment Variables)

| Variable | Obligatoire | Rôle |
|---|---|---|
| `DATABASE_URL` | ✅ | URL PostgreSQL Neon |
| `SITE_URL` | conseillée | `https://ton-domaine.com` (SEO, sitemap, Open Graph) |
| `GEMINI_API_KEY` | optionnelle | IA générative complète + lecture photo des cours (aistudio.google.com) |
| `CINETPAY_API_KEY` | pour encaisser | Clé marchand CinetPay |
| `CINETPAY_SITE_ID` | pour encaisser | ID du service CinetPay |

> Sans `GEMINI_API_KEY`, le moteur pédagogique local fonctionne (démo).
> Sans clés CinetPay, les paiements tournent en **sandbox réaliste**. Avec les clés, tout bascule en **LIVE** automatiquement.

### 5. Initialiser la base (une seule fois, depuis ta machine)
```bash
DATABASE_URL="postgresql://…neon…" npx drizzle-kit push --force
DATABASE_URL="postgresql://…neon…" node scripts/seed.mjs
DATABASE_URL="postgresql://…neon…" node scripts/seed-v2.mjs
```
> ⚠️ Le seed crée les comptes de démonstration. En production publique : **change immédiatement leurs mots de passe** (ou supprime-les) et crée ton propre compte admin.

### 6. Vérifier le déploiement
```bash
DATABASE_URL="postgresql://…neon…" node scripts/preflight.mjs
curl https://ton-domaine.com/api/health        # → {"ok":true}
```
Puis connecte-toi en admin → **Administration → 🚀 Mise en ligne** : la checklist doit être verte.

---

## 💳 Activer l'encaissement réel (Orange Money · MTN MoMo · Wave · Carte)

1. Crée un compte marchand sur **cinetpay.com** (Côte d'Ivoire) et fais valider ton service.
2. Renseigne `CINETPAY_API_KEY` + `CINETPAY_SITE_ID` sur Vercel, redéploie.
3. Dans le back-office CinetPay, déclare l'URL de notification :
   ```
   https://ton-domaine.com/api/payments/webhook
   ```
4. Teste un paiement réel de 100 FCFA (recharge Marketplace) → statut `✓ Payé` (live) dans les factures.

Le flux est déjà codé : initiation `/v2/payment` → guichet → webhook revérifié via `/v2/payment/check` → activation idempotente.

---

## 🖥️ Option B : VPS / Railway / Render (Node 20+)

```bash
npm ci
npm run build
DATABASE_URL=… SITE_URL=… npm run start   # écoute sur PORT (3000 par défaut)
```
- Mets un reverse proxy HTTPS devant (Caddy/Nginx) — les cookies de session sont `secure` en production, **HTTPS est obligatoire**.
- Process manager conseillé : `pm2 start npm --name afrileo -- start`.
- Healthcheck : `/api/health`.

---

## 🔒 Checklist post-déploiement

- [ ] `/api/health` répond `{"ok":true}`
- [ ] HTTPS actif (cadenas) + domaine personnalisé
- [ ] Mots de passe des comptes démo changés / comptes supprimés
- [ ] `SITE_URL` renseigné (sitemap `/sitemap.xml`, robots `/robots.txt`)
- [ ] Webhook CinetPay déclaré + paiement test validé
- [ ] `GEMINI_API_KEY` ajoutée pour l'IA générative (optionnel)
- [ ] Contact à jour dans `src/lib/site.ts` (+225 01 70 62 49 09)
- [ ] Sauvegardes PostgreSQL activées (Neon : automatique)

## 📈 Notes de scaling
- Rate-limiting en mémoire par instance → pour du multi-instance, passer à Upstash Redis.
- Pool `pg` par instance serverless → Neon pooler (`-pooler` dans l'URL) recommandé au-delà de ~100 utilisateurs actifs.
- Images générées en SVG (léger) ; les photos de cours sont traitées à la volée, non stockées.