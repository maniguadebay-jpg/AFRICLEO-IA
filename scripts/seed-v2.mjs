/* Seed v2 AFRILEO — Marketplace (crédits, annonces, achat) + Classes (classe démo, cours partagé). */
import pg from "pg";

const url = process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db";
const client = new pg.Client({ connectionString: url });
await client.connect();

const q = async (sql, params = []) => (await client.query(sql, params)).rows;
const [demo] = await q(`select id from users where email='demo@afrileo.ai'`);
const [prof] = await q(`select id from users where email='prof@afrileo.ai'`);
const [admin] = await q(`select id from users where email='admin@afrileo.ai'`);
const [parent] = await q(`select id from users where email='parent@afrileo.ai'`);
if (!demo || !prof) { console.log("Seed v1 requis d'abord."); process.exit(1); }

/* Crédits sandbox */
await q(`update users set credits=4000 where id=$1`, [demo.id]);
await q(`update users set credits=4000 where id=$1`, [prof.id]);
await q(`update users set credits=10000 where id=$1`, [admin.id]);
await q(`update users set credits=2000 where id=$1`, [parent.id]);

const existingListings = await q(`select count(*)::int as n from listings`);
if (existingListings[0].n === 0) {
  const poster = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#312e81"/><stop offset="0.55" stop-color="#7c3aed"/><stop offset="1" stop-color="#d946ef"/></linearGradient></defs><rect width="1080" height="1080" fill="url(#bg)"/><circle cx="940" cy="180" r="190" fill="#faf5ff" opacity="0.1"/><rect x="80" y="220" width="120" height="14" rx="7" fill="#faf5ff"/><text x="80" y="400" font-family="Arial" font-weight="900" font-size="84" fill="#faf5ff"><tspan x="80">Grande soirée</tspan><tspan x="80" dy="98">Afro-Jazz</tspan><tspan x="80" dy="98">à Abidjan</tspan></text><rect x="80" y="740" width="620" height="110" rx="55" fill="#faf5ff"/><text x="125" y="812" font-family="Arial" font-weight="900" font-size="54" fill="#312e81">SAMEDI 21H — ENTRÉE 5000F</text><text x="80" y="920" font-family="Arial" font-weight="700" font-size="46" fill="#faf5ff">Le Baobab Live Club</text><text x="80" y="980" font-family="Arial" font-size="34" fill="#faf5ff" opacity="0.85">Réservations WhatsApp +225 07 00 00 00</text><text x="1000" y="1032" text-anchor="end" font-family="Arial" font-size="24" fill="#faf5ff" opacity="0.55">Modèle par Kofi M. · AFRILEO AI</text></svg>`;
  const website = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><title>Maquis Le Gourmet — Restaurant</title><style>:root{--c:#f59e0b;--bg:#0b0f1a;--card:#121828;--tx:#e2e8f0;--mut:#94a3b8}*{margin:0;padding:0;box-sizing:border-box}body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--tx);line-height:1.6}.wrap{max-width:1080px;margin:0 auto;padding:0 24px}.btn{display:inline-block;background:var(--c);color:#0b0f1a;font-weight:700;padding:14px 28px;border-radius:12px;text-decoration:none}.hero{padding:90px 0 70px;text-align:center;background:radial-gradient(60% 80% at 50% 0%,rgba(245,158,11,.18),transparent)}h1{font-size:clamp(34px,6vw,58px);font-weight:800;margin-bottom:20px}h1 em{color:var(--c);font-style:normal}.sub{color:var(--mut);font-size:19px;max-width:640px;margin:0 auto 34px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px;padding:50px 0}.card{background:var(--card);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:26px}.card h3{margin-bottom:8px;font-size:17px}.card p{color:var(--mut);font-size:14px}footer{border-top:1px solid rgba(255,255,255,.07);padding:28px 0;color:var(--mut);font-size:13px;text-align:center}</style></head><body><header class="hero"><div class="wrap"><h1>Maquis Le Gourmet<br/><em>Cuisine ivoirienne</em> d'excellence</h1><p class="sub">Attiéké-poisson braisé, allococo et sauces maison au cœur de Cocody. Sur place, à emporter ou livré.</p><a class="btn" href="#contact">Réserver une table</a></div></header><main class="wrap"><div class="grid"><div class="card"><h3>🍽 Menu du jour</h3><p>Chaque midi, un plat signature à prix doux.</p></div><div class="card"><h3>🛵 Livraison rapide</h3><p>Abidjan zone 4 en moins de 45 minutes.</p></div><div class="card"><h3>🎉 Événements & traiteur</h3><p>Anniversaires, baptêmes, séminaires.</p></div><div class="card"><h3>📱 Commande WhatsApp</h3><p>Envoyez votre commande, payez par Mobile Money.</p></div></div><div id="contact" style="text-align:center;padding:40px 0"><a class="btn" href="tel:+2250700000000">+225 07 00 00 00 00</a></div></main><footer>© Maquis Le Gourmet — Site modèle par Kofi M. · Généré avec AFRILEO AI</footer></body></html>`;
  const jingle = `# 🎵 Jingle afrobeats — pack « On est ensemble »\n\n## Refrain (hook 10 s)\n🎶 [Marque], [Marque] ! (eh eh !)\n🎶 La qualité sans se prendre la tête, yeah !\n\n## Couplet (8 mesures)\nTu cherchais, tu tournais, tu perdais ton temps,\nMaintenant tu sais où c'est, c'est ici évidemment !\n\n## Structure\nIntro 2 s (3 notes signature) → Refrain 10 s → Couplet 8 s → Outro CTA 4 s.\nBPM 104 · Log drum léger · Chœurs réponse.\n\n*Remplace [Marque] par ton nom — enregistré au téléphone + BandLab suffit.*`;
  const social = `# 📱 Pack 7 jours spécial restaurant\n\n**Lundi** — Menu du jour en photo + story sondage\n**Mardi** — Coulisses cuisine (15 s)\n**Mercredi** — Avis client en carrousel\n**Jeudi** — Offre midi : -15% sur place\n**Vendredi** — Live « préparation du week-end »\n**Samedi** — Combo famille + boost 2 000 FCFA\n**Dimanche** — Repost des clients + bilan\n\nHashtags : #BonPlan #CuisineAfricaine #LocalBusiness\nRègle d'or : répondre à chaque message en moins d'une heure.`;

  const rows = await q(
    `insert into listings (seller_id, title, description, category, price, output, meta, sales_count) values
     ($1,'Affiche événement Afro-Jazz (modèle)','Template vectoriel 1080×1080, textes modifiables, licence commerciale incluse.','poster',1500,$2,'{"theme":"royal","format":"carre"}',0),
     ($1,'Site vitrine Restaurant complet (.html)','One-page responsive sombre, prêt à héberger. Remplacez nom, plats et numéro.','website',3000,$3,'{}',0),
     ($1,'Jingle afrobeats « On est ensemble »','Structure + paroles prêtes à enregistrer au téléphone. BPM 104.','music',1000,$4,'{"style":"afrobeats"}',1),
     ($1,'Calendrier social 7 jours — Restaurant','Pack gratuit : 7 posts + hashtags + règles d''or WhatsApp.','social',0,$5,'{}',0)
     returning id, title`,
    [prof.id, poster, website, jingle, social]
  );
  const jingleRow = rows.find((r) => r.title.includes("Jingle"));
  await q(
    `insert into purchases (buyer_id, listing_id, seller_id, amount, reference) values ($1,$2,$3,1000,'MK-SEED0001')`,
    [demo.id, jingleRow.id, prof.id]
  );
  console.log("🛒 Marketplace :", rows.length, "annonces + 1 achat démo");
}

const existingClasses = await q(`select count(*)::int as n from classes`);
if (existingClasses[0].n === 0) {
  const [cls] = await q(
    `insert into classes (teacher_id, name, subject, level, code) values ($1,'Terminale C — Lycée Moderne','SVT','lycee','CL-DEMO01') returning id`,
    [prof.id]
  );
  await q(`insert into class_members (class_id, user_id) values ($1,$2) on conflict do nothing`, [cls.id, demo.id]);

  const lesson = `# La photosynthèse — séquence de M. Mensah
*Niveau lycée · SVT · cours partagé via la classe Terminale C*

## 1. Objectifs
À la fin de la séance, tu sais écrire l'équation bilan, situer les deux phases dans le chloroplaste et expliquer le rôle de la chlorophylle.

## 2. L'essentiel
La photosynthèse est le processus par lequel les plantes vertes fabriquent leur matière organique à partir du dioxyde de carbone et de l'eau, en utilisant l'énergie lumineuse. Elle se déroule dans les chloroplastes.

- **Phase photochimique** (thylakoïdes) : la chlorophylle capte la lumière et produit de l'ATP.
- **Cycle de Calvin** (stroma) : le CO2 est fixé et assemblé en glucose.
- Équation bilan : 6 CO2 + 6 H2O + lumière → C6H12O6 + 6 O2.

## 3. Exercice guidé
Un manguier expose 12 m² de feuilles au soleil. Explique pourquoi la production de glucose chute par temps très nuageux, en citant la phase concernée.

## 4. Évaluation
Ticket de sortie : 1) définition (1 pt) 2) équation bilan (2 pts) 3) localisation des phases (1 pt). Vise 80 % à l'examen blanc pour décrocher ton certificat 🎓`;

  const [course] = await q(
    `insert into courses (user_id, title, subject, level, content, source_kind) values ($1,'La photosynthèse — séquence de M. Mensah','SVT','lycee',$2,'text') returning id`,
    [prof.id, lesson]
  );
  const cards = [
    ["Écris l'équation bilan de la photosynthèse.", "6 CO2 + 6 H2O + lumière → C6H12O6 (glucose) + 6 O2."],
    ["Où se déroule la phase photochimique ?", "Dans les thylakoïdes du chloroplaste : la lumière y est convertie en ATP."],
    ["Où se déroule le cycle de Calvin ?", "Dans le stroma du chloroplaste : le CO2 y est fixé en glucose."],
    ["Pourquoi la production chute par temps nuageux ?", "Moins de lumière → phase photochimique ralentie → moins d'ATP pour le cycle de Calvin."],
  ];
  for (const [front, back] of cards) {
    await q(`insert into flashcards (course_id, user_id, front, back) values ($1,$2,$3,$4)`, [course.id, prof.id, front, back]);
  }
  await q(`insert into class_shares (class_id, course_id, shared_by) values ($1,$2,$3)`, [cls.id, course.id, prof.id]);
  console.log("🏫 Classe démo CL-DEMO01 : prof + Awa membre + cours partagé");
}

console.log("✅ Seed v2 terminé");
await client.end();