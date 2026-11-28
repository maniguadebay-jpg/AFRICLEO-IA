import type { ReactNode } from "react";
import { cn, mdToHtml } from "@/lib/utils";
import { getPlan } from "@/lib/plans";

export function Logo({ size = 34, withText = true, className }: { size?: number; withText?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
        <defs>
          <linearGradient id="afg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fbbf24" />
            <stop offset="0.55" stopColor="#f97316" />
            <stop offset="1" stopColor="#f43f5e" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#afg)" />
        <path d="M24 9 L37 37 H31.5 L24 20.5 L16.5 37 H11 Z" fill="#140d02" />
        <circle cx="24" cy="33.5" r="3.4" fill="#140d02" />
        <path d="M14 12.5 l3.2 2.2 M34 12.5 l-3.2 2.2 M24 5.5 v3.4" stroke="#140d02" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      {withText && (
        <span className="font-display text-lg font-extrabold tracking-tight">
          AFRILEO<span className="text-gradient"> AI</span>
        </span>
      )}
    </span>
  );
}

export function Markdown({ content, className }: { content: string; className?: string }) {
  return <div className={cn("prose-af", className)} dangerouslySetInnerHTML={{ __html: mdToHtml(content) }} />;
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-brand/30 border-t-brand align-middle",
        className
      )}
      aria-label="Chargement"
    />
  );
}

export function Empty({ icon, title, desc, children }: { icon: string; title: string; desc: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-8 py-14 text-center">
      <div className="text-5xl">{icon}</div>
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <p className="max-w-md text-sm text-mut">{desc}</p>
      {children}
    </div>
  );
}

export function PlanPill({ plan, className }: { plan: string; className?: string }) {
  const p = getPlan(plan);
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold", className)}
      style={{ backgroundColor: p.accent + "22", color: p.accent, border: `1px solid ${p.accent}44` }}
    >
      {p.id === "premium" ? "★ " : ""}
      {p.name}
    </span>
  );
}

export function ProgressBar({ value, max, color = "#f59e0b", className }: { value: number; max: number; color?: string; className?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-white/[0.06]", className)}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  );
}

export function PageHead({ icon, title, desc, children }: { icon: string; title: string; desc: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">
          <span className="mr-2">{icon}</span>
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-mut">{desc}</p>
      </div>
      {children}
    </div>
  );
}