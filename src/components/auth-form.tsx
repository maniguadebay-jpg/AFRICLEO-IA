"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo, Spinner } from "@/components/ui";
import { LEVELS } from "@/lib/plans";

const DEMO_ACCOUNTS = [
  { label: "🎓 Élève démo (Premium)", email: "demo@afrileo.ai", password: "Demo1234!" },
  { label: "🧑‍🏫 Enseignant Pro", email: "prof@afrileo.ai", password: "Prof1234!" },
  { label: "🛡️ Administrateur", email: "admin@afrileo.ai", password: "Admin123!" },
];

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [level, setLevel] = useState("lycee");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e?: React.FormEvent, creds?: { email: string; password: string }) {
    e?.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const url = mode === "login" || creds ? "/api/auth/login" : "/api/auth/register";
      const payload = creds
        ? creds
        : mode === "login"
          ? { email, password }
          : { name, email, password, role, level };
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Une erreur est survenue.");
        setLoading(false);
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Connexion impossible. Vérifie ton réseau.");
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panneau marque */}
      <div className="bg-grid relative hidden flex-col justify-between overflow-hidden border-r border-line/60 bg-deep/50 p-10 lg:flex">
        <div className="absolute -top-20 -left-20 h-80 w-80 rounded-full bg-ember/15 blur-[100px]" />
        <Link href="/"><Logo size={40} /></Link>
        <div className="relative">
          <h1 className="font-display text-4xl font-extrabold leading-tight">
            Apprends plus vite.<br />Crée <span className="text-gradient">plus grand.</span>
          </h1>
          <ul className="mt-6 space-y-3 text-sm text-mut">
            <li>🎓 Professeur IA vocal + examens blancs corrigés</li>
            <li>🧠 Répétition espacée qui bat la courbe de l&apos;oubli</li>
            <li>🎨 Studio : affiches, pubs, sites web, voix off, jingles</li>
            <li>🌍 Pensé pour l&apos;Afrique — dès 0 FCFA, Mobile Money</li>
          </ul>
        </div>
        <p className="relative text-xs text-mut">« La meilleure école du continent tient dans ta poche. »</p>
      </div>

      {/* Formulaire */}
      <div className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md anim">
          <Link href="/" className="mb-8 inline-block lg:hidden"><Logo /></Link>
          <h2 className="font-display text-2xl font-extrabold">
            {mode === "login" ? "Content de te revoir 👋" : "Crée ton compte gratuit 🚀"}
          </h2>
          <p className="mt-1 text-sm text-mut">
            {mode === "login" ? "Connecte-toi pour reprendre ta progression." : "30 secondes, sans carte. 15 messages IA/jour offerts + 2 000 FCFA de crédits Marketplace 🎁"}
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === "register" && (
              <div>
                <label className="label" htmlFor="name">Nom complet</label>
                <input id="name" className="input" placeholder="Ex. Awa Diallo" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
              </div>
            )}
            <div>
              <label className="label" htmlFor="email">Adresse e-mail</label>
              <input id="email" type="email" className="input" placeholder="toi@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="label" htmlFor="password">Mot de passe</label>
              <input id="password" type="password" className="input" placeholder={mode === "register" ? "8 caractères minimum" : "Ton mot de passe"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={mode === "register" ? 8 : 1} />
            </div>
            {mode === "register" && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="role">Je suis</label>
                  <select id="role" className="input" value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="student">Apprenant·e</option>
                    <option value="teacher">Enseignant·e</option>
                    <option value="parent">Parent</option>
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="level">Niveau</label>
                  <select id="level" className="input" value={level} onChange={(e) => setLevel(e.target.value)}>
                    {Object.entries(LEVELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
            {error && <div className="rounded-xl border border-rosea/40 bg-rosea/10 px-4 py-3 text-sm text-rose-300">{error}</div>}
            <button type="submit" className="btn-primary w-full !py-3.5" disabled={loading}>
              {loading ? <Spinner className="border-night/30 border-t-night" /> : mode === "login" ? "Se connecter →" : "Créer mon compte →"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-mut">
            {mode === "login" ? (
              <>Pas encore de compte ? <Link href="/register" className="font-semibold text-brand hover:underline">Inscris-toi gratuitement</Link></>
            ) : (
              <>Déjà membre ? <Link href="/login" className="font-semibold text-brand hover:underline">Connecte-toi</Link></>
            )}
          </p>

          <div className="card mt-8 p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-mut">⚡ Comptes de démonstration</div>
            <div className="mt-3 grid gap-2">
              {DEMO_ACCOUNTS.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  disabled={loading}
                  onClick={() => submit(undefined, { email: d.email, password: d.password })}
                  className="btn-ghost w-full justify-between !py-2.5 text-xs"
                >
                  <span>{d.label}</span>
                  <span className="text-mut">{d.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}