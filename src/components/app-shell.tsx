"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo, PlanPill } from "@/components/ui";
import { cn, initials, avatarColor } from "@/lib/utils";
import { xpTitle } from "@/lib/plans";

type ShellUser = { name: string; email: string; role: string; plan: string; xp: number; streak: number };

const NAV: { section: string; items: { href: string; icon: string; label: string; adminOnly?: boolean }[] }[] = [
  {
    section: "AFRILEO Academy",
    items: [
      { href: "/app", icon: "🏠", label: "Accueil & espace perso" },
      { href: "/app/professeur", icon: "🎙️", label: "Mon professeur IA" },
      { href: "/app/cours", icon: "📚", label: "Mes cours & documents" },
      { href: "/app/revisions", icon: "🧠", label: "Révisions vocales" },
      { href: "/app/examens", icon: "📝", label: "Examens blancs" },
      { href: "/app/orientation", icon: "🧭", label: "Orientation pro IA" },
      { href: "/app/classes", icon: "🏫", label: "Classes virtuelles" },
    ],
  },
  {
    section: "AFRILEO Studio",
    items: [
      { href: "/app/studio", icon: "🎨", label: "Studio IA & Africa" },
      { href: "/app/marketplace", icon: "🛒", label: "AI Marketplace" },
    ],
  },
  {
    section: "Communauté & Suivi",
    items: [
      { href: "/app/communaute", icon: "⚔️", label: "Communauté & défis" },
      { href: "/app/stats", icon: "📊", label: "Mes statistiques" },
    ],
  },
  {
    section: "Compte & Gestion",
    items: [
      { href: "/app/abonnement", icon: "💳", label: "Abonnement & factures" },
      { href: "/app/admin", icon: "🛡️", label: "Administration générale", adminOnly: true },
    ],
  },
];

export default function AppShell({ user, children }: { user: ShellUser; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const open = openForPath === pathname;
  const setOpen = (next: boolean) => setOpenForPath(next ? pathname : null);
  const online = useSyncExternalStore(
    (cb) => {
      window.addEventListener("online", cb);
      window.addEventListener("offline", cb);
      return () => {
        window.removeEventListener("online", cb);
        window.removeEventListener("offline", cb);
      };
    },
    () => navigator.onLine,
    () => true
  );
  const title = xpTitle(user.xp);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    if ("caches" in window) {
      caches.keys().then((ks) => ks.forEach((k) => caches.delete(k))).catch(() => {});
    }
    router.push("/");
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-line/60 px-4">
        <Link href="/app"><Logo size={28} /></Link>
        <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-bold", online ? "bg-mint/15 text-mint" : "bg-cyana/15 text-cyana")}>
          {online ? "● En ligne" : "📴 Hors-ligne"}
        </span>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {NAV.map((group) => {
          const items = group.items.filter((i) => !i.adminOnly || user.role === "admin");
          if (!items.length) return null;
          return (
            <div key={group.section} className="mb-4">
              <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-mut/70">{group.section}</div>
              {items.map((item) => {
                const active = item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "mb-0.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                      active
                        ? "bg-gradient-to-r from-brand/20 to-ember/10 text-snow shadow-[inset_0_0_0_1px_rgba(245,158,11,0.3)]"
                        : "text-mut hover:bg-white/[0.05] hover:text-snow"
                    )}
                  >
                    <span className="text-base">{item.icon}</span>
                    {item.label}
                    {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand" />}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>
      <div className="border-t border-line/60 p-3">
        <div className="card !rounded-xl p-3">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-night"
              style={{ backgroundColor: avatarColor(user.email) }}
            >
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">{user.name}</div>
              <PlanPill plan={user.plan} />
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-mut">
            <span>🔥 {user.streak} j · {title.current}</span>
            <span className="font-bold text-brand">{user.xp} XP</span>
          </div>
          <button onClick={logout} className="mt-2.5 w-full rounded-lg border border-line bg-white/[0.03] py-1.5 text-xs font-semibold text-mut transition hover:bg-white/[0.07] hover:text-snow">
            Se déconnecter
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-night">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-line/60 bg-deep/70 backdrop-blur-xl lg:block">
        {sidebar}
      </aside>

      {/* Topbar mobile */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line/60 bg-night/85 px-4 backdrop-blur-xl lg:hidden">
        <Link href="/app"><Logo size={26} /></Link>
        <div className="flex items-center gap-2">
          <span className="chip !py-0.5 text-[11px]">🔥 {user.streak}</span>
          <span className="chip !py-0.5 text-[11px] text-brand">{user.xp} XP</span>
          <button
            onClick={() => setOpen(true)}
            aria-label="Ouvrir le menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white/[0.04] text-lg"
          >
            ☰
          </button>
        </div>
      </header>

      {/* Drawer mobile */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-night/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="anim absolute inset-y-0 left-0 w-[280px] border-r border-line bg-deep">
            <button
              onClick={() => setOpen(false)}
              aria-label="Fermer le menu"
              className="absolute right-3 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-line text-sm text-mut"
            >
              ✕
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <main className="lg:pl-[264px]">
        <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">{children}</div>
      </main>
    </div>
  );
}