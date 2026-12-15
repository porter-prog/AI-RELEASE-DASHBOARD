import { useMemo, useState } from "react";
import { useStore } from "../lib/store";
import { fmtDate, fmtShort } from "../lib/util";
import type { AIModel, NewsItem } from "../types";
import { Card, Empty, ExtLink, Pill, Segmented, Stat } from "./ui";

const MONTHS: Record<string, string> = {
  "01": "январь", "02": "февраль", "03": "март", "04": "апрель", "05": "май", "06": "июнь",
  "07": "июль", "08": "август", "09": "сентябрь", "10": "октябрь", "11": "ноябрь", "12": "декабрь",
};
const monthLabel = (key: string) => {
  const [y, m] = key.split("-");
  return `${MONTHS[m] ?? m} ${y}`;
};

export function ChronicleTab() {
  const { db } = useStore();
  const [view, setView] = useState<"all" | "news" | "models" | "quotes">("all");

  const news = useMemo(() => [...(db.hub.news ?? [])].sort((a, b) => b.date.localeCompare(a.date)), [db.hub.news]);
  const models = useMemo(() => [...(db.models ?? [])].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate)), [db.models]);
  const quotes = useMemo(() => [...(db.hub.quotes ?? [])].sort((a, b) => b.date.localeCompare(a.date)), [db.hub.quotes]);

  const newsMonths = useMemo(() => {
    const map = new Map<string, NewsItem[]>();
    for (const n of news) {
      const k = n.date.slice(0, 7);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(n);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [news]);

  const modelMonths = useMemo(() => {
    const map = new Map<string, AIModel[]>();
    for (const m of models) {
      const k = (m.releaseDate ?? "").slice(0, 7);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(m);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [models]);

  const span = useMemo(() => {
    const dates = [...news.map((n) => n.date), ...models.map((m) => m.releaseDate), ...quotes.map((q) => q.date)].filter(Boolean).sort();
    return dates.length ? [dates[0], dates[dates.length - 1]] : null;
  }, [news, models, quotes]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-white">📜 Хроника</h2>
        <p className="mt-0.5 text-xs text-slate-400">Полная история базы: новости, релизы и заявления по месяцам. Записи не перезаписываются — новое добавляется поверх, поэтому хронология растёт с каждым обновлением.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Новостей" value={news.length} sub={`последняя ${news[0] ? fmtShort(news[0].date) : "—"}`} />
        <Stat label="Релизов в истории" value={models.length} sub="по датам выпуска" />
        <Stat label="Заявлений" value={quotes.length} sub="официальные и аналитические" />
        <Stat label="Диапазон" value={span ? `${fmtShort(span[0])} — ${fmtShort(span[1])}` : "—"} accent="#22d3ee" sub="самые ранние и свежие записи" />
      </div>

      <Segmented size="sm" value={view} onChange={(v) => setView(v as typeof view)} options={[{ value: "all", label: "Всё" }, { value: "news", label: "Новости" }, { value: "models", label: "Релизы" }, { value: "quotes", label: "Заявления" }]} />

      {(view === "all" || view === "news") && (
        <Card title="📰 Новости по месяцам" subtitle={`${news.length} записей; внутри месяца — свежие сверху`}>
          {newsMonths.length === 0 ? <Empty>Новостей пока нет</Empty> : (
            <div className="space-y-3">
              {newsMonths.map(([key, items]) => (
                <div key={key}>
                  <div className="mb-1 flex items-center gap-2 text-[10px] uppercase tracking-wider text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />{monthLabel(key)} <span className="text-slate-600">· {items.length}</span></div>
                  {items.map((n) => (
                    <div key={n.id} className="flex items-start gap-2 rounded-lg border border-white/6 bg-white/2 p-2">
                      <span className="num w-12 shrink-0 text-[10px] pt-0.5 text-slate-500">{fmtDate(n.date, { day: "2-digit", month: "short" })}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium leading-snug text-slate-100">{n.title}</div>
                        {n.summary && <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">{n.summary}</p>}
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[10px] text-slate-500"><span>{n.source ?? "—"}</span>{n.importance ? <Pill tone={n.importance >= 4 ? "red" : n.importance >= 3 ? "amber" : "slate"}>{n.importance}/5</Pill> : null}</div>
                      </div>
                      {n.url && <ExtLink href={n.url} className="text-[10px]">открыть →</ExtLink>}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {(view === "all" || view === "models") && (
        <Card title="🚀 Релизы моделей по месяцам" subtitle="Кто что выпустил; подробности — в таблице «Модели»">
          {modelMonths.length === 0 ? <Empty>В базе нет моделей</Empty> : (
            <div className="space-y-3">
              {modelMonths.map(([key, items]) => (
                <div key={key}>
                  <div className="mb-1 text-[10px] uppercase tracking-wider text-slate-500">{monthLabel(key)} <span className="text-slate-600">· {items.length}</span></div>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((m) => (
                      <span key={m.id} title={m.name} className="rounded-lg border border-white/8 bg-white/4 px-2 py-1 text-[11px] text-slate-200">
                        {m.name}<span className="ml-1 text-[10px] text-slate-500">{m.company}</span>{m.isSota ? <span className="ml-1 text-amber-400">★</span> : null}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {(view === "all" || view === "quotes") && (
        <Card title="📣 Заявления и цитаты" subtitle="Кто что сказал; ссылка ведёт к источнику">
          {quotes.length === 0 ? <Empty>Заявлений пока нет</Empty> : (
            <div className="space-y-2">
              {quotes.map((q) => (
                <div key={q.id} className="flex items-start gap-2 rounded-lg border border-white/6 bg-white/2 p-2">
                  <span className="num w-12 shrink-0 text-[10px] pt-0.5 text-slate-500">{fmtDate(q.date, { day: "2-digit", month: "short" })}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500"><b className="text-slate-300">{q.person}</b>{q.company && q.company !== q.person ? <span>· {q.company}</span> : null}</div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">{q.text}</p>
                  </div>
                  <ExtLink href={q.url} className="text-[10px]">источник →</ExtLink>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
