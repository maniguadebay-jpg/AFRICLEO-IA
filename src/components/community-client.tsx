"use client";

import { useCallback, useEffect, useState } from "react";
import { ProgressBar, Spinner } from "@/components/ui";
import { cn, initials, avatarColor, timeAgoFr } from "@/lib/utils";
import { LEVELS, ROLES, xpTitle } from "@/lib/plans";

type PostRow = {
  id: string; content: string; likesCount: number; createdAt: string;
  authorId: string; authorName: string; authorLevel: string; authorXp: number; authorRole: string; likedByMe: boolean;
};
type Leader = { id: string; name: string; xp: number; streak: number; level: string; role: string };
type Challenge = { goal: number; done: number; label: string };
type DuelQ = { q: string; options: string[] };

export default function CommunityClient() {
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [duelQs, setDuelQs] = useState<DuelQ[]>([]);
  const [duelOpen, setDuelOpen] = useState(false);
  const [duelIdx, setDuelIdx] = useState(0);
  const [duelAns, setDuelAns] = useState<number[]>([]);
  const [duelRes, setDuelRes] = useState<{ score: number; total: number; xpEarned: number; message: string } | null>(null);
  const [duelBusy, setDuelBusy] = useState(false);
  const [me, setMe] = useState("");
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/community");
      const data = await res.json();
      if (res.ok) {
        setPosts(data.posts);
        setLeaders(data.leaderboard);
        setChallenge(data.challenge);
        setDuelQs(data.duelQuestions ?? []);
        setMe(data.me);
      }
    } catch { /* hors ligne */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    let alive = true;
    fetch("/api/community")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (alive && ok) {
          setPosts(data.posts);
          setLeaders(data.leaderboard);
          setChallenge(data.challenge);
          setDuelQs(data.duelQuestions ?? []);
          setMe(data.me);
        }
      })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setPosting(true);
    setError(null);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "post", content }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Erreur."); setPosting(false); return; }
      setContent("");
      await load();
    } catch { setError("Réseau indisponible."); }
    setPosting(false);
  }

  async function toggleLike(post: PostRow) {
    setPosts((ps) => ps.map((p) => p.id === post.id ? { ...p, likedByMe: !p.likedByMe, likesCount: p.likesCount + (p.likedByMe ? -1 : 1) } : p));
    try {
      await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "like", postId: post.id }),
      });
    } catch { /* rollback silencieux */ }
  }

  if (loading) {
    return <div className="card flex items-center justify-center gap-2 p-14 text-sm text-mut"><Spinner /> Connexion à la communauté…</div>;
  }

  return (
    <div className="anim grid gap-6 lg:grid-cols-[1fr_300px]">
      <div>
        {/* Composer */}
        <form onSubmit={publish} className="card border-brand/20 p-4">
          <textarea
            className="input min-h-20 resize-y"
            placeholder="Partage une astuce, une victoire, une question… (+8 XP)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={1000}
          />
          {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-mut">{content.length}/1000 · bienveillance exigée 💛</span>
            <button type="submit" disabled={posting || content.trim().length < 3} className="btn-primary !py-2 text-xs">
              {posting ? <Spinner className="border-night/30 border-t-night" /> : "Publier"}
            </button>
          </div>
        </form>

        {/* Fil */}
        <div className="mt-4 space-y-3">
          {posts.length ? posts.map((p) => (
            <div key={p.id} className="card p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-night" style={{ backgroundColor: avatarColor(p.authorId) }}>
                  {initials(p.authorName)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                    {p.authorName}
                    {p.authorId === me && <span className="chip !py-0 text-[9px] !text-brand">toi</span>}
                    <span className="text-[10px] font-normal text-mut">{ROLES[p.authorRole] ?? p.authorRole} · {LEVELS[p.authorLevel] ?? p.authorLevel} · {xpTitle(p.authorXp).current}</span>
                  </div>
                  <div className="text-[11px] text-mut">{timeAgoFr(p.createdAt)}</div>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-snow/90">{p.content}</p>
              <button
                onClick={() => toggleLike(p)}
                className={cn("mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition", p.likedByMe ? "border-rosea/50 bg-rosea/15 text-rose-300" : "border-line text-mut hover:border-rosea/40 hover:text-rose-300")}
              >
                {p.likedByMe ? "❤️" : "🤍"} {p.likesCount}
              </button>
            </div>
          )) : (
            <div className="card p-8 text-center text-sm text-mut">Sois la première voix de la communauté 🎤</div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {/* Défi */}
        {challenge && (
          <div className="card border-viol/30 bg-viol/5 p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-viol">⚔️ Défi de la semaine</div>
            <p className="font-display mt-2 text-sm font-bold">{challenge.label}</p>
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-xs text-mut">
                <span>{challenge.done}/{challenge.goal}</span>
                <span>{Math.min(100, Math.round((challenge.done / challenge.goal) * 100))} %</span>
              </div>
              <ProgressBar value={challenge.done} max={challenge.goal} color="#a78bfa" />
            </div>
            <p className="mt-3 text-[11px] text-mut">
              {challenge.done >= challenge.goal ? "🏆 Défi validé ! Tu es une machine. Vise le top du classement." : "Chaque fiche révisée compte. Le classement récompense les réguliers."}
            </p>
            {duelQs.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setDuelIdx(0);
                  setDuelAns([]);
                  setDuelRes(null);
                  setDuelOpen(true);
                }}
                className="btn-primary mt-3 w-full !py-2 text-xs"
              >
                ⚡ Lancer un Duel Quiz (+40 XP max)
              </button>
            )}
          </div>
        )}

        {/* Classement */}
        <div className="card p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-mut">🏆 Classement XP</div>
          <div className="mt-3 space-y-1.5">
            {leaders.map((l, i) => (
              <div key={l.id} className={cn("flex items-center gap-2.5 rounded-xl px-2.5 py-2", l.id === me ? "bg-brand/10 shadow-[inset_0_0_0_1px_rgba(245,158,11,0.3)]" : "hover:bg-white/[0.03]")}>
                <span className="w-6 text-center text-sm font-bold">
                  {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : <span className="text-xs text-mut">{i + 1}</span>}
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-night" style={{ backgroundColor: avatarColor(l.id) }}>
                  {initials(l.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold">{l.name}{l.id === me ? " (toi)" : ""}</div>
                  <div className="text-[10px] text-mut">🔥 {l.streak} j · {xpTitle(l.xp).current}</div>
                </div>
                <span className="text-xs font-bold text-brand">{l.xp}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 text-xs leading-relaxed text-mut">
          💡 <strong className="text-snow">Gagner des XP :</strong> question au prof +5 · cours importé +20 · fiche révisée +2 · duel quiz jusqu&apos;à +40 · examen terminé +30 (bonus +20 si ≥ 80 %) · création studio +10 · post +8.
        </div>
      </div>

      {duelOpen && duelQs.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-night/85 backdrop-blur-sm" onClick={() => !duelBusy && setDuelOpen(false)} />
          <div className="card anim relative w-full max-w-lg border-viol/40 p-6">
            {duelRes ? (
              <div className="text-center">
                <div className="text-4xl">🏆</div>
                <div className="font-display mt-2 text-3xl font-extrabold text-gradient">
                  {duelRes.score}/{duelRes.total}
                </div>
                <p className="mt-2 text-sm text-mint">{duelRes.message}</p>
                <button type="button" onClick={() => setDuelOpen(false)} className="btn-primary mt-5 w-full">
                  Voir mon rang au classement →
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs text-mut">
                  <span className="font-bold uppercase tracking-wider text-viol">⚔️ Duel entre étudiants</span>
                  <span>
                    Question {duelIdx + 1}/{duelQs.length}
                  </span>
                </div>
                <h3 className="font-display mt-3 text-base font-bold leading-snug">{duelQs[duelIdx].q}</h3>
                <div className="mt-4 space-y-2">
                  {duelQs[duelIdx].options.map((opt, oi) => (
                    <button
                      key={oi}
                      type="button"
                      disabled={duelBusy}
                      onClick={async () => {
                        const nextAns = [...duelAns, oi];
                        setDuelAns(nextAns);
                        if (duelIdx + 1 < duelQs.length) {
                          setDuelIdx((i) => i + 1);
                          return;
                        }
                        setDuelBusy(true);
                        try {
                          const res = await fetch("/api/community", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ action: "duel", answers: nextAns, share: true }),
                          });
                          const data = await res.json();
                          if (res.ok) {
                            setDuelRes(data);
                            await load();
                          } else {
                            setError(data.error ?? "Erreur.");
                            setDuelOpen(false);
                          }
                        } catch {
                          setDuelOpen(false);
                        }
                        setDuelBusy(false);
                      }}
                      className="btn-ghost w-full justify-start text-left text-xs"
                    >
                      <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full border border-line text-[10px]">
                        {String.fromCharCode(65 + oi)}
                      </span>
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}