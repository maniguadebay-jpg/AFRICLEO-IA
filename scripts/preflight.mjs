/* Vérification pré-déploiement AFRILEO AI : node --env-file=.env scripts/preflight.mjs */
import pg from "pg";

const url = process.env.DATABASE_URL;
let failures = 0;
const ok = (label, detail = "") => console.log(`✅ ${label}${detail ? " — " + detail : ""}`);
const warn = (label, detail = "") => console.log(`⚠️  ${label}${detail ? " — " + detail : ""}`);
const fail = (label, detail = "") => { failures++; console.log(`❌ ${label}${detail ? " — " + detail : ""}`); };

console.log("🚀 AFRILEO AI — Preflight production\n");

if (!url) { fail("DATABASE_URL", "variable manquante"); process.exit(1); }
ok("DATABASE_URL", "définie");

const client = new pg.Client({ connectionString: url });
try {
  await client.connect();
  ok("Connexion PostgreSQL");
} catch (e) {
  fail("Connexion PostgreSQL", e.message);
  process.exit(1);
}

const expected = ["users","sessions","courses","flashcards","exams","exam_attempts","messages","generations","posts","post_likes","payments","activities","listings","purchases","classes","class_members","class_shares","class_imports"];
const tables = (await client.query(`select table_name from information_schema.tables where table_schema='public'`)).rows.map(r => r.table_name);
const missing = expected.filter(t => !tables.includes(t));
if (missing.length) fail("Schéma", "tables manquantes : " + missing.join(", ") + " → npx drizzle-kit push");
else ok("Schéma", `${expected.length} tables présentes`);

const users = (await client.query(`select count(*)::int n from users`)).rows[0].n;
ok("Utilisateurs", String(users));
const admins = (await client.query(`select count(*)::int n from users where role='admin'`)).rows[0].n;
if (admins === 0) warn("Compte admin", "aucun — lance scripts/seed.mjs ou crée un compte puis passe-le admin en SQL");
else ok("Compte admin", `${admins} présent(s)`);

const demo = (await client.query(`select count(*)::int n from users where email in ('demo@afrileo.ai','prof@afrileo.ai','admin@afrileo.ai')`)).rows[0].n;
if (demo > 0) warn("Comptes démo", "présents — change leurs mots de passe avant une mise en ligne publique");

process.env.SITE_URL ? ok("SITE_URL", process.env.SITE_URL) : ok("Domaine public", "détection dynamique via les en-têtes HTTP (SITE_URL optionnel)");
process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY ? ok("Gemini", "IA générative active") : warn("Gemini", "moteur local (démo) — ajoute GEMINI_API_KEY pour l'IA complète");
process.env.CINETPAY_API_KEY && process.env.CINETPAY_SITE_ID ? ok("CinetPay", "paiements LIVE (OM/MTN/Wave/carte)") : warn("CinetPay", "sandbox — ajoute CINETPAY_API_KEY + CINETPAY_SITE_ID pour encaisser");

await client.end();
console.log(failures ? `\n❌ ${failures} blocage(s) — corrige avant de déployer.` : "\n🟢 Prêt pour la mise en ligne (voir DEPLOY.md).");
process.exit(failures ? 1 : 0);