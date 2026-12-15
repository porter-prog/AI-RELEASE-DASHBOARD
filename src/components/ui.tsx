import type { ReactNode } from "react";
import { cn } from "../utils/cn";
import { DOMAIN_META, hostOf } from "../lib/util";
import type { ModelDomain, ModelType } from "../types";

export const TYPE_COLOR: Record<ModelType, string> = { open: "#10b981", closed: "#8b5cf6" };

export function Card({ title, subtitle, right, children, className, bodyClass }: {
  title?: ReactNode; subtitle?: ReactNode; right?: ReactNode; children: ReactNode; className?: string; bodyClass?: string;
}) {
  return (
    <section className={cn("rounded-2xl border border-white/8 bg-slate-900/60 backdrop-blur shadow-lg shadow-black/20", className)}>
      {(title || right) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/6 px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-slate-100">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
          </div>
          {right}
        </header>
      )}
      <div className={cn("p-4", bodyClass)}>{children}</div>
    </section>
  );
}

export function Segmented<T extends string>({ value, onChange, options, size = "md", full = false, className }: {
  value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode; title?: string }[]; size?: "sm" | "md"; full?: boolean; className?: string;
}) {
  return (
    <div className={cn("inline-flex rounded-lg border border-white/10 bg-slate-950/60 p-0.5", full && "flex w-full flex-wrap gap-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          title={o.title}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-md font-medium transition-colors",
            size === "sm" ? "px-2 py-1 text-[11px]" : "px-3 py-1.5 text-xs",
            full ? "min-w-[76px] flex-1" : "",
            value === o.value ? "bg-indigo-500/90 text-white shadow" : "text-slate-400 hover:text-slate-100 hover:bg-white/5"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function TypeBadge({ type }: { type: ModelType }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        type === "open" ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30" : "bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/30"
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", type === "open" ? "bg-emerald-400" : "bg-violet-400")} />
      {type === "open" ? "Open" : "Closed"}
    </span>
  );
}

export function DomainBadge({ domain, compact = false }: { domain: ModelDomain; compact?: boolean }) {
  const meta = DOMAIN_META[domain];
  return (
    <span title={meta.label} className="inline-flex items-center gap-1 text-[10px] text-slate-400">
      <span>{meta.icon}</span>
      {!compact && <span>{meta.label}</span>}
    </span>
  );
}

export function Pill({ children, tone = "slate", className }: { children: ReactNode; tone?: "slate" | "emerald" | "amber" | "red" | "indigo" | "cyan" | "violet"; className?: string }) {
  const tones = {
    slate: "bg-slate-500/15 text-slate-300 ring-slate-500/25",
    emerald: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
    amber: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
    red: "bg-red-500/15 text-red-300 ring-red-500/30",
    indigo: "bg-indigo-500/15 text-indigo-300 ring-indigo-500/30",
    cyan: "bg-cyan-500/15 text-cyan-300 ring-cyan-500/30",
    violet: "bg-violet-500/15 text-violet-300 ring-violet-500/30",
  };
  return <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ring-1", tones[tone], className)}>{children}</span>;
}

export function Stat({ label, value, sub, accent }: { label: string; value: ReactNode; sub?: ReactNode; accent?: string }) {
  return (
    <div className="rounded-xl border border-white/8 bg-slate-900/60 p-3.5">
      <div className="text-[11px] uppercase tracking-wider text-slate-400">{label}</div>
      <div className="num mt-1 text-2xl font-bold" style={accent ? { color: accent } : undefined}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-400">{sub}</div>}
    </div>
  );
}

export function ExtLink({ href, children, className, title }: { href: string; children?: ReactNode; className?: string; title?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" title={title ?? href}
      className={cn("inline-flex items-center gap-1 text-indigo-300 hover:text-indigo-200 hover:underline underline-offset-2", className)}>
      {children ?? hostOf(href)}
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="shrink-0 opacity-70"><path d="M7 17 17 7M8 7h9v9" /></svg>
    </a>
  );
}

export function SourceLink({ url, source }: { url: string; source?: string }) {
  return (
    <ExtLink href={url} className="text-[11px]">
      <span className="text-slate-400">источник:</span> {source || hostOf(url)}
    </ExtLink>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-400">{children}</div>;
}

export function Meter({ value, max = 100, color = "#6366f1", className }: { value: number; max?: number; color?: string; className?: string }) {
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-white/8", className)}>
      <div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, (value / max) * 100))}%`, background: color }} />
    </div>
  );
}

export function Modal({ open, onClose, children, wide }: { open: boolean; onClose: () => void; children: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className={cn("relative my-8 w-full rounded-2xl border border-white/10 bg-slate-900 shadow-2xl", wide ? "max-w-4xl" : "max-w-2xl")} onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Закрыть">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        {children}
      </div>
    </div>
  );
}

export function sentimentColor(score: number) {
  return score >= 75 ? "#10b981" : score >= 55 ? "#f59e0b" : "#ef4444";
}
