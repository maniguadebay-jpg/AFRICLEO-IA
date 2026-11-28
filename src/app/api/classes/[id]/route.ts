import { NextRequest } from "next/server";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { users, classes, classMembers, classShares, courses, examAttempts } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const { id } = await ctx.params;
  const rows = await db
    .select({ cls: classes, teacherName: users.name })
    .from(classes)
    .innerJoin(users, eq(users.id, classes.teacherId))
    .where(eq(classes.id, id))
    .limit(1);
  const row = rows[0];
  if (!row) return Response.json({ error: "Classe introuvable." }, { status: 404 });
  const isTeacher = row.cls.teacherId === user.id || user.role === "admin";
  const membership = await db
    .select()
    .from(classMembers)
    .where(and(eq(classMembers.classId, id), eq(classMembers.userId, user.id)))
    .limit(1);
  if (!isTeacher && !membership[0]) return Response.json({ error: "Réservé aux membres de cette classe." }, { status: 403 });

  const members = await db
    .select({ id: users.id, name: users.name, level: users.level, xp: users.xp, streak: users.streak, joinedAt: classMembers.joinedAt })
    .from(classMembers)
    .innerJoin(users, eq(users.id, classMembers.userId))
    .where(eq(classMembers.classId, id));

  const ids = members.map((m) => m.id);
  const perf = ids.length
    ? await db
        .select({
          userId: examAttempts.userId,
          attempts: sql<number>`count(*)::int`,
          avgRatio: sql<number>`coalesce(avg(case when ${examAttempts.total} > 0 then ${examAttempts.score}::float / ${examAttempts.total} else 0 end), 0)`,
        })
        .from(examAttempts)
        .where(inArray(examAttempts.userId, ids))
        .groupBy(examAttempts.userId)
    : [];
  const perfMap = new Map(perf.map((p) => [p.userId, p]));

  const shares = await db
    .select({
      id: classShares.id,
      courseId: classShares.courseId,
      createdAt: classShares.createdAt,
      title: courses.title,
      subject: courses.subject,
      level: courses.level,
      cards: sql<number>`(select count(*)::int from flashcards f where f.course_id = ${courses.id})`,
      importedByMe: sql<boolean>`exists(select 1 from class_imports ci where ci.share_id = ${classShares.id} and ci.user_id = ${user.id})`,
    })
    .from(classShares)
    .innerJoin(courses, eq(courses.id, classShares.courseId))
    .where(eq(classShares.classId, id));

  const myCourses = isTeacher
    ? await db.select({ id: courses.id, title: courses.title }).from(courses).where(eq(courses.userId, row.cls.teacherId)).limit(50)
    : [];

  return Response.json({
    cls: { id: row.cls.id, name: row.cls.name, subject: row.cls.subject, level: row.cls.level, code: row.cls.code, teacherName: row.teacherName },
    isTeacher,
    me: user.id,
    members: members
      .map((m) => ({
        ...m,
        attempts: perfMap.get(m.id)?.attempts ?? 0,
        avgRatio: Number(perfMap.get(m.id)?.avgRatio ?? 0),
      }))
      .sort((a, b) => b.xp - a.xp),
    shares,
    myCourses,
  });
}