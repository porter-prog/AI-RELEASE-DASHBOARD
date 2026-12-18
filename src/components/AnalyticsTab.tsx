import { useMemo, useState } from "react";
import { useStore } from "../lib/store";
import { addDays, blendedPrice, countryFlag, countryName, DOMAIN_META, DOMAIN_ORDER, domainOf, isMultimodal, median, modelMatchesDomain, monthsAgo, parseDate } from "../lib/util";
import type { AIModel } from "../types";
import { Card, Segmented, Stat, TYPE_COLOR } from "./ui";

type Period = "3" | "6" | "12" | "all";
type CMetric = "count" | "best" | "avg" | "openShare" | "price";
const METRIC_LABEL: Record<CMetric, string> = { count: "Кол-во моделей", best: "Лучший композит", avg: "Средний композит", openShare: "Доля open, %", price: "Средняя цена (blend), $" };

export function AnalyticsTab() {
  const { db, today, composite } = useStore();
  const [period, setPeriod] = useState<Period>("6");
  const [cm, setCm] = useState<CMetric>("count");
  const [flagshipOnly, setFlagshipOnly] = useState(false);

  const inPeriod = useMemo(() => {
    const from = period === "all" ? null : monthsAgo(today, Number(period));
    return db.models.filter((m) => (!from || parseDate(m.releaseDate) >= from) && (!flagshipOnly || m.tier === "flagship"));
  }, [db.models, period, today, flagshipOnly]);

  const score = (m: AIModel) => composite[m.id] ?? null;
  const scores = (arr: AIModel[]) => arr.map(score).filter((x): x is number => x != null);
  const best = (arr: AIModel[]) => arr.filter((m) => score(m) != null).sort((a, b) => score(b)! - score(a)!)[0];
  const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

  const open = inPeriod.filter((m) => m.type === "open");
  const closed = inPeriod.filter((m) => m.type === "closed");
  const bestOpen = best(db.models.filter((m) => m.type === "open" && inPeriod.includes(m)));
  const bestClosed = best(closed);
  const gap = bestOpen && bestClosed ? score(bestClosed)! - score(bestOpen)! : null;
  const aaOpen = Math.max(0, ...open.map((m) => m.benchmarks?.aaIndex ?? 0));
  const aaClosed = Math.max(0, ...closed.map((m) => m.benchmarks?.aaIndex ?? 0));

  // страны
  const countryRows = useMemo(() => {
    const cs = [...new Set(inPeriod.map((m) => m.country))];
    const leaderBest = Math.max(0, ...scores(inPeriod));
    return cs.map((c) => {
      const arr = inPeriod.filter((m) => m.country === c);
      const sc = scores(arr);
      const b = best(arr);
      const prices = arr.map(blendedPrice).filter((x): x is number => x != null);
      return {
        c, n: arr.length, nOpen: arr.filter((m) => m.type === "open").length, nClosed: arr.filter((m) => m.type === "closed").length,
        best: sc.length ? Math.max(...sc) : 0, bestModel: b, avg: avg(sc), price: avg(prices), companies: new Set(arr.map((m) => m.company)).size,
        gap: leaderBest - (sc.length ? Math.max(...sc) : 0), openShare: arr.length ? (arr.filter((m) => m.type === "open").length / arr.length) * 100 : 0,
        bestAA: Math.max(0, ...arr.map((m) => m.benchmarks?.aaIndex ?? 0)),
      };
    }).sort((a, b) => b.n - a.n);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inPeriod, composite]);

  const valOf = (r: (typeof countryRows)[number]) => (cm === "count" ? r.n : cm === "best" ? r.best : cm === "avg" ? r.avg : cm === "openShare" ? r.openShare : r.price);
  const maxVal = Math.max(1, ...countryRows.map(valOf));

  // помесячный график
  const months = useMemo(() => {
    const n = period === "all" ? 12 : Math.max(6, Number(period));
    const out: { label: string; end: Date; start: Date }[] = [];
    for (let i = n - 1; i >= 0; i--) {
      const ref = monthsAgo(today, i);
      const start = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), 1));
      const end = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth() + 1, 0));
      out.push({ label: start.toLocaleDateString("ru-RU", { month: "short", year: "2-digit", timeZone: "UTC" }), start, end: i === 0 ? today : end });
    }
    return out;
  }, [period, today]);

  const monthly = months.map((mo) => {
    const arr = db.models.filter((m) => { const d = parseDate(m.releaseDate); return d >= mo.start && d <= addDays(mo.end, 0); });
    return { ...mo, open: arr.filter((m) => m.type === "open").length, closed: arr.filter((m) => m.type === "closed").length };
  });
  const maxMonthly = Math.max(1, ...monthly.map((m) => m.open + m.closed));

  const series = months.map((mo) => {
    const upto = db.models.filter((m) => parseDate(m.releaseDate) <= mo.end);
    const o = scores(upto.filter((m) => m.type === "open"));
    const c = scores(upto.filter((m) => m.type === "closed"));
    return { label: mo.label, open: o.length ? Math.max(...o) : null, closed: c.length ? Math.max(...c) : null };
  });

  // компании
  const companyRows = useMemo(() => {
    const names = [...new Set(inPeriod.map((m) => m.company))];
    return names.map((n) => {
      const arr = inPeriod.filter((m) => m.company === n);
      const b = best(arr);
      return { n, count: arr.length, best: b ? score(b)! : 0, bm: b, type: arr.some((m) => m.type === "open") ? (arr.every((m) => m.type === "open") ? "open" : "mixed") : "closed", country: arr[0].country };
    }).sort((a, b) => b.best - a.best);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inPeriod, composite]);

  // scatter
  const pts = inPeriod.map((m) => ({ m, x: blendedPrice(m), y: score(m) })).filter((p): p is { m: AIModel; x: number; y: number } => p.x != null && p.y != null && p.x > 0);
  const [hover, setHover] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented value={period} onChange={setPeriod} options={[{ value: "3", label: "3 мес" }, { value: "6", label: "6 мес" }, { value: "12", label: "12 мес" }, { value: "all", label: "Всё время" }]} />
        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-300"><input type="checkbox" className="accent-indigo-500" checked={flagshipOnly} onChange={(e) => setFlagshipOnly(e.target.checked)} />только флагманы</label>
        <span className="ml-auto text-xs text-slate-400">Моделей в выборке: {inPeriod.length}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Релизов за период" value={inPeriod.length} sub={`${countryRows.length} стран · ${new Set(inPeriod.map((m) => m.company)).size} компаний`} />
        <Stat label="Open-source" value={open.length} accent="#34d399" sub={`${inPeriod.length ? Math.round((open.length / inPeriod.length) * 100) : 0}% от всех`} />
        <Stat label="Closed" value={closed.length} accent="#a78bfa" sub={`${inPeriod.length ? Math.round((closed.length / inPeriod.length) * 100) : 0}% от всех`} />
        <Stat label="Отрыв closed ↔ open" value={gap != null ? `${gap.toFixed(1)} п.` : "—"} sub={bestClosed && bestOpen ? `${bestClosed.name} vs ${bestOpen.name}` : "по композиту"} accent="#fbbf24" />
        <Stat label="Отрыв по AA Index" value={aaOpen && aaClosed ? `${(aaClosed - aaOpen).toFixed(1)} п.` : "—"} sub={aaOpen ? `${aaClosed} vs ${aaOpen} (≈${Math.round((1 - aaOpen / aaClosed) * 100)}% ниже)` : ""} accent="#f472b6" />
      </div>

      <Card title="🌍 Сравнение стран" subtitle="Сколько моделей, какого уровня и насколько страна отстаёт от лидера"
        right={<select value={cm} onChange={(e) => setCm(e.target.value as CMetric)} className="rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-xs">{(Object.keys(METRIC_LABEL) as CMetric[]).map((k) => <option key={k} value={k}>{METRIC_LABEL[k]}</option>)}</select>}>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-3">
            {countryRows.map((r) => (
              <div key={r.c}>
                <div className="mb-1 flex items-center justify-between text-sm"><span>{countryFlag(r.c)} <b>{countryName(r.c)}</b></span><span className="num font-semibold">{valOf(r).toFixed(cm === "count" ? 0 : 1)}</span></div>
                <div className="h-3 overflow-hidden rounded-full bg-white/6"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500" style={{ width: `${(valOf(r) / maxVal) * 100}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="text-left text-[10px] uppercase tracking-wider text-slate-400"><th className="py-1">Страна</th><th>Open/Closed</th><th>Лучшая модель</th><th className="text-right">Лучший</th><th className="text-right">Отрыв от лидера</th></tr></thead>
              <tbody>
                {countryRows.map((r, i) => (
                  <tr key={r.c} className="border-t border-white/6">
                    <td className="py-2">{countryFlag(r.c)} {countryName(r.c)}</td>
                    <td><div className="flex h-2 w-20 overflow-hidden rounded-full bg-white/6"><div style={{ width: `${(r.nOpen / r.n) * 100}%`, background: TYPE_COLOR.open }} /><div style={{ width: `${(r.nClosed / r.n) * 100}%`, background: TYPE_COLOR.closed }} /></div><span className="text-[10px] text-slate-400">{r.nOpen} / {r.nClosed}</span></td>
                    <td className="text-slate-300">{r.bestModel?.name ?? "—"}</td>
                    <td className="num text-right font-semibold">{r.best ? r.best.toFixed(1) : "—"}</td>
                    <td className="num text-right">{i === 0 && r.gap === 0 ? <span className="text-amber-300">лидер</span> : r.best ? <span className="text-red-300">−{r.gap.toFixed(1)}</span> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-[11px] text-slate-500">Отрыв считается по композитному индексу (0–100), нормированному к лучшей модели в базе.</p>
          </div>
        </div>
      </Card>

      <Card title="🧩 Домены в периоде" subtitle="Какие модальности представлены в выборке; мультимодальные — отдельно, «текст» — без мультимодальности. Elo разных доменов не сравниваются">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {DOMAIN_ORDER.map((d) => {
            const arr = inPeriod.filter((m) => (d === "text" ? domainOf(m) === "text" && !isMultimodal(m) : modelMatchesDomain(m, d)));
            const meta = DOMAIN_META[d];
            const open = arr.filter((m) => m.type === "open").length;
            return (
              <div key={d} className="rounded-xl border border-white/8 bg-slate-950/50 p-2.5">
                <div className="flex items-center gap-1.5 text-xs"><span>{meta.icon}</span><span className="text-slate-300">{meta.label}</span></div>
                <div className="mt-1 flex items-baseline justify-between"><b className="num text-lg">{arr.length}</b><span className="text-[10px] text-slate-500">{open} open</span></div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="⚔️ Open vs Closed — отрыв во времени" subtitle="Лучший композит среди выпущенных к концу месяца">
          <LineChart series={series} />
          <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
            {[{ t: "Open-source", arr: open, c: TYPE_COLOR.open }, { t: "Closed", arr: closed, c: TYPE_COLOR.closed }].map((x) => {
              const sc = scores(x.arr);
              const pr = x.arr.map(blendedPrice).filter((v): v is number => v != null);
              return (
                <div key={x.t} className="rounded-lg bg-white/4 p-2.5">
                  <div className="font-semibold" style={{ color: x.c }}>{x.t}</div>
                  <div className="mt-1 space-y-0.5 text-slate-300">
                    <div>Моделей: <b>{x.arr.length}</b></div>
                    <div>Лучший: <b>{best(x.arr)?.name ?? "—"}</b></div>
                    <div>Медиана композита: <b className="num">{sc.length ? median(sc).toFixed(1) : "—"}</b></div>
                    <div>Медианная цена (blend): <b className="num">{pr.length ? `$${median(pr).toFixed(2)}` : "—"}</b></div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="📅 Релизы по месяцам" subtitle="Количество новых моделей в базе">
          <div className="flex h-56 items-end gap-2">
            {monthly.map((m) => (
              <div key={m.label} className="flex flex-1 flex-col items-center justify-end gap-1">
                <div className="num text-[11px] text-slate-300">{m.open + m.closed || ""}</div>
                <div className="flex w-full max-w-10 flex-col justify-end overflow-hidden rounded-t-md" style={{ height: `${((m.open + m.closed) / maxMonthly) * 170}px` }}>
                  <div style={{ flex: m.open, background: TYPE_COLOR.open }} />
                  <div style={{ flex: m.closed, background: TYPE_COLOR.closed }} />
                </div>
                <div className="text-[10px] text-slate-400">{m.label}</div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-4 text-[11px] text-slate-400"><span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-emerald-500" />open</span><span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-violet-500" />closed</span></div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="💸 Цена vs интеллект" subtitle="Ось X — смешанная цена $/1M (лог.), ось Y — композит. Левее и выше — лучше.">
          <Scatter pts={pts} hover={hover} setHover={setHover} />
        </Card>
        <Card title="🏢 Рейтинг компаний" subtitle="По лучшей модели за период">
          <div className="space-y-2">
            {companyRows.slice(0, 12).map((r, i) => (
              <div key={r.n} className="flex items-center gap-3 text-xs">
                <span className="num w-5 text-slate-500">{i + 1}</span>
                <span className="w-36 truncate font-medium text-slate-100">{countryFlag(r.country)} {r.n}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/6"><div className="h-full rounded-full" style={{ width: `${r.best}%`, background: r.type === "open" ? TYPE_COLOR.open : r.type === "closed" ? TYPE_COLOR.closed : "linear-gradient(90deg,#8b5cf6,#10b981)" }} /></div>
                <span className="num w-10 text-right font-semibold">{r.best ? r.best.toFixed(1) : "—"}</span>
                <span className="w-14 text-right text-slate-400">{r.count} мод.</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function LineChart({ series }: { series: { label: string; open: number | null; closed: number | null }[] }) {
  const W = 520, H = 210, P = { l: 30, r: 10, t: 10, b: 24 };
  const vals = series.flatMap((s) => [s.open, s.closed]).filter((v): v is number => v != null);
  if (!vals.length) return <div className="p-8 text-center text-sm text-slate-400">Нет данных за период</div>;
  const lo = Math.max(0, Math.floor((Math.min(...vals, 100) - 5) / 10) * 10);
  const hi = Math.max(100, lo + 10);
  const x = (i: number) => P.l + (i / Math.max(1, series.length - 1)) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - (v - lo) / (hi - lo)) * (H - P.t - P.b);
  const path = (k: "open" | "closed") => series.map((s, i) => (s[k] == null ? null : `${i === 0 || series[i - 1][k] == null ? "M" : "L"}${x(i).toFixed(1)},${y(s[k]!).toFixed(1)}`)).filter(Boolean).join(" ");
  const ticks = [lo, lo + (hi - lo) / 2, hi];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {ticks.map((t) => <g key={t}><line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="#ffffff14" /><text x={4} y={y(t) + 3} fontSize="10" fill="#94a3b8">{t}</text></g>)}
      {series.map((s, i) => <text key={i} x={x(i)} y={H - 6} fontSize="10" fill="#94a3b8" textAnchor="middle">{s.label}</text>)}
      <path d={path("closed")} stroke={TYPE_COLOR.closed} strokeWidth="2.5" fill="none" />
      <path d={path("open")} stroke={TYPE_COLOR.open} strokeWidth="2.5" fill="none" />
      {series.map((s, i) => (
        <g key={i}>
          {s.closed != null && <circle cx={x(i)} cy={y(s.closed)} r="3" fill={TYPE_COLOR.closed} />}
          {s.open != null && <circle cx={x(i)} cy={y(s.open)} r="3" fill={TYPE_COLOR.open} />}
        </g>
      ))}
    </svg>
  );
}

function Scatter({ pts, hover, setHover }: { pts: { m: AIModel; x: number; y: number }[]; hover: string | null; setHover: (s: string | null) => void }) {
  const W = 520, H = 280, P = { l: 34, r: 14, t: 10, b: 30 };
  if (!pts.length) return <div className="p-8 text-center text-sm text-slate-400">Недостаточно данных</div>;
  const xs = pts.map((p) => Math.log10(p.x));
  const xmin = Math.floor(Math.min(...xs) * 2) / 2 - 0.2, xmax = Math.ceil(Math.max(...xs) * 2) / 2 + 0.1;
  const ys = pts.map((p) => p.y);
  const ymin = Math.max(0, Math.floor((Math.min(...ys) - 5) / 10) * 10), ymax = 100;
  const X = (v: number) => P.l + ((Math.log10(v) - xmin) / (xmax - xmin)) * (W - P.l - P.r);
  const Y = (v: number) => P.t + (1 - (v - ymin) / (ymax - ymin)) * (H - P.t - P.b);
  const xt = [0.1, 0.5, 1, 2, 5, 10, 20, 30].filter((t) => Math.log10(t) >= xmin && Math.log10(t) <= xmax);
  const h = pts.find((p) => p.m.id === hover);
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {xt.map((t) => <g key={t}><line x1={X(t)} x2={X(t)} y1={P.t} y2={H - P.b} stroke="#ffffff10" /><text x={X(t)} y={H - 12} fontSize="10" fill="#94a3b8" textAnchor="middle">${t}</text></g>)}
        {[ymin, (ymin + ymax) / 2, ymax].map((t) => <g key={t}><line x1={P.l} x2={W - P.r} y1={Y(t)} y2={Y(t)} stroke="#ffffff10" /><text x={4} y={Y(t) + 3} fontSize="10" fill="#94a3b8">{t}</text></g>)}
        {pts.map((p) => (
          <circle key={p.m.id} cx={X(p.x)} cy={Y(p.y)} r={hover === p.m.id ? 8 : 5.5} fill={TYPE_COLOR[p.m.type]} fillOpacity="0.75" stroke="#fff" strokeOpacity={hover === p.m.id ? 1 : 0.35}
            onMouseEnter={() => setHover(p.m.id)} onMouseLeave={() => setHover(null)} className="cursor-pointer" />
        ))}
        {pts.filter((p) => p.y >= ymax * 0.8 || p.m.isSota).slice(0, 8).map((p) => <text key={p.m.id} x={X(p.x) + 8} y={Y(p.y) + 3} fontSize="9" fill="#cbd5e1">{p.m.name}</text>)}
      </svg>
      {h && <div className="pointer-events-none absolute right-2 top-2 rounded-lg border border-white/10 bg-slate-950/95 px-3 py-2 text-xs shadow-xl"><div className="font-semibold">{h.m.name}</div><div className="text-slate-400">композит {h.y.toFixed(1)} · ${h.x.toFixed(2)}/1M</div></div>}
    </div>
  );
}
