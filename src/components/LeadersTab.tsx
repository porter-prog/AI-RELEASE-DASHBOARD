import { useMemo, useState } from "react";
import { useStore } from "../lib/store";
import { addDays, fmtDate } from "../lib/util";
import type { LeaderEvent } from "../types";
import { Card, Empty, ExtLink, Pill, Segmented, Stat } from "./ui";

const KIND: Record<LeaderEvent["kind"], { label: string; tone: "indigo" | "emerald" | "amber" | "violet" | "slate"; icon: string }> = {
  interview: { label: "Интервью", tone: "indigo", icon: "🎙" },
  product: { label: "Продукт", tone: "emerald", icon: "🚀" },
  article: { label: "Статья", tone: "amber", icon: "📄" },
  statement: { label: "Заявление", tone: "violet", icon: "📣" },
  post: { label: "Пост", tone: "slate", icon: "✍" },
};
const KIND_FILTERS: { id: LeaderEvent["kind"] | "all"; label: string }[] = [
  { id: "all", label: "Всё" },
  { id: "interview", label: "Интервью" },
  { id: "product", label: "Продукты" },
  { id: "article", label: "Статьи" },
  { id: "statement", label: "Заявления" },
  { id: "post", label: "Посты" },
];
const initials = (name: string) => name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("");

export function LeadersTab() {
  const { db, today } = useStore();
  const [period, setPeriod] = useState<"7" | "30" | "all">("7");
  const [kind, setKind] = useState<LeaderEvent["kind"] | "all">("all");
  const [open, setOpen] = useState<Set<string>>(new Set());

  const leaders = db.hub.leaders ?? [];
  const cutoff = period === "all" ? null : addDays(today, -Number(period));
  const inWindow = (d: string) => !cutoff || new Date(`${d}T00:00:00Z`) >= cutoff;

  const rows = useMemo(() => {
    return leaders
      .map((l) => {
        const events = (l.events ?? [])
          .filter((e) => (kind === "all" || e.kind === kind) && inWindow(e.date))
          .sort((a, b) => b.date.localeCompare(a.date));
        return { leader: l, events };
      })
      .filter((r) => kind === "all" || r.events.length > 0);
  }, [leaders, kind, cutoff, period]);

  const recent = useMemo(() => {
    const week = addDays(today, -7);
    return leaders.flatMap((l) => (l.events ?? []).filter((e) => e.date >= weekToISO(week)));
  }, [leaders, today]);
  const interviews = recent.filter((e) => e.kind === "interview").length;
  const products = recent.filter((e) => e.kind === "product").length;
  const active = leaders.filter((l) => (l.events ?? []).some((e) => inWindow(e.date))).length;

  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-white">🧭 Главы AI-компаний</h2>
        <p className="mt-0.5 text-xs text-slate-400">Кто сейчас формирует рынок: фотография, роль и хронология публичных выступлений — интервью, анонсы, статьи. Ссылка на каждое событие открывает первоисточник.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Лидеров в базе" value={leaders.length} sub="OpenAI, Anthropic, Google, xAI…" />
        <Stat label="Активных за 7 дн." value={active} accent="#34d399" sub="с событием в окне" />
        <Stat label="Событий за 7 дн." value={recent.length} accent="#6366f1" sub={`интервью: ${interviews} · продукты: ${products}`} />
        <Stat label="Всего событий" value={leaders.reduce((n, l) => n + (l.events?.length ?? 0), 0)} accent="#a78bfa" sub="с датой и ссылкой" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Segmented size="sm" value={period} onChange={(v) => setPeriod(v as "7" | "30" | "all")} options={[{ value: "7", label: "7 дней" }, { value: "30", label: "30 дней" }, { value: "all", label: "Всё время" }]} />
        <div className="flex flex-wrap gap-1">
          {KIND_FILTERS.map((k) => (
            <button key={k.id} onClick={() => setKind(k.id)} className={`rounded-full px-2.5 py-1 text-[11px] ${kind === k.id ? "bg-indigo-500/90 text-white" : "bg-white/6 text-slate-400 hover:text-slate-200"}`}>{k.label}</button>
          ))}
        </div>
        <span className="ml-auto text-[11px] text-slate-500">{rows.length} из {leaders.length} лидеров</span>
      </div>

      {rows.length === 0 ? (
        <Empty>За выбранный период у лидеров нет событий. Уберите фильтр или включите «Всё время».</Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ leader, events }) => {
            const isOpen = open.has(leader.id);
            const last = events[0];
            return (
              <Card key={leader.id} className="flex flex-col" bodyClass="p-3.5">
                <div className="flex items-start gap-3">
                  <div className="relative h-20 w-20 shrink-0">
                    <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/30 to-cyan-500/30 text-sm font-bold text-white/90">{initials(leader.name)}</div>
                    {leader.photo && <img src={leader.photo} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(e) => { (e.target as HTMLImageElement).style.visibility = "hidden"; }} className="relative h-20 w-20 rounded-xl object-cover ring-1 ring-white/10" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-white">{leader.name}</span>
                      <span className="text-[10px] text-slate-500">{leader.country}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-indigo-300">{leader.role} · {leader.company}</div>
                    {leader.bio && <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{leader.bio}</p>}
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-500">
                  <span>{events.length} событий</span>
                  {last && <span>· последнее {fmtDate(last.date)}</span>}
                  <span className="ml-auto">{leader.photoCredit ?? ""}</span>
                </div>
                {events.length === 0 ? (
                  <p className="mt-2 text-[11px] text-slate-500">Нет событий в выбранном периоде · всего в базе: {leader.events?.length ?? 0}</p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {events.slice(0, isOpen ? events.length : 4).map((ev) => {
                      const k = KIND[ev.kind];
                      return (
                        <li key={ev.id} className="rounded-xl border border-white/8 bg-white/3 p-2.5">
                          <div className="flex items-center gap-1.5">
                            <Pill tone={k.tone}>{k.icon} {k.label}</Pill>
                            <span className="text-[10px] text-slate-500">{fmtDate(ev.date)}</span>
                            <span className="ml-auto truncate text-[10px] text-slate-600">{ev.source}</span>
                          </div>
                          <div className="mt-1 text-xs font-medium leading-snug text-slate-100">{ev.title}</div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">{ev.summary}</p>
                          <ExtLink href={ev.url} className="mt-1 text-[10px]">открыть источник →</ExtLink>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {events.length > 4 && (
                  <button onClick={() => toggle(leader.id)} className="mt-1.5 text-[11px] text-indigo-300 hover:underline">
                    {isOpen ? "Свернуть" : `Показать все ${events.length} событий`}
                  </button>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function weekToISO(d: Date) {
  return d.toISOString().slice(0, 10);
}
