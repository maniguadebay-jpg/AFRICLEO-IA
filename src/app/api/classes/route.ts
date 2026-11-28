import { NextRequest } from "next/server";
import { and, desc, eq, sql } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { db } from "@/db";
import { users, classes, classMembers, classShares, classImports, courses, flashcards } from "@/db/schema";
import { getCurrentUser, awardXp } from "@/lib/auth";
import { getUsage, checkQuota } from "@/lib/quota";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const [teaching, joined] = await Promise.all([
    db
      .select({
        id: classes.id, name: classes.name, subject: classes.subject, level: classes.level, code: classes.code, createdAt: classes.createdAt,
        members: sql<number>`(select count(*)::int from class_members m where m.class_id = ${classes.id})`,
        shares: sql<number>`(select count(*)::int from class_shares s where s.class_id = ${classes.id})`,
      })
      .from(classes)
      .where(eq(classes.teacherId, user.id))
      .orderBy(desc(classes.createdAt)),
    db
      .select({
        id: classes.id, name: classes.name, subject: classes.subject, level: classes.level, code: classes.code, createdAt: classes.createdAt,
        teacherName: users.name,
        members: sql<number>`(select count(*)::int from class_members m where m.class_id = ${classes.id})`,
        shares: sql<number>`(select count(*)::int from class_shares s where s.class_id = ${classes.id})`,
      })
      .from(classMembers)
      .innerJoin(classes, eq(classes.id, classMembers.classId))
      .innerJoin(users, eq(users.id, classes.teacherId))
      .where(eq(classMembers.userId, user.id))
      .orderBy(desc(classMembers.joinedAt)),
  ]);
  return Response.json({ teaching, joined, role: user.role, canTeach: ["teacher", "admin"].includes(user.role) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const body = (await req.json()) as {
    action?: string; name?: string; subject?: string; level?: string;
    code?: string; classId?: string; courseId?: string; shareId?: string;
  };

  /* ---------- Créer une classe (enseignant) ---------- */
  if (body.action === "create") {
    if (!["teacher", "admin"].includes(user.role)) {
      return Response.json({ error: "Seuls les comptes Enseignant (ou Admin) peuvent créer une classe. Change ton rôle en nous contactant, ou utilise un compte enseignant." }, { status: 403 });
    }
    const name = (body.name ?? "").trim().slice(0, 80);
    if (name.length < 3) return Response.json({ error: "Nom de classe : 3 caractères minimum." }, { status: 400 });
    const code = "CL-" + randomBytes(3).toString("hex").toUpperCase();
    const inserted = await db
      .insert(classes)
      .values({
        teacherId: user.id, name,
        subject: (body.subject ?? "").trim().slice(0, 60) || "Général",
        level: ["college", "lycee", "universite", "pro"].includes(body.level ?? "") ? body.level! : "lycee",
        code,
      })
      .returning({ id: classes.id, code: classes.code });
    return Response.json({ ok: true, id: inserted[0]!.id, code, message: `Classe créée ! Partage le code ${code} à tes élèves.` });
  }

  /* ---------- Rejoindre avec un code ---------- */
  if (body.action === "join") {
    const code = (body.code ?? "").trim().toUpperCase();
    const rows = await db.select().from(classes).where(eq(classes.code, code)).limit(1);
    const cls = rows[0];
    if (!cls) return Response.json({ error: "Code de classe introuvable (format CL-XXXXXX)." }, { status: 404 });
    if (cls.teacherId === user.id) return Response.json({ error: "Tu es l'enseignant de cette classe — ouvre-la depuis « Mes classes enseignées »." }, { status: 400 });
    await db.insert(classMembers).values({ classId: cls.id, userId: user.id }).onConflictDoNothing();
    await awardXp(user.id, "post", 5);
    return Response.json({ ok: true, id: cls.id, message: `Bienvenue dans « ${cls.name} » ! Les cours partagés par ton enseignant t'attendent.` });
  }

  /* ---------- Quitter ---------- */
  if (body.action === "leave") {
    await db.delete(classMembers).where(and(eq(classMembers.classId, body.classId ?? ""), eq(classMembers.userId, user.id)));
    return Response.json({ ok: true, message: "Tu as quitté la classe." });
  }

  /* ---------- Partager un cours (enseignant) ---------- */
  if (body.action === "share") {
    const clsRows = await db.select().from(classes).where(eq(classes.id, body.classId ?? "")).limit(1);
    const cls = clsRows[0];
    if (!cls || (cls.teacherId !== user.id && user.role !== "admin")) {
      return Response.json({ error: "Classe introuvable ou non autorisée." }, { status: 403 });
    }
    const courseRows = await db
      .select()
      .from(courses)
      .where(and(eq(courses.id, body.courseId ?? ""), eq(courses.userId, user.id)))
      .limit(1);
    const course = courseRows[0];
    if (!course) return Response.json({ error: "Choisis un de tes cours à partager." }, { status: 404 });
    const dup = await db
      .select({ id: classShares.id })
      .from(classShares)
      .where(and(eq(classShares.classId, cls.id), eq(classShares.courseId, course.id)))
      .limit(1);
    if (dup[0]) return Response.json({ error: "Ce cours est déjà partagé avec cette classe." }, { status: 409 });
    await db.insert(classShares).values({ classId: cls.id, courseId: course.id, sharedBy: user.id });
    await awardXp(user.id, "share", 10);
    return Response.json({ ok: true, message: `« ${course.title} » partagé avec la classe. Les élèves peuvent l'importer avec fiches et examens.` });
  }

  /* ---------- Importer un cours partagé (élève) ---------- */
  if (body.action === "import") {
    const shareRows = await db
      .select({ share: classShares, cls: classes })
      .from(classShares)
      .innerJoin(classes, eq(classes.id, classShares.classId))
      .where(eq(classShares.id, body.shareId ?? ""))
      .limit(1);
    const row = shareRows[0];
    if (!row) return Response.json({ error: "Partage introuvable." }, { status: 404 });
    const member = await db
      .select()
      .from(classMembers)
      .where(and(eq(classMembers.classId, row.cls.id), eq(classMembers.userId, user.id)))
      .limit(1);
    if (!member[0] && row.cls.teacherId !== user.id && user.role !== "admin") {
      return Response.json({ error: "Rejoins d'abord cette classe avec son code." }, { status: 403 });
    }
    const already = await db
      .select()
      .from(classImports)
      .where(and(eq(classImports.shareId, row.share.id), eq(classImports.userId, user.id)))
      .limit(1);
    if (already[0]) return Response.json({ error: "Tu as déjà importé ce cours dans ta bibliothèque." }, { status: 409 });
    const usage = await getUsage(user.id);
    const quota = checkQuota(user.plan, usage, "courses");
    if (!quota.ok) return Response.json({ error: quota.error, quota: true }, { status: 429 });
    const courseRows = await db.select().from(courses).where(eq(courses.id, row.share.courseId)).limit(1);
    const source = courseRows[0];
    if (!source) return Response.json({ error: "Le cours source n'existe plus." }, { status: 404 });
    const inserted = await db
      .insert(courses)
      .values({
        userId: user.id, title: source.title, subject: source.subject, level: source.level,
        content: source.content, sourceText: source.sourceText, sourceKind: source.sourceKind,
      })
      .returning({ id: courses.id });
    const newId = inserted[0]!.id;
    const cards = await db.select().from(flashcards).where(eq(flashcards.courseId, source.id));
    if (cards.length) {
      await db.insert(flashcards).values(cards.map((c) => ({ courseId: newId, userId: user.id, front: c.front, back: c.back })));
    }
    await db.insert(classImports).values({ shareId: row.share.id, userId: user.id }).onConflictDoNothing();
    await awardXp(user.id, "course", 20);
    return Response.json({ ok: true, id: newId, message: `Cours importé avec ${cards.length} fiches ! Retrouve-le dans Mes cours.` });
  }

  return Response.json({ error: "Action inconnue." }, { status: 400 });
}