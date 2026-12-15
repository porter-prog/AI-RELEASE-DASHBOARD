import { useMemo, useState } from "react";
import { forecastAll, type CompanyForecast, type FStatus, type PendingForecast } from "../lib/forecast";
import { useStore } from "../lib/store";
import { addDays, countryFlag, daysBetween, fmtDate, fmtShort, parseDate } from "../lib/util";
import type { Signal } from "../types";
import { cn } from "../utils/cn";
import { Card, ExtLink, Pill, Segmented, Stat } from "./ui";

const KIND: Record<Signal["kind"], { icon: string; label: string; tone: "emerald" | "cyan" | "amber" | "indigo" | "slate" }> = {
  official: { icon: "🏛", label: "Официально", tone: "emerald" },
  insider: { icon: "🕵️", label: "Инсайд", tone: "cyan" },
  leak: { icon: "💧", label: "Утечка", tone: "amber" },
  market: { icon: "📈", label: "Рынок", tone: "indigo" },
  rumor: { icon: "💬", label: "Слух", tone: "slate" },
};
const PSTATUS: Record<string, string> = { confirmed: "Подтверждена", testing: "В тестировании", leaked: "Утечка", rumor: "Слух", training: "Обучается" };

interface Headline {
  name: string; kind: "pending" | "cadence"; predicted: Date | null; windowStart: Date | null; windowEnd: Date | null;
  status: FStatus | "unknown"; lateDays: number; prob30: number; confidence: "low" | "mid" | "high"; rawPredicted: Date | null; sota?: boolean;
}

function headline(f: CompanyForecast): Headline {
  if (f.next) {
    const n = f.next;
    return { name: n.pending.name, kind: "pending", predicted: n.predicted, windowStart: n.windowStart, windowEnd: n.windowEnd, status: n.status, lateDays: n.lateDays, prob30: n.prob30, confidence: n.confidence, rawPredicted: n.rawPredicted, sota: n.pending.sotaPotential };
  }
  return { name: "Следующий релиз (по каденции)", kind: "cadence", predicted: f.baseline, windowStart: f.windowStart, windowEnd: f.windowEnd, status: f.status, lateDays: f.lateDays, prob30: f.prob30, confidence: f.confidence, rawPredicted: f.baseline };
}

export function StatusBadge({ status, lateDays, windowEnd, today, big }: { status: FStatus | "unknown"; lateDays: number; windowEnd: Date | null; today: Date; big?: boolean }) {
  const cls = big ? "px-3 py-1 text-xs" : "px-2 py-0.5 text-[11px]";
  if (status === "overdue")
    return <span className={cn("inline-flex items-center gap-1 rounded-full bg-red-500/15 font-semibold text-red-300 ring-1 ring-red-500/40", cls)}><span className="pulse-soft">⏰</span> запаздывает на {lateDays} дн.</span>;
  if (status === "in-window")
    return <span className={cn("inline-flex items-center gap-1 rounded-full bg-amber-500/15 font-semibold text-amber-300 ring-1 ring-amber-500/40", cls)}>🎯 в окне ожидания{windowEnd ? ` · ещё ${Math.max(0, daysBetween(today, windowEnd))} дн.` : ""}</span>;
  if (status === "upcoming")
    return <span className={cn("inline-flex items-center gap-1 rounded-full bg-emerald-500/15 font-semibold text-emerald-300 ring-1 ring-emerald-500/30", cls)}>⏳ ожидается</span>;
  return <Pill>нет данных</Pill>;
}

function ProbBar({ p }: { p: number }) {
  const col = p > 0.6 ? "#10b981" : p > 0.3 ? "#f59e0b" : "#64748b";
  return (
    <div className="flex items-center gap-2" title="Вероятность релиза в ближайшие 30 дней (при условии, что модель ещё не вышла)">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/8"><div className="h-full rounded-full" style={{ width: `${p * 100}%`, background: col }} /></div>
      <span className="num text-[11px] font-semibold" style={{ color: col }}>{Math.round(p * 100)}%</span>
    </div>
  );
}

const CONF = { low: { t: "низкая", tone: "slate" as const }, mid: { t: "средняя", tone: "amber" as const }, high: { t: "высокая", tone: "emerald" as const } };

type SortMode = "date" | "late" | "prob" | "recent" | "name";
type Filter = "all" | "late" | "sota" | "us" | "cn";

export function ForecastTab() {
  const { db, today } = useStore();
  const [view, setView] = useState<"companies" | "models" | "timeline">("companies");
  const [sort, setSort] = useState<SortMode>("date");
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(null);

  const all = useMemo(() => forecastAll(db, today), [db, today]);
  const heads = useMemo(() => new Map(all.map((f) => [f.company.id, headline(f)])), [all]);

  const rows = useMemo(() => {
    let r = all.filter((f) => {
      const h = heads.get(f.company.id)!;
      if (filter === "late") return h.status === "overdue";
      if (filter === "sota") return f.company.history.some((x) => x.sota);
      if (filter === "us") return f.company.country === "US";
      if (filter === "cn") return f.company.country === "CN";
      return true;
    });
    r = [...r].sort((a, b) => {
      const ha = heads.get(a.company.id)!, hb = heads.get(b.company.id)!;
      switch (sort) {
        case "late": return hb.lateDays - ha.lateDays;
        case "prob": return hb.prob30 - ha.prob30;
        case "recent": return (a.daysSinceLast ?? 1e9) - (b.daysSinceLast ?? 1e9);
        case "name": return a.company.name.localeCompare(b.company.name);
        default: return (ha.predicted?.getTime() ?? 1e15) - (hb.predicted?.getTime() ?? 1e15);
      }
    });
    return r;
  }, [all, heads, sort, filter]);

  const allPending = useMemo(() => all.flatMap((f) => f.pending.map((p) => ({ f, p }))).sort((a, b) => a.p.predicted.getTime() - b.p.predicted.getTime()), [all]);
  const overdue = all.filter((f) => heads.get(f.company.id)!.status === "overdue");
  const inWin = all.filter((f) => heads.get(f.company.id)!.status === "in-window");
  const soonest = allPending.find((x) => x.p.status !== "overdue") ?? allPending[0];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-indigo-400/20 bg-gradient-to-r from-indigo-500/10 via-slate-900/60 to-cyan-500/10 p-4">
        <h2 className="text-lg font-bold text-white">🔮 Forecast — когда ждать новые модели</h2>
        <p className="mt-1 max-w-4xl text-xs leading-relaxed text-slate-300">
          Модель прогноза: для каждой компании берётся история <b>значимых релизов</b>, считаются интервалы между ними — с экспоненциальным весом на последние окна (вес каждого более раннего окна падает в 2.5 раза) и медианой за всю историю.
          Затем прогноз корректируется <b>сигналами</b>: официальные заявления, инсайды, утечки и рынки предсказаний (вес по надёжности и «свежести»). Просроченные сигналы сдвигаются вперёд, а если окно ожидания закрылось — показывается <b className="text-red-300">«запаздывает на N дн.»</b>.
          Сегодня для расчёта: <b>{fmtDate(today)}</b>. Это вероятностная оценка, а не обещание.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Компаний в трекере" value={all.length} sub={`${allPending.length} ожидаемых моделей`} />
        <Stat label="Запаздывают" value={overdue.length} accent="#f87171" sub={overdue.slice(0, 3).map((f) => f.company.name.split(" ")[0]).join(", ") || "нет"} />
        <Stat label="В окне ожидания" value={inWin.length} accent="#fbbf24" sub={inWin.slice(0, 3).map((f) => f.company.name.split(" ")[0]).join(", ") || "нет"} />
        <Stat label="Ближайший ожидаемый" value={soonest ? fmtShort(soonest.p.predicted) : "—"} accent="#34d399" sub={soonest ? `${soonest.p.pending.name}` : ""} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Segmented value={view} onChange={setView} options={[{ value: "companies", label: "По компаниям" }, { value: "models", label: "Ожидаемые модели" }, { value: "timeline", label: "Таймлайн" }]} />
        {view === "companies" && (
          <>
            <Segmented size="sm" value={filter} onChange={setFilter} options={[{ value: "all", label: "Все" }, { value: "late", label: "Запаздывают" }, { value: "sota", label: "Были SOTA" }, { value: "us", label: "🇺🇸" }, { value: "cn", label: "🇨🇳" }]} />
            <select value={sort} onChange={(e) => setSort(e.target.value as SortMode)} className="rounded-lg border border-white/10 bg-slate-950 px-2 py-1.5 text-xs">
              <option value="date">Сортировка: ближайший релиз</option>
              <option value="late">Сортировка: больше всего запаздывает</option>
              <option value="prob">Сортировка: вероятность за 30 дн.</option>
              <option value="recent">Сортировка: давно не выпускали</option>
              <option value="name">Сортировка: имя</option>
            </select>
          </>
        )}
      </div>

      {view === "companies" && (
        <div className="space-y-2.5">
          <div className="hidden grid-cols-[1.3fr_1.4fr_1.4fr_1.2fr_2fr] gap-3 px-4 text-[10px] font-semibold uppercase tracking-wider text-slate-500 lg:grid">
            <span>Компания</span><span>Последняя модель</span><span>Последняя SOTA</span><span>Каденция (дн.)</span><span>Прогноз следующей</span>
          </div>
          {rows.map((f) => {
            const h = heads.get(f.company.id)!;
            const isOpen = open === f.company.id;
            return (
              <div key={f.company.id} className={cn("rounded-2xl border bg-slate-900/60 transition-colors", h.status === "overdue" ? "border-red-500/30" : "border-white/8", isOpen && "bg-slate-900/90")}>
                <button className="grid w-full gap-3 px-4 py-3 text-left lg:grid-cols-[1.3fr_1.4fr_1.4fr_1.2fr_2fr] lg:items-center" onClick={() => setOpen(isOpen ? null : f.company.id)}>
                  <div className="flex items-center gap-2.5">
                    <span className="h-8 w-1.5 rounded-full" style={{ background: f.company.color ?? "#6366f1" }} />
                    <div><div className="font-semibold text-white">{f.company.name}</div><div className="text-[11px] text-slate-400">{countryFlag(f.company.country)} {f.dataPoints} знач. релизов · уверенность <span className={cn(f.confidence === "high" ? "text-emerald-300" : f.confidence === "mid" ? "text-amber-300" : "text-slate-400")}>{CONF[f.confidence].t}</span></div></div>
                  </div>
                  <div className="text-sm"><div className="text-slate-100">{f.last?.name ?? "—"}</div><div className="text-[11px] text-slate-400">{f.last ? fmtDate(f.last.date) : ""} · {f.daysSinceLast} дн. назад</div></div>
                  <div className="text-sm">{f.lastSota ? <><div className="text-amber-200">★ {f.lastSota.name}</div><div className="text-[11px] text-slate-400">{fmtDate(f.lastSota.date)} · {f.daysSinceSota} дн. назад</div></> : <span className="text-xs text-slate-500">SOTA не фиксировалась</span>}</div>
                  <div className="text-xs text-slate-300"><div>Ø всего <b className="num">{Math.round(f.meanAll)}</b> · посл.3 <b className="num">{Math.round(f.recentAvg)}</b></div><div className="text-[11px] text-slate-400">ожид. интервал <b className="num text-slate-200">{Math.round(f.expected)}</b> ± {Math.round(f.sigma)}</div></div>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5"><span className="text-sm font-medium text-slate-100">{h.name}</span>{h.sota && <Pill tone="amber">SOTA-класс</Pill>}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <StatusBadge status={h.status} lateDays={h.lateDays} windowEnd={h.windowEnd} today={today} />
                      {h.predicted && <span className="text-[11px] text-slate-400">≈ {fmtShort(h.predicted)}{h.windowStart && h.windowEnd ? ` (${fmtShort(h.windowStart)} – ${fmtShort(h.windowEnd)})` : ""}</span>}
                    </div>
                    <div className="mt-1.5"><ProbBar p={h.prob30} /></div>
                  </div>
                </button>
                {isOpen && <CompanyDetail f={f} today={today} />}
              </div>
            );
          })}
        </div>
      )}

      {view === "models" && (
        <div className="grid gap-3 lg:grid-cols-2">
          {allPending.map(({ f, p }) => <PendingCard key={p.pending.id} f={f} p={p} today={today} />)}
        </div>
      )}

      {view === "timeline" && <Timeline items={allPending} today={today} />}
    </div>
  );
}

function CompanyDetail({ f, today }: { f: CompanyForecast; today: Date }) {
  const max = Math.max(...f.intervals, f.daysSinceLast ?? 0, f.expected, 1);
  const major = f.major;
  const elapsed = major.length ? daysBetween(parseDate(major[major.length - 1].date), today) : 0;
  return (
    <div className="space-y-4 border-t border-white/6 px-4 pb-4 pt-3">
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Интервалы между значимыми релизами</h4>
          {f.intervals.length ? (
            <div className="space-y-1.5">
              {f.intervals.map((d, i) => (
                <div key={i} className="flex items-center gap-2 text-[11px]" title={`${major[i].name} → ${major[i + 1].name}`}>
                  <span className="w-44 truncate text-slate-400">{major[i].name} → {major[i + 1].name}</span>
                  <div className="relative h-3 flex-1 rounded bg-white/5"><div className="h-full rounded bg-indigo-500/80" style={{ width: `${(d / max) * 100}%`, opacity: 0.45 + 0.55 * ((i + 1) / f.intervals.length) }} /><div className="absolute top-[-2px] h-4 w-px bg-amber-300" style={{ left: `${(f.expected / max) * 100}%` }} /></div>
                  <span className="num w-9 text-right text-slate-200">{d}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 text-[11px]">
                <span className="w-44 truncate font-semibold text-slate-200">Сейчас: {major[major.length - 1]?.name} → ?</span>
                <div className="relative h-3 flex-1 rounded bg-white/5"><div className={cn("h-full rounded", elapsed > f.expected + f.sigma ? "bg-red-500" : "bg-emerald-500")} style={{ width: `${Math.min(100, (elapsed / max) * 100)}%` }} /><div className="absolute top-[-2px] h-4 w-px bg-amber-300" style={{ left: `${(f.expected / max) * 100}%` }} /></div>
                <span className="num w-9 text-right font-semibold">{elapsed}</span>
              </div>
              <p className="text-[10px] text-slate-500">Жёлтая черта — ожидаемый интервал ({Math.round(f.expected)} дн.). Более свежие окна нарисованы ярче и весят больше. Медиана за всё время: {Math.round(f.medianAll)} дн.</p>
            </div>
          ) : <p className="text-xs text-slate-400">Недостаточно данных: используется общий prior (~110 дн.).</p>}
          {f.company.notes && <p className="mt-2 rounded-lg bg-white/4 p-2 text-xs text-slate-300">{f.company.notes}</p>}
        </div>
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">История релизов</h4>
          <ol className="relative max-h-64 space-y-1.5 overflow-y-auto border-l border-white/10 pl-4 text-xs">
            {[...f.company.history].sort((a, b) => b.date.localeCompare(a.date)).map((h) => (
              <li key={h.name + h.date} className="relative">
                <span className={cn("absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ring-2 ring-slate-900", h.sota ? "bg-amber-400" : h.major === false ? "bg-slate-600" : "bg-indigo-400")} />
                <span className={cn("font-medium", h.major === false ? "text-slate-400" : "text-slate-100")}>{h.name}</span> {h.sota && <span className="text-amber-300">★ SOTA</span>} {h.major === false && <span className="text-[10px] text-slate-500">(малый релиз, не в расчёте)</span>}
                <div className="text-[11px] text-slate-500">{fmtDate(h.date)}{h.approx ? " (≈ дата приблизительная)" : ""}</div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Ожидаемые / невышедшие модели ({f.pending.length})</h4>
        {f.pending.length ? <div className="grid gap-3 lg:grid-cols-2">{f.pending.map((p) => <PendingCard key={p.pending.id} f={f} p={p} today={today} compact />)}</div> : <p className="text-xs text-slate-400">Нет известных сигналов. Прогноз по каденции: ≈ {f.baseline ? fmtDate(f.baseline) : "—"}.</p>}
      </div>
    </div>
  );
}

function PendingCard({ f, p, today, compact }: { f: CompanyForecast; p: PendingForecast; today: Date; compact?: boolean }) {
  const pm = p.pending;
  const daysTo = daysBetween(today, p.predicted);
  return (
    <div className={cn("rounded-xl border bg-slate-950/50 p-3.5", p.status === "overdue" ? "border-red-500/30" : "border-white/8")}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            {!compact && <span className="h-3 w-1 rounded-full" style={{ background: f.company.color }} />}
            <span className="font-semibold text-white">{pm.name}</span>
            <Pill tone={pm.status === "confirmed" ? "emerald" : pm.status === "testing" ? "cyan" : pm.status === "leaked" ? "amber" : "slate"}>{PSTATUS[pm.status]}</Pill>
            {pm.sotaPotential && <Pill tone="amber">★ потенциальная SOTA</Pill>}
          </div>
          {!compact && <div className="text-[11px] text-slate-400">{countryFlag(f.company.country)} {f.company.name}</div>}
        </div>
        <StatusBadge status={p.status} lateDays={p.lateDays} windowEnd={p.windowEnd} today={today} />
      </div>
      {pm.summary && <p className="mt-2 text-xs text-slate-300">{pm.summary}</p>}
      <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-lg bg-white/4 p-2"><div className="text-[10px] uppercase text-slate-500">Оценка</div><div className="num font-semibold text-slate-100">{fmtShort(p.predicted)} {p.predicted.getUTCFullYear() !== today.getUTCFullYear() && p.predicted.getUTCFullYear()}</div><div className="text-[10px] text-slate-400">{daysTo >= 0 ? `через ${daysTo} дн.` : `${-daysTo} дн. назад`}</div></div>
        <div className="rounded-lg bg-white/4 p-2"><div className="text-[10px] uppercase text-slate-500">Окно</div><div className="num font-semibold text-slate-100">{fmtShort(p.windowStart)} – {fmtShort(p.windowEnd)}</div><div className="text-[10px] text-slate-400">± {Math.round(p.sigma * 0.9)} дн.</div></div>
        <div className="rounded-lg bg-white/4 p-2"><div className="text-[10px] uppercase text-slate-500">30 / 14 дней</div><div className="num font-semibold text-slate-100">{Math.round(p.prob30 * 100)}% / {Math.round(p.prob14 * 100)}%</div><div className="text-[10px] text-slate-400">уверенность: {CONF[p.confidence].t}</div></div>
      </div>
      {p.status === "overdue" && <p className="mt-2 rounded-lg bg-red-500/10 p-2 text-[11px] text-red-200 ring-1 ring-red-500/20">Ожидали ≈ {fmtDate(p.rawPredicted)}, окно закрылось {fmtDate(p.windowEnd.getTime() > p.rawPredicted.getTime() ? addDays(p.rawPredicted, Math.round(p.sigma * 0.9)) : p.windowEnd)}. Модель запаздывает на <b>{p.lateDays} дн.</b> — новая оценка ≈ {fmtDate(p.predicted)}.</p>}
      {pm.signals.length > 0 && (
        <div className="mt-2.5 space-y-1.5">
          {[...pm.signals].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")).map((s, i) => (
            <div key={i} className="flex items-start gap-2 rounded-lg bg-white/3 p-2 text-[11px]">
              <span title={KIND[s.kind].label}>{KIND[s.kind].icon}</span>
              <div className="min-w-0 flex-1 text-slate-300">
                <span className="text-slate-100">{s.text}</span>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px] text-slate-500">
                  <Pill tone={KIND[s.kind].tone} className="!py-0 !text-[10px]">{KIND[s.kind].label}</Pill>
                  {s.date && <span>{fmtDate(s.date)}</span>}
                  {s.expected && <span>→ ожидание {fmtDate(s.expected)}</span>}
                  {s.confidence != null && <span>надёжность {Math.round(s.confidence * 100)}%</span>}
                  {s.url && <ExtLink href={s.url} className="text-[10px]">{s.source ?? "источник"}</ExtLink>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <details className="mt-2 text-[11px] text-slate-400">
        <summary className="cursor-pointer hover:text-slate-200">Как посчитано</summary>
        <ul className="ml-4 mt-1 list-disc space-y-0.5">{p.reasons.length ? p.reasons.map((r, i) => <li key={i}>{r}</li>) : <li>по каденции компании</li>}{p.cadenceUsed && <li>каденция компании учтена в оценке (≈ {Math.round(f.expected)} дн. между релизами)</li>}</ul>
      </details>
    </div>
  );
}

function Timeline({ items, today }: { items: { f: CompanyForecast; p: PendingForecast }[]; today: Date }) {
  const start = addDays(today, -20);
  const end = addDays(today, 200);
  const span = daysBetween(start, end);
  const pos = (d: Date) => Math.max(0, Math.min(100, (daysBetween(start, d) / span) * 100));
  const monthsList: Date[] = [];
  for (let d = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1)); d <= end; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))) monthsList.push(d);
  const color = (s: FStatus) => (s === "overdue" ? "#ef4444" : s === "in-window" ? "#f59e0b" : "#10b981");
  return (
    <Card title="Таймлайн ожидаемых релизов" subtitle="Полоса — окно ожидания, ромб — оценка. Красным — запаздывающие модели. Сигналы с горизонтом >200 дн. обрезаны по краю.">
      <div className="overflow-x-auto">
        <div className="min-w-[720px]">
          <div className="relative ml-52 h-6 border-b border-white/10">
            {monthsList.map((m) => <div key={m.getTime()} className="absolute top-0 border-l border-white/10 pl-1 text-[10px] text-slate-400" style={{ left: `${pos(m)}%` }}>{m.toLocaleDateString("ru-RU", { month: "short", year: "2-digit", timeZone: "UTC" })}</div>)}
          </div>
          <div className="relative">
            <div className="pointer-events-none absolute bottom-0 top-0 ml-52 w-full">
              <div className="absolute bottom-0 top-0 border-l-2 border-dashed border-indigo-400/70" style={{ left: `${pos(today)}%` }}><span className="absolute -top-0.5 left-1 rounded bg-indigo-500 px-1 text-[9px] text-white">сегодня</span></div>
              {monthsList.map((m) => <div key={m.getTime()} className="absolute bottom-0 top-0 border-l border-white/5" style={{ left: `${pos(m)}%` }} />)}
            </div>
            {items.map(({ f, p }) => (
              <div key={p.pending.id} className="relative flex h-9 items-center border-b border-white/5">
                <div className="w-52 shrink-0 truncate pr-2 text-xs"><span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: f.company.color }} /><span className="text-slate-100">{p.pending.name}</span></div>
                <div className="relative h-full flex-1">
                  <div className="absolute top-1/2 h-3 -translate-y-1/2 rounded-full" style={{ left: `${pos(p.windowStart)}%`, width: `${Math.max(1, pos(p.windowEnd) - pos(p.windowStart))}%`, background: color(p.status), opacity: 0.35 }} />
                  <div className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px]" style={{ left: `${pos(p.predicted)}%`, background: color(p.status) }} title={`${p.pending.name}: ≈ ${fmtDate(p.predicted)}`} />
                  <span className="absolute top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap text-[10px] text-slate-400" style={{ left: `${Math.min(pos(p.predicted), 80)}%` }}>{fmtShort(p.predicted)}{p.status === "overdue" ? ` · −${p.lateDays}д` : ""}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
