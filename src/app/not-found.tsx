import Link from "next/link";
import { Logo } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="bg-grid flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <Logo size={44} />
      <div className="font-display mt-8 text-7xl font-extrabold text-gradient">404</div>
      <h1 className="font-display mt-3 text-xl font-bold">Cette page s&apos;est perdue dans le Sahel…</h1>
      <p className="mt-2 max-w-md text-sm text-mut">
        Le lien est peut-être cassé, ou la page a été déplacée. Pas de panique : ton professeur IA, tes cours et tes créations sont bien au chaud.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">← Retour à l&apos;accueil</Link>
        <Link href="/app" className="btn-ghost">🏠 Mon espace</Link>
      </div>
    </div>
  );
}