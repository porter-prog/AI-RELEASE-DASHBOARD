import { useMemo, useState } from "react";
import { useStore } from "../lib/store";
import { BENCHES, benchMaxes, blendedPrice, countryFlag, countryName, domainOf, fmtCtx, fmtDate, fmtParams, fmtPrice, fmtUnitPrice, isMultimodal, monthsAgo, parseDate, type BenchKey } from "../lib/util";
import type { AIModel, ModelDomain } from "../types";
import { cn } from "../utils/cn";
import { CompareDesk, DND_MIME } from "./CompareDesk";
import { ModelDetail } from "./ModelDetail";
import { DomainBadge, Meter, Pill, Segmented, TypeBadge, sentimentColor } from "./ui";

type SortKey = "name" | "company" | "releaseDate" | "params" | "context" | "priceIn" | "priceOut" | "unit" | "blend" | "composite" | "sentiment" | BenchKey;
type Period = "3" | "6" | "12" | "all";
type DomainFilter = "all" | "multimodal" | ModelDomain;

interface Col { key: SortKey; label: string; title?: string; align?: "right"; defaultOn: boolean; }
const COLS: Col[] = [
  { key: "releaseDate", label: "Дата", defaultOn: true },
  { key: "params", label: "Параметры", title: "Всего (активные для MoE)", align: "right", defaultOn: true },
  { key: "context", label: "Контекст", align: "right", defaultOn: true },
  { key: "priceIn", label: "$ in", title: "$ за 1M входных токенов", align: "right", defaultOn: true },
  { key: "priceOut", label: "$ out", title: "$ за 1M выходных токенов", align: "right", defaultOn: true },
  { key: "unit", label: "Цена/ед.", title: "Для image/video/audio: цена за изображение, секунду или 1M символов", align: "right", defaultOn: false },
  { key: "aaIndex", label: "AA Index", title: "Artificial Analysis Intelligence Index", align: "right", defaultOn: true },
  { key: "gpqa", label: "GPQA", align: "right", defaultOn: true },
  { key: "hle", label: "HLE", align: "right", defaultOn: true },
  { key: "terminalBench", label: "Term-B", title: "Terminal-Bench 4.x", align: "right", defaultOn: true },
  { key: "deepswe", label: "DeepSWE", align: "right", defaultOn: true },
  { key: "osworld", label: "OSWorld", align: "right", defaultOn: true },
  { key: "arena", label: "Arena", align: "right", defaultOn: false },
  { key: "blend", label: "$ blend", title: "Смешанная цена 3:1 (in:out)", align: "right", defaultOn: false },
  { key: "composite", label: "Композит", title: "Среднее нормированных бенчмарков (0–100)", align: "right", defaultOn: true },
  { key: "sentiment", label: "Отзывы", title: "Настроение сообщества 0–100", align: "right", defaultOn: true },
];

export function ModelsTab() {
  const { db, today, composite, desk, addToDesk } = useStore();
  const [q, setQ] = useState("");
  const [type, setType] = useState<"all" | "open" | "closed">("all");
  const [domain, setDomain] = useState<DomainFilter>("all");
  const [country, setCountry] = useState("all");
  const [company, setCompany] = useState("all");
  const [period, setPeriod] = useState<Period>("6");
  const [onlyBench, setOnlyBench] = useState(false);
  const [onlyFree, setOnlyFree] = useState(false);
  const [onlySota, setOnlySota] = useState(false);
  const [view, setView] = useState<"table" | "cards">("table");
  const [dense, setDense] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "composite", dir: -1 });
  const [hidden, setHidden] = useState<Set<SortKey>>(() => new Set(COLS.filter((c) => !c.defaultOn).map((c) => c.key)));
  const [colMenu, setColMenu] = useState(false);
  const [detail, setDetail] = useState<AIModel | null>(null);

  const maxes = useMemo(() => benchMaxes(db.models), [db.models]);
  const countries = useMemo(() => [...new Set(db.models.map((m) => m.country))], [db.models]);
  const companies = useMemo(() => [...new Set(db.models.map((m) => m.company))].sort(), [db.models]);

  const getVal = (m: AIModel, k: SortKey): number | string | null => {
    switch (k) {
      case "name": return m.name.toLowerCase();
      case "company": return m.company.toLowerCase();
      case "releaseDate": return m.releaseDate;
      case "params": return m.params ?? null;
      case "context": return m.context ?? null;
      case "priceIn": return m.priceIn ?? null;
      case "priceOut": return m.priceOut ?? null;
      case "unit": return m.unitPrice ?? null;
      case "blend": return blendedPrice(m);
      case "composite": return composite[m.id] ?? null;
      case "sentiment": return m.sentiment?.score ?? null;
      default: return (m.benchmarks?.[k as BenchKey] as number | undefined) ?? null;
    }
  };

  const filtered = useMemo(() => {
    const from = period === "all" ? null : monthsAgo(today, Number(period));
    const list = db.models.filter((m) => {
      const haystack = `${m.name} ${m.company} ${m.license ?? ""} ${m.notes ?? ""} ${m.modalities?.join(" ") ?? ""}`.toLowerCase();
      if (q && !haystack.includes(q.toLowerCase())) return false;
      if (type !== "all" && m.type !== type) return false;
      if (domain !== "all") {
        if (domain === "multimodal") {
          if (!isMultimodal(m)) return false;
        } else if (domain === "text") {
          if (domainOf(m) !== "text" || isMultimodal(m)) return false;
        } else if (domainOf(m) !== domain) return false;
      }
      if (country !== "all" && m.country !== country) return false;
      if (company !== "all" && m.company !== company) return false;
      if (from && parseDate(m.releaseDate) < from) return false;
      if (onlyBench && composite[m.id] == null) return false;
      if (onlyFree && !(m.freeTier || m.type === "open")) return false;
      if (onlySota && !m.isSota) return false;
      return true;
    });
    list.sort((a, b) => {
      const va = getVal(a, sort.key), vb = getVal(b, sort.key);
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      return (va < vb ? -1 : va > vb ? 1 : 0) * sort.dir;
    });
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db.models, q, type, domain, country, company, period, onlyBench, onlyFree, onlySota, sort, composite, today]);

  const toggleSort = (k: SortKey) => setSort((s) => (s.key === k ? { key: k, dir: (s.dir * -1) as 1 | -1 } : { key: k, dir: k === "name" || k === "company" || k.startsWith("price") || k === "unit" || k === "blend" ? 1 : -1 }));
  const colBest = useMemo(() => {
    const best: Record<string, number> = {};
    for (const b of BENCHES) best[b.key] = Math.max(0, ...filtered.map((m) => (m.benchmarks?.[b.key] as number) ?? 0));
    best.composite = Math.max(0, ...filtered.map((m) => composite[m.id] ?? 0));
    return best;
  }, [filtered, composite]);

  const dragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData(DND_MIME, id);
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "copy";
  };

  const cell = (m: AIModel, c: Col) => {
    const isBench = BENCHES.some((b) => b.key === c.key);
    switch (c.key) {
      case "releaseDate": return <span className="whitespace-nowrap text-slate-300">{fmtDate(m.releaseDate, { day: "numeric", month: "short" })}{m.dateApprox && <span title="Дата приблизительная" className="text-amber-400"> ~</span>}<span className="ml-1 text-[10px] text-slate-500">{m.releaseDate.slice(0, 4)}</span></span>;
      case "params": return m.params ? <span title={m.activeParams ? `Активных: ${fmtParams(m.activeParams)}` : undefined}>{fmtParams(m.params)}{m.activeParams ? <span className="text-[10px] text-slate-500"> /{fmtParams(m.activeParams)}</span> : null}</span> : <span className="text-slate-600">—</span>;
      case "context": return m.context ? fmtCtx(m.context) : <span className="text-slate-600">—</span>;
      case "priceIn": return m.priceIn != null ? fmtPrice(m.priceIn) : <span className="text-slate-600">—</span>;
      case "priceOut": return m.priceOut != null ? fmtPrice(m.priceOut) : <span className="text-slate-600">—</span>;
      case "unit": return m.unitPrice != null ? <span title={m.unitLabel}>{fmtUnitPrice(m)}</span> : <span className="text-slate-600">—</span>;
      case "blend": { const p = blendedPrice(m); return p != null ? fmtPrice(p) : <span className="text-slate-600">—</span>; }
      case "composite": {
        const v = composite[m.id];
        if (v == null) return <span className="text-slate-600">—</span>;
        return <div className="ml-auto w-16"><div className={cn("num text-right font-bold", v === colBest.composite ? "text-amber-300" : "text-slate-100")}>{v.toFixed(1)}</div><Meter value={v} color={m.type === "open" ? "#10b981" : "#8b5cf6"} className="mt-0.5 h-1" /></div>;
      }
      case "sentiment": {
        const s = m.sentiment?.score;
        return s != null ? <span className="font-semibold" style={{ color: sentimentColor(s) }}>{s}</span> : <span className="text-slate-600">—</span>;
      }
      default:
        if (isBench) {
          const v = m.benchmarks?.[c.key as BenchKey];
          if (typeof v !== "number") return <span className="text-slate-600">—</span>;
          const pct = (v / (maxes[c.key] || 1)) * 100;
          const best = v === colBest[c.key];
          return (
            <div className="relative ml-auto w-14 rounded px-1 py-0.5 text-right" style={{ background: `linear-gradient(90deg, ${m.type === "open" ? "rgba(16,185,129,.22)" : "rgba(139,92,246,.22)"} ${pct}%, transparent ${pct}%)` }}>
              <span className={cn("num", best ? "font-bold text-amber-300" : "text-slate-200")}>{v}</span>
            </div>
          );
        }
        return null;
    }
  };

  const visibleCols = COLS.filter((c) => !hidden.has(c.key));
  const SortIcon = ({ k }: { k: SortKey }) => <span className={cn("ml-0.5 text-[9px]", sort.key === k ? "text-indigo-300" : "text-slate-600")}>{sort.key === k ? (sort.dir === 1 ? "▲" : "▼") : "↕"}</span>;
  const rowPad = dense ? "py-1" : "py-2.5";

  return (
    <div className="space-y-4">
      <CompareDesk onOpen={setDetail} />

      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск модели или компании…" className="w-56 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-1.5 text-sm placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none" />
        <Segmented value={type} onChange={setType} options={[{ value: "all", label: "Все" }, { value: "open", label: "Open-source" }, { value: "closed", label: "Closed" }]} />
        <Segmented size="sm" className="max-w-full flex-wrap" value={domain} onChange={setDomain} options={[
          { value: "all", label: "Все домены" },
          { value: "multimodal", label: "Мультимод." },
          { value: "text", label: "Текст" },
          { value: "image", label: "Изображ." },
          { value: "video", label: "Видео" },
          { value: "speech", label: "Речь" },
          { value: "music", label: "Музыка" },
        ]} />
        <Segmented value={period} onChange={setPeriod} options={[{ value: "3", label: "3 мес" }, { value: "6", label: "6 мес" }, { value: "12", label: "12 мес" }, { value: "all", label: "Всё время" }]} />
        <select value={country} onChange={(e) => setCountry(e.target.value)} className="rounded-lg border border-white/10 bg-slate-950/70 px-2 py-1.5 text-xs">
          <option value="all">Все страны</option>{countries.map((c) => <option key={c} value={c}>{countryFlag(c)} {countryName(c)}</option>)}
        </select>
        <select value={company} onChange={(e) => setCompany(e.target.value)} className="rounded-lg border border-white/10 bg-slate-950/70 px-2 py-1.5 text-xs">
          <option value="all">Все компании</option>{companies.map((c) => <option key={c}>{c}</option>)}
        </select>
        <label className="flex cursor-pointer items-center gap-1 text-xs text-slate-300"><input type="checkbox" className="accent-indigo-500" checked={onlyBench} onChange={(e) => setOnlyBench(e.target.checked)} />с бенчмарками</label>
        <label className="flex cursor-pointer items-center gap-1 text-xs text-slate-300"><input type="checkbox" className="accent-indigo-500" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} />бесплатные / open</label>
        <label className="flex cursor-pointer items-center gap-1 text-xs text-slate-300"><input type="checkbox" className="accent-indigo-500" checked={onlySota} onChange={(e) => setOnlySota(e.target.checked)} />только SOTA</label>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-slate-400">{filtered.length} из {db.models.length}</span>
          {(q || type !== "all" || domain !== "all" || country !== "all" || company !== "all" || onlyBench || onlyFree || onlySota) && (
            <button onClick={() => { setQ(""); setType("all"); setDomain("all"); setCountry("all"); setCompany("all"); setOnlyBench(false); setOnlyFree(false); setOnlySota(false); }} className="rounded-md px-2 py-1 text-[11px] text-slate-400 hover:bg-white/8">Сбросить</button>
          )}
          <Segmented size="sm" value={view} onChange={setView} options={[{ value: "table", label: "Таблица" }, { value: "cards", label: "Карточки" }]} />
          {view === "table" && (
            <>
              <button onClick={() => setDense(!dense)} className={cn("rounded-md px-2 py-1 text-[11px]", dense ? "bg-indigo-500 text-white" : "bg-white/6 hover:bg-white/12")}>Компактно</button>
              <div className="relative">
                <button onClick={() => setColMenu(!colMenu)} className="rounded-md bg-white/6 px-2 py-1 text-[11px] hover:bg-white/12">Колонки ▾</button>
                {colMenu && (
                  <div className="absolute right-0 z-40 mt-1 w-44 rounded-lg border border-white/10 bg-slate-900 p-2 shadow-xl">
                    {COLS.map((c) => (
                      <label key={c.key} className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs hover:bg-white/5">
                        <input type="checkbox" className="accent-indigo-500" checked={!hidden.has(c.key)} onChange={() => setHidden((h) => { const n = new Set(h); n.has(c.key) ? n.delete(c.key) : n.add(c.key); return n; })} />{c.label}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {view === "table" ? (
        <div className="overflow-x-auto rounded-2xl border border-white/8 bg-slate-900/50">
          <table className="w-full min-w-[1000px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/8 bg-slate-950/60 text-[11px] uppercase tracking-wide text-slate-400">
                <th className="w-8" />
                <th className="cursor-pointer px-3 py-2.5 text-left" onClick={() => toggleSort("name")}>Модель<SortIcon k="name" /></th>
                <th className="px-2 py-2.5 text-left">Тип</th>
                {visibleCols.map((c) => (
                  <th key={c.key} title={c.title} onClick={() => toggleSort(c.key)} className={cn("cursor-pointer select-none whitespace-nowrap px-2.5 py-2.5 hover:text-slate-100", c.align === "right" ? "text-right" : "text-left")}>{c.label}<SortIcon k={c.key} /></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id} draggable onDragStart={(e) => dragStart(e, m.id)} className="group cursor-grab border-b border-white/5 hover:bg-white/4 active:cursor-grabbing">
                  <td className="pl-2">
                    <button onClick={() => addToDesk(m.id)} disabled={desk.includes(m.id)} title="Добавить на стол сравнения" className="flex h-6 w-6 items-center justify-center rounded-md bg-white/6 text-xs hover:bg-indigo-500 disabled:opacity-30">＋</button>
                  </td>
                  <td className={cn("px-3", rowPad)}>
                    <button onClick={() => setDetail(m)} className="text-left">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-100 hover:text-indigo-300">{m.name}{m.isSota && <span title="SOTA" className="text-amber-400">★</span>}{m.freeTier && <span title="Есть бесплатный доступ" className="text-[10px] text-cyan-300">FREE</span>}</div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500"><span>{countryFlag(m.country)} {m.company}</span>{domainOf(m) !== "text" && <><span aria-hidden>·</span><DomainBadge domain={domainOf(m)} compact /></>}{isMultimodal(m) && <><span aria-hidden>·</span><DomainBadge domain="multimodal" compact /></>}</div>
                    </button>
                  </td>
                  <td className="px-2"><TypeBadge type={m.type} /></td>
                  {visibleCols.map((c) => <td key={c.key} className={cn("num px-2.5 text-xs", rowPad, c.align === "right" && "text-right")}>{cell(m, c)}</td>)}
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={visibleCols.length + 3} className="p-10 text-center text-slate-400">Нет моделей по фильтрам</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((m) => (
            <div key={m.id} draggable onDragStart={(e) => dragStart(e, m.id)} className="cursor-grab rounded-2xl border border-white/8 bg-slate-900/60 p-4 hover:border-indigo-400/40">
              <div className="flex items-start justify-between gap-2">
                <button onClick={() => setDetail(m)} className="text-left"><div className="font-semibold text-slate-100 hover:text-indigo-300">{m.name} {m.isSota && <span className="text-amber-400">★</span>}</div>
                  <div className="text-xs text-slate-400">{countryFlag(m.country)} {m.company} · {fmtDate(m.releaseDate, { day: "numeric", month: "short" })}</div>
                  {(domainOf(m) !== "text" || isMultimodal(m)) && <div className="mt-1"><DomainBadge domain={domainOf(m) !== "text" ? domainOf(m) : "multimodal"} compact /></div>}</button>
                <TypeBadge type={m.type} />
              </div>
              <div className="mt-3 flex items-end gap-3">
                <div className="num text-3xl font-bold" style={{ color: m.type === "open" ? "#34d399" : "#a78bfa" }}>{composite[m.id]?.toFixed(1) ?? "—"}</div>
                <div className="pb-1 text-[11px] text-slate-400">композит</div>
                <div className="ml-auto text-right text-xs text-slate-300"><div>{fmtParams(m.params)} · {fmtCtx(m.context)}</div><div className="text-slate-400">{fmtPrice(m.priceIn)} / {fmtPrice(m.priceOut)}</div></div>
              </div>
              <div className="mt-3 space-y-1">
                {BENCHES.filter((b) => typeof m.benchmarks?.[b.key] === "number").slice(0, 4).map((b) => (
                  <div key={b.key} className="flex items-center gap-2 text-[11px]"><span className="w-16 text-slate-400">{b.short}</span><Meter className="flex-1" value={(m.benchmarks![b.key] as number) - b.min} max={(maxes[b.key] || 100) - b.min} color={m.type === "open" ? "#10b981" : "#8b5cf6"} /><span className="num w-9 text-right text-slate-200">{m.benchmarks![b.key]}</span></div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between">
                {m.sentiment ? <Pill tone={m.sentiment.score >= 75 ? "emerald" : m.sentiment.score >= 55 ? "amber" : "red"}>отзывы {m.sentiment.score}</Pill> : <span />}
                <button onClick={() => addToDesk(m.id)} disabled={desk.includes(m.id)} className="rounded-md bg-indigo-500/80 px-2 py-1 text-[11px] font-medium hover:bg-indigo-400 disabled:opacity-30">＋ сравнить</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="text-[11px] text-slate-500">Композит = среднее доступных метрик, нормированных к лучшему значению в базе (0–100); при менее чем 4 метриках применяется небольшой штраф за неполноту. Значения из разных источников и harness-ов не всегда сопоставимы — смотрите карточку модели. ★ — SOTA.</p>
      <ModelDetail model={detail} onClose={() => setDetail(null)} />
    </div>
  );
}
