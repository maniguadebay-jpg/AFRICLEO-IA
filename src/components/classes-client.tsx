"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Spinner } from "@/components/ui";
import { cn, initials, avatarColor, timeAgoFr } from "@/lib/utils";
import { LEVELS } from "@/lib/plans";

type Teaching = { id: string; name: string; subject: string; level: string; code: string; createdAt: string; members: number; shares: number };
type Joined = Teaching & { teacherName: string };
type Member = { id: string; name: string; level: string; xp: number; streak: number; joinedAt: string; attempts: number; avgRatio: number };
type Share = { id: string; courseId: string; createdAt: string; title: string; subject: string; level: string; cards: number; importedByMe: boolean };
type Detail = {
  cls: { id: string; name: string; subject: string; level: string; code: string; teacherName: string };
  isTeacher: boolean; me: string; members: Member[]; shares: Share[]; myCourses: { id: string; title: string }[];
};

export default function ClassesClient() {
  const [teaching, setTeaching] = useState<Teaching[]>([]);
  const [joined, setJoined] = useState<Joined[]>([]);
  const [canTeach, setCanTeach] = useState(false);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [level, setLevel] = useState("lycee");
  const [joinCode, setJoinCode] = useState("");
  const [shareCourse, setShareCourse] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/classes");
      const data = await res.json();
      if (res.ok) {
        setTeaching(data.teaching);
        setJoined(data.joined);
        setCanTeach(data.canTeach);
      }
    } catch { /* hors ligne */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    let alive = true;
    fetch("/api/classes")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (alive && ok) {
          setTeaching(data.teaching);
          setJoined(data.joined);
          setCanTeach(data.canTeach);
        }
      })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const open = useCallback(async (id: string) => {
    setDetailLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/classes/${id}`);
      const data = await res.json();
      if (res.ok) {
        setDetail(data);
        setShareCourse(data.myCourses[0]?.id ?? "");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else setMessage({ ok: false, text: data.error });
    } catch { setMessage({ ok: false, text: "Réseau indisponible." }); }
    setDetailLoading(false);
  }, []);

  async function act(payload: Record<string, unknown>, after?: () => void) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setMessage({ ok: res.ok, text: data.message ?? data.error });
      if (res.ok) {
        await load();
        after?.();
        if (detail) await open(detail.cls.id);
      }
    } catch { setMessage({ ok: false, text: "Réseau indisponible." }); }
    setBusy(false);
  }

  async function copyCode(code: string) {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { }
  }

  if (loading) return <div className="card flex items-center justify-center gap-2 p-14 text-sm text-mut"><Spinner /> Chargement des classes…</div>;

  /* ---------- VUE DÉTAIL ---------- */
  if (detail) {
    const d = detail;
    return (
      <div className="anim">
        <button onClick={() => setDetail(null)} className="text-xs font-semibold text-mut transition hover:text-brand">← Toutes mes classes</button>
        <div className="card mt-3 flex flex-wrap items-center justify-between gap-4 border-brand/25 p-5">
          <div>
            <h2 className="font-display text-xl font-extrabold">🏫 {d.cls.name}</h2>
            <p className="mt-1 text-xs text-mut">{d.cls.subject} · {LEVELS[d.cls.level] ?? d.cls.level} · Enseignant : {d.cls.teacherName} · {d.members.length} élève(s)</p>
          </div>
          <div className="flex items-center gap-2">
            <code className="rounded-xl border border-brand/40 bg-brand/10 px-3 py-1.5 font-mono text-sm font-bold text-brand">{d.cls.code}</code>
            <button onClick={() => copyCode(d.cls.code)} className="btn-ghost !py-1.5 text-xs">{copied ? "✓ Copié" : "📋"}</button>
            {!d.isTeacher && (
              <button onClick={() => act({ action: "leave", classId: d.cls.id }, () => setDetail(null))} disabled={busy} className="btn-danger !py-1.5 text-xs">Quitter</button>
            )}
          </div>
        </div>

        {message && (
          <div className={cn("mt-4 rounded-xl border px-4 py-3 text-sm", message.ok ? "border-mint/40 bg-mint/10 text-mint" : "border-rosea/40 bg-rosea/10 text-rose-300")}>{message.text}</div>
        )}

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {/* Cours partagés */}
          <div className="card p-5">
            <h3 className="font-display text-sm font-bold">📚 Cours partagés ({d.shares.length})</h3>
            {d.isTeacher && (
              <div className="mt-3 flex gap-2">
                <select className="input !py-2 text-xs" value={shareCourse} onChange={(e) => setShareCourse(e.target.value)}>
                  {d.myCourses.length ? d.myCourses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>) : <option value="">Crée d&apos;abord un cours dans Mes cours</option>}
                </select>
                <button
                  onClick={() => act({ action: "share", classId: d.cls.id, courseId: shareCourse })}
                  disabled={busy || !shareCourse}
                  className="btn-primary shrink-0 !py-2 text-xs"
                >
                  Partager
                </button>
              </div>
            )}
            <div className="mt-3 space-y-2">
              {d.shares.length ? d.shares.map((s) => (
                <div key={s.id} className="rounded-xl border border-line bg-white/[0.02] p-3">
                  <div className="text-sm font-semibold">{s.title}</div>
                  <div className="mt-0.5 text-[11px] text-mut">{s.subject} · {LEVELS[s.level] ?? s.level} · 🧠 {s.cards} fiches · {timeAgoFr(s.createdAt)}</div>
                  {!d.isTeacher && (
                    s.importedByMe ? (
                      <Link href="/app/cours" className="mt-2 inline-block text-xs font-bold text-mint hover:underline">✓ Importé — ouvrir ma bibliothèque →</Link>
                    ) : (
                      <button onClick={() => act({ action: "import", shareId: s.id })} disabled={busy} className="btn-soft mt-2 !py-1.5 text-[11px]">
                        ⬇ Importer dans ma bibliothèque (+20 XP)
                      </button>
                    )
                  )}
                </div>
              )) : (
                <p className="text-xs text-mut">{d.isTeacher ? "Partage un de tes cours : chaque élève pourra l'importer avec ses fiches et générer ses examens." : "Ton enseignant n'a encore rien partagé."}</p>
              )}
            </div>
          </div>

          {/* Élèves */}
          <div className="card p-5">
            <h3 className="font-display text-sm font-bold">👥 Élèves & progression</h3>
            <div className="mt-3 space-y-1.5">
              {d.members.length ? d.members.map((m, i) => (
                <div key={m.id} className={cn("flex items-center gap-2.5 rounded-xl px-2.5 py-2", m.id === d.me ? "bg-brand/10" : "hover:bg-white/[0.03]")}>
                  <span className="w-5 text-center text-xs font-bold text-mut">{i + 1}</span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-night" style={{ backgroundColor: avatarColor(m.id) }}>{initials(m.name)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold">{m.name}{m.id === d.me ? " (toi)" : ""}</div>
                    <div className="text-[10px] text-mut">{LEVELS[m.level] ?? m.level} · 🔥 {m.streak} j · {m.attempts} examen(s)</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-brand">{m.xp} XP</div>
                    <div className={cn("text-[10px] font-semibold", m.avgRatio >= 0.8 ? "text-mint" : m.avgRatio >= 0.5 ? "text-brand" : "text-mut")}>
                      {m.attempts ? `moy. ${Math.round(m.avgRatio * 100)} %` : "—"}
                    </div>
                  </div>
                </div>
              )) : (
                <p className="text-xs text-mut">Aucun élève. Partage le code <strong className="text-brand">{d.cls.code}</strong> à ta classe !</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- VUE LISTE ---------- */
  return (
    <div className="anim">
      {message && (
        <div className={cn("mb-4 rounded-xl border px-4 py-3 text-sm", message.ok ? "border-mint/40 bg-mint/10 text-mint" : "border-rosea/40 bg-rosea/10 text-rose-300")}>{message.text}</div>
      )}
      {detailLoading && <div className="mb-4 flex items-center gap-2 text-sm text-mut"><Spinner /> Ouverture de la classe…</div>}

      {/* Rejoindre */}
      <form onSubmit={(e) => { e.preventDefault(); act({ action: "join", code: joinCode }, () => setJoinCode("")); }} className="card mb-6 flex flex-wrap items-end gap-3 border-cyana/25 p-5">
        <div className="min-w-52 flex-1">
          <label className="label">🎓 Rejoindre une classe avec un code</label>
          <input className="input" placeholder="Ex. CL-DEMO01" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} required />
        </div>
        <button type="submit" disabled={busy || !joinCode.trim()} className="btn-primary !py-3 text-xs">Rejoindre →</button>
        <p className="w-full text-[11px] text-mut">Ton enseignant te donne un code <code className="text-cyana">CL-XXXXXX</code>. Essaie la classe de démo : <button type="button" className="font-bold text-cyana underline" onClick={() => setJoinCode("CL-DEMO01")}>CL-DEMO01</button></p>
      </form>

      {/* Enseignant */}
      {canTeach && (
        <div className="mb-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">🧑‍🏫 Mes classes enseignées</h2>
            <button onClick={() => setShowCreate((s) => !s)} className="btn-primary !py-2 text-xs">{showCreate ? "✕ Fermer" : "＋ Créer une classe"}</button>
          </div>
          {showCreate && (
            <form onSubmit={(e) => { e.preventDefault(); act({ action: "create", name, subject, level }, () => { setShowCreate(false); setName(""); setSubject(""); }); }} className="card anim mb-4 grid gap-3 border-brand/25 p-5 md:grid-cols-4">
              <div className="md:col-span-2">
                <label className="label">Nom de la classe *</label>
                <input className="input" placeholder="Ex. Terminale C — Lycée Moderne" value={name} onChange={(e) => setName(e.target.value)} required minLength={3} />
              </div>
              <div>
                <label className="label">Matière</label>
                <input className="input" placeholder="Ex. SVT" value={subject} onChange={(e) => setSubject(e.target.value)} />
              </div>
              <div>
                <label className="label">Niveau</label>
                <select className="input" value={level} onChange={(e) => setLevel(e.target.value)}>
                  {Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <button type="submit" disabled={busy} className="btn-primary md:col-span-4">
                {busy ? <Spinner className="border-night/30 border-t-night" /> : "Créer la classe & générer le code"}
              </button>
            </form>
          )}
          {teaching.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teaching.map((c) => (
                <button key={c.id} onClick={() => open(c.id)} className="card card-hover p-5 text-left">
                  <div className="flex items-center justify-between">
                    <span className="chip !py-0.5 text-[10px]">{c.subject}</span>
                    <code className="font-mono text-[10px] font-bold text-brand">{c.code}</code>
                  </div>
                  <h3 className="font-display mt-3 font-bold">{c.name}</h3>
                  <p className="mt-1 text-xs text-mut">{LEVELS[c.level] ?? c.level} · {c.members} élève(s) · {c.shares} cours partagé(s)</p>
                  <span className="mt-3 inline-block text-xs font-bold text-brand">Ouvrir & suivre →</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="card p-6 text-sm text-mut">Crée ta première classe, partage le code, suis la progression de chaque élève (XP, séries, moyenne aux examens).</div>
          )}
        </div>
      )}

      {/* Rejointes */}
      <h2 className="font-display mb-3 text-lg font-bold">🎒 Mes classes rejointes</h2>
      {joined.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {joined.map((c) => (
            <button key={c.id} onClick={() => open(c.id)} className="card card-hover p-5 text-left">
              <span className="chip !py-0.5 text-[10px]">{c.subject}</span>
              <h3 className="font-display mt-3 font-bold">{c.name}</h3>
              <p className="mt-1 text-xs text-mut">Prof : {c.teacherName} · {c.members} membre(s) · {c.shares} cours à importer</p>
              <span className="mt-3 inline-block text-xs font-bold text-brand">Voir les cours →</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="card p-6 text-sm text-mut">
          Tu n&apos;as rejoint aucune classe. Demande le code à ton enseignant — tu pourras importer ses cours avec fiches et examens, et apparaître dans le classement de la classe.
        </div>
      )}
    </div>
  );
}