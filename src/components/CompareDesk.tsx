import { useMemo, useState } from "react";
import { useStore } from "../lib/store";
import { BENCHES, benchMaxes, blendedPrice, type BenchKey } from "../lib/util";
import type { AIModel } from "../types";
import { cn } from "../utils/cn";
import { Segmented, TYPE_COLOR } from "./ui";

type Metric = BenchKey | "composite";
const METRIC_COLORS: Record<string, string> = {
  aaIndex: "#6366f1", gpqa: "#06b6d4", hle: "#f59e0b", terminalBench: "#10b981", deepswe: "#ec4899", osworld: "#a78bfa", arena: "#f97316",
};

export const DND_MIME = "application/x-ai-model";

export function CompareDesk({ onOpen }: { onOpen: (m: AIModel) => void }) {
  const { db, desk, addToDesk, removeFromDesk, clearDesk, setDesk, composite } = useStore();
  const [metric, setMetric] = useState<Metric>("composite");
  const [mode, setMode] = useState<"single" | "grouped">("single");
  const [sorted, setSorted] = useState(true);
  const [over, setOver] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const models = useMemo(() => desk.map((id) => db.models.find((m) => m.id === id)).filter(Boolean) as AIModel[], [desk, db.models]);
  const maxes = useMemo(() => benchMaxes(db.models), [db.models]);

  const valueOf = (m: AIModel, k: Metric): number | null => (k === "composite" ? composite[m.id] ?? null : (m.benchmarks?.[k] as number | undefined) ?? null);
  const norm = (m: AIModel, k: Metric): number => {
    const v = valueOf(m, k);
    if (v == null) return 0;
    if (k === "composite") return v;
    const b = BENCHES.find((x) => x.key === k)!;
    return Math.max(0, ((v - b.min) / ((maxes[k] || 100) - b.min)) * 100);
  };

  const rows = useMemo(() => {
    const r = models.map((m) => ({ m, v: valueOf(m, metric) }));
    if (sorted && mode === "single") r.sort((a, b) => (b.v ?? -1) - (a.v ?? -1));
    if (sorted && mode === "grouped") r.sort((a, b) => (composite[b.m.id] ?? -1) - (composite[a.m.id] ?? -1));
    return r;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [models, metric, sorted, mode, composite]);

  const present = rows.map((r) => r.v).filter((v): v is number => v != null);
  const top = present.length ? Math.max(...present) : 0;
  const bottom = metric === "arena" ? 1200 : 0;
  const domainTop = metric === "composite" || metric === "arena" ? Math.max(top + (metric === "arena" ? 30 : 5), 1) : Math.max(100, Math.ceil(top / 10) * 10);
  const H = 190;

  const preset = (kind: "top" | "open" | "closed" | "value") => {
    let list = db.models.filter((m) => composite[m.id] != null && blendedPrice(m) != null);
    if (kind === "open") list = list.filter((m) => m.type === "open");
    if (kind === "closed") list = list.filter((m) => m.type === "closed");
    if (kind === "value") list.sort((a, b) => (composite[b.id] ?? 0) / (blendedPrice(b)! + 0.5) - (composite[a.id] ?? 0) / (blendedPrice(a)! + 0.5));
    else list.sort((a, b) => (composite[b.id] ?? 0) - (composite[a.id] ?? 0));
    setDesk(list.slice(0, 6).map((m) => m.id));
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setOver(false);
    const id = e.dataTransfer.getData(DND_MIME) || e.dataTransfer.getData("text/plain");
    if (id && db.models.some((m) => m.id === id)) addToDesk(id);
  };

  return (
    <div className={cn("z-30 rounded-2xl border bg-slate-900/90 backdrop-blur-md shadow-xl transition-colors", pinned && "sticky top-[60px]", over ? "border-indigo-400 bg-indigo-950/40" : "border-white/10")}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={onDrop}>
      <div className="flex flex-wrap items-center gap-2 border-b border-white/6 px-4 py-2.5">
        <h3 className="text-sm font-semibold text-slate-100">🧪 Стол сравнения <span className="num ml-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-slate-300">{models.length}</span></h3>
        <span className="hidden text-xs text-slate-400 md:inline">Перетащите строки таблицы сюда или нажмите «＋»</span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Segmented size="sm" value={mode} onChange={setMode} options={[{ value: "single", label: "Один показатель" }, { value: "grouped", label: "Все показатели" }]} />
          {mode === "single" && (
            <select value={metric} onChange={(e) => setMetric(e.target.value as Metric)} className="rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-xs text-slate-200">
              <option value="composite">Композитный индекс</option>
              {BENCHES.map((b) => <option key={b.key} value={b.key}>{b.label}</option>)}
            </select>
          )}
          <label className="flex cursor-pointer items-center gap-1 text-xs text-slate-300"><input type="checkbox" checked={sorted} onChange={(e) => setSorted(e.target.checked)} className="accent-indigo-500" />сортировать</label>
          <div className="flex flex-wrap gap-1">
            <button onClick={() => preset("top")} className="rounded-md bg-white/6 px-2 py-1 text-[11px] hover:bg-white/12">Топ-6</button>
            <button onClick={() => preset("open")} className="rounded-md bg-emerald-500/15 px-2 py-1 text-[11px] text-emerald-300 hover:bg-emerald-500/25">Топ open</button>
            <button onClick={() => preset("closed")} className="rounded-md bg-violet-500/15 px-2 py-1 text-[11px] text-violet-300 hover:bg-violet-500/25">Топ closed</button>
            <button onClick={() => preset("value")} title="Топ-6 по композиту / blended-цена; только модели с токенной ценой" className="rounded-md bg-cyan-500/15 px-2 py-1 text-[11px] text-cyan-300 hover:bg-cyan-500/25">Цена/качество</button>
          </div>
          <button onClick={() => setPinned(!pinned)} className={cn("rounded-md px-2 py-1 text-[11px]", pinned ? "bg-indigo-500 text-white" : "bg-white/6 hover:bg-white/12")} title="Закрепить стол при прокрутке">📌</button>
          <button onClick={clearDesk} className="rounded-md bg-white/6 px-2 py-1 text-[11px] hover:bg-red-500/30">Очистить</button>
          <button onClick={() => setCollapsed(!collapsed)} className="rounded-md bg-white/6 px-2 py-1 text-[11px] hover:bg-white/12">{collapsed ? "Развернуть" : "Свернуть"}</button>
        </div>
      </div>

      {!collapsed && (
        <div className="px-4 pb-4 pt-3">
          {models.length === 0 ? (
            <div className={cn("flex h-[230px] items-center justify-center rounded-xl border-2 border-dashed text-sm", over ? "border-indigo-400 text-indigo-200" : "border-white/10 text-slate-400")}>
              Перетащите сюда модели из таблицы — появятся столбики сравнения интеллекта
            </div>
          ) : (
            <div className="overflow-x-auto pb-1">
              <div className="flex min-w-full items-end gap-3" style={{ height: H + 78 }}>
                {rows.map(({ m, v }, idx) => {
                  const leader = mode === "single" && idx === 0 && v != null;
                  const color = TYPE_COLOR[m.type];
                  return (
                    <div key={m.id} className="group relative flex w-[92px] shrink-0 flex-col items-center justify-end" style={{ height: H + 78 }}>
                      <button onClick={() => removeFromDesk(m.id)} className="absolute right-0 top-0 hidden rounded-full bg-red-500/80 px-1.5 text-[10px] text-white group-hover:block" title="Убрать">✕</button>
                      {mode === "single" ? (
                        <>
                          <div className="num mb-1 text-xs font-bold text-white">{v ?? "—"}</div>
                          {!leader && v != null && top > 0 && <div className="num -mt-0.5 mb-0.5 text-[10px] text-red-300/80">{metric === "arena" ? "" : "−"}{(top - v).toFixed(1)}</div>}
                          <div className="flex w-12 items-end overflow-hidden rounded-t-lg bg-white/5" style={{ height: H }}>
                            <div className="w-full rounded-t-lg transition-all duration-500" style={{ height: `${v == null ? 0 : Math.max(2, ((v - bottom) / (domainTop - bottom)) * 100)}%`, background: `linear-gradient(180deg, ${color}, ${color}55)`, boxShadow: leader ? `0 0 18px ${color}88` : undefined }} />
                          </div>
                        </>
                      ) : (
                        <div className="flex w-full items-end justify-center gap-[3px] overflow-hidden rounded-t-lg bg-white/5 px-1" style={{ height: H }}>
                          {BENCHES.map((b) => {
                            const val = m.benchmarks?.[b.key];
                            return <div key={b.key} title={`${b.short}: ${val ?? "—"}`} className="w-2.5 rounded-t transition-all duration-500" style={{ height: `${val == null ? 0 : Math.max(2, norm(m, b.key))}%`, background: METRIC_COLORS[b.key] }} />;
                          })}
                        </div>
                      )}
                      <button onClick={() => onOpen(m)} className="mt-2 w-full text-center">
                        <div className="line-clamp-2 text-[11px] font-semibold leading-tight text-slate-100 hover:underline">{m.name}</div>
                        <div className="mt-0.5 flex items-center justify-center gap-1 text-[10px] text-slate-400"><span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />{m.company.split(" ")[0]}</div>
                      </button>
                    </div>
                  );
                })}
              </div>
              {mode === "grouped" && (
                <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-300">
                  {BENCHES.map((b) => <span key={b.key} className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm" style={{ background: METRIC_COLORS[b.key] }} />{b.short}</span>)}
                  <span className="text-slate-500">· высота = доля от лучшего значения в базе</span>
                </div>
              )}
              {mode === "single" && (
                <div className="mt-2 flex gap-4 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-emerald-500" />open</span>
                  <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-violet-500" />closed</span>
                  {models.some((m) => valueOf(m, metric) == null) && <span className="text-amber-300/80">Для части моделей нет данных по выбранному показателю</span>}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
