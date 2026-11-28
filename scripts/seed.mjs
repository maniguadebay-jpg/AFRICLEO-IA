/* Seed AFRILEO AI — comptes de démonstration + contenus réalistes. */
import pg from "pg";
import { randomBytes, scryptSync } from "node:crypto";

const url = process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db";
const client = new pg.Client({ connectionString: url });
await client.connect();

const hash = (pw) => {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(pw, salt, 64).toString("hex")}`;
};
const dayKey = (offset = 0) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
const ago = (days, hours = 0) => new Date(Date.now() - days * 86400000 - hours * 3600000);

async function upsertUser({ name, email, password, role, level, plan, xp, streak, parentCode, goal }) {
  const res = await client.query(
    `insert into users (name, email, password_hash, role, level, plan, plan_expires_at, xp, streak, last_active_day, parent_code, goal)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     on conflict (email) do update set name = excluded.name
     returning id`,
    [name, email, hash(password), role, level, plan, plan === "free" ? null : new Date(Date.now() + 30 * 86400000), xp, streak, dayKey(), parentCode, goal ?? null]
  );
  return res.rows[0].id;
}

const adminId = await upsertUser({ name: "Admin AFRILEO", email: "admin@afrileo.ai", password: "Admin123!", role: "admin", level: "pro", plan: "premium", xp: 120, streak: 1, parentCode: "AF-ADMIN1" });
const demoId = await upsertUser({ name: "Awa Diallo", email: "demo@afrileo.ai", password: "Demo1234!", role: "student", level: "lycee", plan: "premium", xp: 480, streak: 5, parentCode: "AF-DEMO01", goal: "Mention Bien au Bac" });
const profId = await upsertUser({ name: "Kofi Mensah", email: "prof@afrileo.ai", password: "Prof1234!", role: "teacher", level: "pro", plan: "teacher", xp: 350, streak: 3, parentCode: "AF-PROF01" });
await upsertUser({ name: "Papa Diallo", email: "parent@afrileo.ai", password: "Parent123!", role: "parent", level: "pro", plan: "free", xp: 0, streak: 0, parentCode: "AF-PARENT1" });

const existing = await client.query(`select count(*)::int as n from courses where user_id = $1`, [demoId]);
if (existing.rows[0].n === 0) {
  /* ---------------- COURS ---------------- */
  const photo = `# La photosynthèse
*Niveau lycée · SVT · leçon interactive AFRILEO*

## 1. Vue d'ensemble
La photosynthèse est le processus par lequel les plantes vertes fabriquent leur matière organique à partir du dioxyde de carbone et de l'eau, en utilisant l'énergie lumineuse. Elle se déroule dans les chloroplastes des cellules végétales.

## 2. Points clés à maîtriser
- La chlorophylle est le pigment vert contenu dans les chloroplastes qui capte l'énergie lumineuse.
- L'équation bilan s'écrit : 6 CO2 + 6 H2O + lumière → C6H12O6 + 6 O2.
- La phase photochimique convertit l'énergie lumineuse en énergie chimique (ATP).
- Le cycle de Calvin fixe le CO2 pour produire du glucose dans le stroma.
- Les stomates sont les pores des feuilles qui permettent les échanges gazeux.

## 3. Définitions à connaître par cœur
- **Photosynthèse** — fabrication de matière organique à partir de CO2, d'eau et de lumière.
- **Chlorophylle** — pigment vert capteur de lumière situé dans les chloroplastes.
- **Stomate** — pore de la feuille permettant les échanges gazeux.
- **Cycle de Calvin** — suite de réactions fixant le CO2 en glucose.

## 4. Exemple d'application
Observe un manguier dans la cour de ton établissement : ses feuilles exposées au soleil produisent le glucose qui nourrit les fruits. Plus la surface foliaire éclairée est grande, plus la production de sucre est élevée — d'où l'importance de la taille des arbres fruitiers.

## 5. Résumé express
1. La photosynthèse produit du glucose et libère du dioxygène.
2. Elle a lieu dans les chloroplastes grâce à la chlorophylle.
3. Deux phases : photochimique (lumière → ATP) puis cycle de Calvin (CO2 → glucose).

## 6. Auto-évaluation
- Peux-tu écrire l'équation bilan sans regarder ?
- Peux-tu situer précisément chaque phase dans le chloroplaste ?`;

  const pytha = `# Le théorème de Pythagore
*Niveau lycée · Mathématiques · leçon interactive AFRILEO*

## 1. Vue d'ensemble
Le théorème de Pythagore stipule que dans un triangle rectangle, le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés. Si l'angle droit est en A, alors BC² = AB² + AC².

## 2. Points clés à maîtriser
- L'hypoténuse est le côté opposé à l'angle droit, et c'est toujours le plus long.
- La réciproque permet de prouver qu'un triangle est rectangle : si BC² = AB² + AC², l'angle en A est droit.
- Le triplet 3-4-5 est l'exemple fondamental : 3² + 4² = 9 + 16 = 25 = 5².
- On utilise le théorème pour calculer une longueur manquante dans un triangle rectangle.

## 3. Exemple résolu
Un artisan de Dakar pose une échelle contre un mur. Le pied est à 3 m du mur et l'échelle mesure 5 m. À quelle hauteur touche-t-elle le mur ?
h² = 5² − 3² = 25 − 9 = 16, donc h = 4 m.

## 4. Résumé express
1. Triangle rectangle → BC² = AB² + AC².
2. Réciproque → prouver l'angle droit.
3. Toujours vérifier que l'hypoténuse est bien le plus grand côté.`;

  const empires = `# Les empires du Mali et du Songhaï
*Niveau lycée · Histoire-Géographie · leçon interactive AFRILEO*

## 1. Vue d'ensemble
L'empire du Mali fut l'un des plus vastes empires d'Afrique de l'Ouest, fondé au XIIIe siècle par Soundiata Keïta après la bataille de Kirina en 1235. L'empire Songhaï lui succéda comme puissance dominante du Sahel entre le XVe et le XVIe siècle.

## 2. Points clés à maîtriser
- Soundiata Keïta est le fondateur de l'empire du Mali et le héros de l'épopée mandingue.
- La Charte du Manden (1236) est l'une des plus anciennes déclarations des droits humains au monde.
- Mansa Moussa est l'empereur du Mali célèbre pour son pèlerinage à La Mecque en 1324 et sa richesse en or.
- Tombouctou fut un centre mondial de savoir avec l'université de Sankoré et des milliers de manuscrits.
- Sonni Ali Ber puis Askia Mohammed firent la grandeur de l'empire Songhaï, centré sur Gao.
- Le commerce transsaharien reliait l'or de l'Afrique de l'Ouest au sel et aux marchandises du Nord.

## 3. Résumé express
1. Mali (XIIIe–XVe s.) : Soundiata, Mansa Moussa, Tombouctou.
2. Songhaï (XVe–XVIe s.) : Sonni Ali Ber, Askia Mohammed, Gao.
3. Richesse fondée sur l'or, le sel et le savoir.`;

  const coursesData = [
    { title: "La photosynthèse", subject: "SVT", content: photo, days: 6 },
    { title: "Le théorème de Pythagore", subject: "Mathématiques", content: pytha, days: 4 },
    { title: "Les empires du Mali et du Songhaï", subject: "Histoire-Géographie", content: empires, days: 2 },
  ];
  const courseIds = [];
  for (const c of coursesData) {
    const r = await client.query(
      `insert into courses (user_id, title, subject, level, content, source_kind, created_at) values ($1,$2,$3,'lycee',$4,'text',$5) returning id`,
      [demoId, c.title, c.subject, c.content, ago(c.days)]
    );
    courseIds.push(r.rows[0].id);
  }

  /* ---------------- FICHES ---------------- */
  const cards = [
    [0, "Que signifie « photosynthèse » ?", "La photosynthèse : processus par lequel les plantes vertes fabriquent leur matière organique à partir de CO2 et d'eau, grâce à l'énergie lumineuse.", true],
    [0, "Quel pigment capte l'énergie lumineuse ?", "La chlorophylle, pigment vert contenu dans les chloroplastes.", true],
    [0, "Écris l'équation bilan de la photosynthèse.", "6 CO2 + 6 H2O + lumière → C6H12O6 (glucose) + 6 O2.", true],
    [0, "Où se déroule le cycle de Calvin ?", "Dans le stroma du chloroplaste : il fixe le CO2 pour produire du glucose.", false],
    [0, "À quoi servent les stomates ?", "Ce sont les pores des feuilles qui permettent les échanges gazeux (entrée de CO2, sortie d'O2 et de vapeur d'eau).", false],
    [0, "Que produit la phase photochimique ?", "Elle convertit l'énergie lumineuse en énergie chimique (ATP) dans les thylakoïdes.", false],
    [1, "Énonce le théorème de Pythagore.", "Dans un triangle rectangle, le carré de l'hypoténuse égale la somme des carrés des deux autres côtés : BC² = AB² + AC².", true],
    [1, "Qu'est-ce que l'hypoténuse ?", "Le côté opposé à l'angle droit ; c'est toujours le plus long côté du triangle rectangle.", true],
    [1, "Complète : 3² + 4² = ______", "25 (= 5²). Le triplet 3-4-5 est le triangle rectangle fondamental.", true],
    [1, "À quoi sert la réciproque de Pythagore ?", "À prouver qu'un triangle est rectangle : si BC² = AB² + AC², alors l'angle en A est droit.", false],
    [2, "Qui a fondé l'empire du Mali ?", "Soundiata Keïta, après la bataille de Kirina en 1235.", true],
    [2, "Pourquoi Mansa Moussa est-il célèbre ?", "Son pèlerinage à La Mecque en 1324, où il distribua tant d'or que sa richesse fit le tour du monde.", true],
    [2, "Qu'est-ce que la Charte du Manden ?", "Proclamée en 1236, l'une des plus anciennes déclarations des droits humains au monde.", false],
    [2, "Quelle ville fut le grand centre du savoir malien ?", "Tombouctou, avec l'université de Sankoré et des milliers de manuscrits.", false],
    [2, "Qui furent les grands souverains songhaï ?", "Sonni Ali Ber puis Askia Mohammed ; capitale : Gao.", false],
  ];
  for (const [ci, front, back, due] of cards) {
    await client.query(
      `insert into flashcards (course_id, user_id, front, back, ease, interval_days, repetitions, due_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [courseIds[ci], demoId, front, back, due ? 2.5 : 2.6, due ? 0 : 3, due ? 0 : 1, due ? ago(0, 2) : new Date(Date.now() + 2 * 86400000)]
    );
  }

  /* ---------------- EXAMENS ---------------- */
  const exam1 = [
    { question: "Quel organite cellulaire est le siège de la photosynthèse ?", options: ["Le chloroplaste", "La mitochondrie", "Le noyau", "La vacuole"], answer: 0, explanation: "La photosynthèse se déroule dans les chloroplastes, qui contiennent la chlorophylle." },
    { question: "Complète l'équation : 6 CO2 + 6 H2O + lumière → ______ + 6 O2", options: ["C6H12O6 (glucose)", "6 CO2", "C2H5OH", "6 CH4"], answer: 0, explanation: "La photosynthèse produit du glucose C6H12O6 et libère du dioxygène." },
    { question: "Où se déroule le cycle de Calvin ?", options: ["Dans le stroma du chloroplaste", "Dans les thylakoïdes", "Dans le cytoplasme", "Dans le noyau"], answer: 0, explanation: "Le cycle de Calvin (phase chimique) a lieu dans le stroma ; la phase photochimique dans les thylakoïdes." },
    { question: "Quel est le rôle des stomates ?", options: ["Permettre les échanges gazeux de la feuille", "Transporter la sève élaborée", "Stocker l'amidon", "Protéger la racine"], answer: 0, explanation: "Les stomates sont les pores des feuilles : entrée du CO2, sortie de l'O2 et de la vapeur d'eau." },
    { question: "Que convertit la phase photochimique ?", options: ["L'énergie lumineuse en énergie chimique (ATP)", "Le glucose en CO2", "L'ATP en lumière", "L'eau en chlorophylle"], answer: 0, explanation: "La phase photochimique capte la lumière et produit de l'ATP, utilisé ensuite par le cycle de Calvin." },
  ];
  const exam2 = [
    { question: "Dans un triangle rectangle en A, quelle égalité est correcte ?", options: ["BC² = AB² + AC²", "AB² = BC² + AC²", "AC² = AB² − BC²", "BC = AB + AC"], answer: 0, explanation: "Le carré de l'hypoténuse BC égale la somme des carrés des côtés de l'angle droit." },
    { question: "Un triangle a pour côtés 6, 8 et 10. Est-il rectangle ?", options: ["Oui, car 10² = 6² + 8²", "Non, car 10 > 8", "Oui, car 6 + 8 > 10", "Impossible à savoir"], answer: 0, explanation: "100 = 36 + 64 : la réciproque de Pythagore prouve l'angle droit (triplet 3-4-5 ×2)." },
    { question: "Une échelle de 5 m est posée à 3 m d'un mur. À quelle hauteur touche-t-elle le mur ?", options: ["4 m", "2 m", "√34 m", "8 m"], answer: 0, explanation: "h² = 5² − 3² = 16 donc h = 4 m." },
    { question: "L'hypoténuse est toujours…", options: ["le côté opposé à l'angle droit, le plus long", "le plus petit côté", "un côté adjacent à l'angle droit", "le côté vertical"], answer: 0, explanation: "L'hypoténuse fait face à l'angle droit et sa longueur est maximale." },
  ];
  const e1 = await client.query(
    `insert into exams (user_id, course_id, title, subject, questions, duration_minutes, created_at) values ($1,$2,$3,$4,$5,$6,$7) returning id`,
    [demoId, courseIds[0], "Examen blanc — La photosynthèse", "SVT", JSON.stringify(exam1), 10, ago(5)]
  );
  const e2 = await client.query(
    `insert into exams (user_id, course_id, title, subject, questions, duration_minutes, created_at) values ($1,$2,$3,$4,$5,$6,$7) returning id`,
    [demoId, courseIds[1], "Examen blanc — Le théorème de Pythagore", "Mathématiques", JSON.stringify(exam2), 8, ago(3)]
  );
  await client.query(
    `insert into exam_attempts (exam_id, user_id, answers, score, total, completed_at) values ($1,$2,$3,$4,$5,$6)`,
    [e1.rows[0].id, demoId, JSON.stringify([0, 0, 1, 0, 0]), 4, 5, ago(1, 3)]
  );
  await client.query(
    `insert into exam_attempts (exam_id, user_id, answers, score, total, completed_at) values ($1,$2,$3,$4,$5,$6)`,
    [e2.rows[0].id, demoId, JSON.stringify([0, 0, 0, 2]), 3, 4, ago(0, 5)]
  );

  /* ---------------- CRÉATIONS STUDIO ---------------- */
  const poster = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c2d12"/><stop offset="0.55" stop-color="#f97316"/><stop offset="1" stop-color="#e11d48"/></linearGradient></defs><rect width="1080" height="1080" fill="url(#bg)"/><circle cx="940" cy="180" r="190" fill="#fff7ed" opacity="0.1"/><rect x="80" y="220" width="120" height="14" rx="7" fill="#fff7ed"/><text x="80" y="400" font-family="Arial" font-weight="900" font-size="84" fill="#fff7ed"><tspan x="80">Le meilleur</tspan><tspan x="80" dy="98">thiéboudienne</tspan><tspan x="80" dy="98">de Dakar</tspan></text><rect x="80" y="740" width="560" height="110" rx="55" fill="#fff7ed"/><text x="125" y="812" font-family="Arial" font-weight="900" font-size="54" fill="#7c2d12">-20% CETTE SEMAINE</text><text x="80" y="920" font-family="Arial" font-weight="700" font-size="46" fill="#fff7ed">Chez Fatou — Restaurant</text><text x="80" y="980" font-family="Arial" font-size="34" fill="#fff7ed" opacity="0.85">WhatsApp +221 77 000 00 00</text><text x="1000" y="1032" text-anchor="end" font-family="Arial" font-size="24" fill="#fff7ed" opacity="0.55">Créé avec AFRILEO AI</text></svg>`;
  const social = `# 📱 Campagne Facebook — Chez Fatou\n\n## Post 1 — Annonce (lundi)\n🚨 Nouveau chez Chez Fatou !\n\nLe meilleur thiéboudienne de Dakar, maintenant livré chez vous.\n\n👉 Écrivez-nous en privé pour être servi en premier.\n#Afrique #BonPlan #Dakar\n\n## Post 2 — Preuve (mercredi)\nVous êtes déjà 120 à commander chaque semaine 🔥 Merci la famille !\n\n## Post 3 — Urgence (vendredi)\n⏳ -20% ce week-end seulement. Commentez « JE VEUX ».`;
  const gens = [
    ["poster", "Affiche — Chez Fatou Restaurant", poster, { format: "carre", theme: "sunset" }, 2],
    ["social", "Posts facebook — Chez Fatou", social, {}, 1],
    ["ad", "Campagne — Hôtel Teranga Saly", "# 📣 Campagne — Hôtel Teranga\n\n**Accroche :** « Le week-end en famille, sans se ruiner. »\n\n**Offre :** 2 nuits achetées = petit-déjeuner offert pour 2.\n\n**Canaux :** WhatsApp Status, boost Facebook 10 000 FCFA, radio locale.\n\n**KPI :** 30 réservations en 7 jours.", {}, 0],
  ];
  for (const [tool, title, output, meta, d] of gens) {
    await client.query(
      `insert into generations (user_id, tool, title, output, meta, created_at) values ($1,$2,$3,$4,$5,$6)`,
      [demoId, tool, title, output, JSON.stringify(meta), ago(d, 4)]
    );
  }

  /* ---------------- MESSAGES (professeur) ---------------- */
  const chat = [
    ["user", "Explique-moi la photosynthèse simplement", 1],
    ["assistant", "## 🎓 La photosynthèse — l'essentiel\n\nLa photosynthèse, c'est la **cuisine des plantes** : avec de la lumière, du CO2 et de l'eau, la feuille fabrique du glucose (son sucre) et rejette de l'oxygène.\n\n1. **Capter** — la chlorophylle des chloroplastes capte la lumière.\n2. **Convertir** — la phase photochimique produit de l'énergie (ATP).\n3. **Fabriquer** — le cycle de Calvin assemble le CO2 en glucose.\n\n> Équation bilan : 6 CO2 + 6 H2O + lumière → C6H12O6 + 6 O2\n\n**À toi :** pourquoi dit-on que les forêts sont le « poumon » de la planète ?", 1],
  ];
  for (const [role, content, d] of chat) {
    await client.query(
      `insert into messages (user_id, assistant, role, content, engine, created_at) values ($1,'professeur',$2,$3,'local',$4)`,
      [demoId, role, content, ago(d, 2)]
    );
  }

  /* ---------------- ACTIVITÉS (14 jours) ---------------- */
  const plan = [
    [13, [["review", 2, 6], ["chat", 5, 2]]],
    [12, [["course", 20, 1], ["review", 2, 8]]],
    [11, [["review", 2, 10]]],
    [10, [["chat", 5, 3], ["studio", 10, 1]]],
    [9, [["review", 2, 12], ["exam", 40, 1]]],
    [8, [["review", 2, 6]]],
    [7, [["course", 20, 1], ["review", 2, 9], ["post", 8, 1]]],
    [6, [["review", 2, 7], ["chat", 5, 2]]],
    [5, [["exam", 40, 1], ["review", 2, 10]]],
    [4, [["course", 20, 1], ["review", 2, 8]]],
    [3, [["studio", 10, 2], ["review", 2, 6]]],
    [2, [["review", 2, 14], ["chat", 5, 1]]],
    [1, [["exam", 50, 1], ["review", 2, 8], ["studio", 10, 1]]],
    [0, [["review", 2, 5], ["exam", 40, 1], ["chat", 5, 1]]],
  ];
  for (const [offset, items] of plan) {
    for (const [kind, xp, n] of items) {
      for (let i = 0; i < n; i++) {
        await client.query(
          `insert into activities (user_id, kind, xp, day, created_at) values ($1,$2,$3,$4,$5)`,
          [demoId, kind, xp, dayKey(-offset), ago(offset, i)]
        );
      }
    }
  }
  for (const [offset, kind, n] of [[2, "course", 2], [1, "review", 6], [0, "chat", 3]]) {
    for (let i = 0; i < n; i++) {
      await client.query(`insert into activities (user_id, kind, xp, day, created_at) values ($1,$2,$3,$4,$5)`, [profId, kind, kind === "course" ? 20 : 2, dayKey(-offset), ago(offset, i)]);
    }
  }

  /* ---------------- PAIEMENTS ---------------- */
  await client.query(
    `insert into payments (user_id, provider, phone, amount, plan, status, reference, created_at) values
     ($1,'orange','+221771234567',5000,'premium','completed','AF-SEED0001',$3),
     ($2,'wave','+2250700000000',7500,'teacher','completed','AF-SEED0002',$4)`,
    [demoId, profId, ago(2), ago(6)]
  );
}

/* ---------------- COMMUNAUTÉ ---------------- */
const postCount = await client.query(`select count(*)::int as n from posts`);
if (postCount.rows[0].n === 0) {
  const p1 = await client.query(
    `insert into posts (user_id, content, likes_count, created_at) values ($1,$2,2,$3) returning id`,
    [profId, "Bienvenue sur AFRILEO 👋 Je suis M. Mensah, prof de SVT. Cette semaine, je mets à disposition mes séquences sur la photosynthèse. Posez vos questions ici, et n'oubliez pas : 20 minutes de fiches par jour battent 3 heures la veille de l'examen 💪", ago(2, 5)]
  );
  const p2 = await client.query(
    `insert into posts (user_id, content, likes_count, created_at) values ($1,$2,1,$3) returning id`,
    [demoId, "4/5 à mon examen blanc de SVT 🎉 La technique qui a tout changé : réciter la réponse À VOIX HAUTE avant de retourner la fiche. Le mode vocal des révisions est un cheat code. Objectif mention Bien, on lâche rien 🔥", ago(1, 2)]
  );
  await client.query(
    `insert into posts (user_id, content, likes_count, created_at) values ($1,$2,0,$3)`,
    [profId, "⚔️ Défi de la semaine : 30 fiches révisées. Le classement XP est serré en haut — les 3 premiers gagneront ma fiche méthode « dissertation en 45 minutes ». À vos révisions !", ago(0, 6)]
  );
  await client.query(`insert into post_likes (post_id, user_id) values ($1,$2),($3,$2) on conflict do nothing`, [p1.rows[0].id, demoId, p2.rows[0].id]);
}

console.log("✅ Seed AFRILEO terminé :", { adminId, demoId, profId });
await client.end();