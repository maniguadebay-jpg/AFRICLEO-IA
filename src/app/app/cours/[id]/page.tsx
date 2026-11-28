import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { courses, flashcards, exams } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Markdown } from "@/components/ui";
import { LEVELS } from "@/lib/plans";
import CourseActions from "@/components/course-actions";

export const metadata: Metadata = { title: "Leçon" };
export const dynamic = "force-dynamic";

export default async function CourseDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const rows = await db.select().from(courses).where(and(eq(courses.id, id), eq(courses.userId, user.id))).limit(1);
  const course = rows[0];
  if (!course) notFound();
  const [cards, courseExams] = await Promise.all([
    db.select().from(flashcards).where(eq(flashcards.courseId, course.id)),
    db.select().from(exams).where(eq(exams.courseId, course.id)),
  ]);

  return (
    <div className="anim">
      <Link href="/app/cours" className="text-xs font-semibold text-mut transition hover:text-brand">← Ma bibliothèque</Link>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="chip">{course.subject}</span>
        <span className="chip">{LEVELS[course.level] ?? course.level}</span>
        <span className="chip">{course.sourceKind === "photo" ? "📷 Photo" : course.sourceKind === "text" ? "📄 Texte source" : "✨ Généré"}</span>
        <span className="chip">🧠 {cards.length} fiches</span>
        <span className="chip">📝 {courseExams.length} examen(s)</span>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="card p-6 md:p-8">
          <Markdown content={course.content} />
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="font-display mb-3 text-sm font-bold">⚡ Actions & outils</h2>
            <CourseActions
              courseId={course.id}
              title={course.title}
              subject={course.subject}
              level={course.level}
              content={course.content}
              cards={cards.map((c) => ({ front: c.front, back: c.back }))}
            />
          </div>

          <div className="card p-5">
            <h2 className="font-display mb-3 text-sm font-bold">🧠 Fiches de ce cours</h2>
            {cards.length ? (
              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {cards.map((c) => (
                  <details key={c.id} className="rounded-xl border border-line bg-white/[0.02] px-3 py-2.5">
                    <summary className="cursor-pointer list-none text-xs font-semibold leading-snug">{c.front}</summary>
                    <p className="mt-2 border-t border-line/60 pt-2 text-xs text-mut">{c.back}</p>
                  </details>
                ))}
              </div>
            ) : (
              <p className="text-xs text-mut">Aucune fiche.</p>
            )}
            <Link href="/app/revisions" className="btn-soft mt-3 w-full !py-2 text-xs">Lancer une session de révision</Link>
          </div>

          {courseExams.length > 0 && (
            <div className="card p-5">
              <h2 className="font-display mb-3 text-sm font-bold">📝 Examens de ce cours</h2>
              <div className="space-y-2">
                {courseExams.map((e) => (
                  <Link key={e.id} href={`/app/examens?run=${e.id}`} className="block rounded-xl border border-line bg-white/[0.02] px-3 py-2.5 text-xs font-semibold transition hover:border-brand/40">
                    {e.title}
                    <span className="block font-normal text-mut">{e.questions.length} questions · {e.durationMinutes} min</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}