"use client";
import { useState, useEffect, type ReactNode } from "react";
import {
  Globe2,
  Activity,
  ArrowRight,
  Maximize,
  Minimize,
  Layers3,
  ChartNoAxesCombined,
  MessageSquareText,
  TriangleAlert,
  Gift,
  Search,
  Newspaper,
  BookOpen,
  ChevronRight,
  ExternalLink,
  PlayCircle,
  CalendarRange,
} from "lucide-react";
import { date, Logo, Stats } from "./dashboard";
import { type Row, kinds, forecast, day } from "./data";

export function Clock() {
  const [time, set] = useState("––:––:––");
  useEffect(() => {
    const tick = () => set(new Date().toISOString().slice(11, 19));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="clock">
      {time} <span>UTC</span>
    </span>
  );
}
type Show = (r: Row) => void;
type Go = (t: number, ch?: string, c?: string) => void;
const newest = (a: Row, b: Row) => b.date.localeCompare(a.date);
const points: Record<string, [number, number, string, number, number]> = {
  США: [149, 109, "us", -46, 23],
  Китай: [676, 117, "cn", -66, 24],
  Франция: [414, 91, "fr", -103, 17],
  Германия: [434, 77, "de", 19, -16],
  Канада: [183, 76, "ca", -59, -45],
  Япония: [743, 112, "jp", -24, -51],
  "Южная Корея": [713, 110, "kr", 14, 16],
  Великобритания: [403, 71, "gb", -117, -38],
};
function Geo({ rows, go }: { rows: Row[]; go: Go }) {
  const [big, expand] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") expand(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const groups = Object.entries(points)
    .map(([c, [x, y, flag, dx, dy]]) => ({
      c,
      x,
      y,
      flag,
      dx,
      dy,
      n: rows.filter((r) => r.country === c).length,
    }))
    .filter((p) => p.n)
    .sort((a, b) => b.n - a.n);
  const home = groups[0];
  return (
    <section className={"card geo" + (big ? " fullscreen" : "")}>
      <div className="cap">
        <h2>
          <Globe2 />
          География моделей
        </h2>
        <button onClick={() => go(3)}>
          Все страны <ArrowRight />
        </button>
      </div>
      <div className="earth">
        <svg
          viewBox="0 0 840 340"
          width="100%"
          height="100%"
          className="atlas"
          aria-label="Распределение моделей по странам"
        >
          <image href="/world.svg" width="840" height="340" />
          <defs>
            <radialGradient id="glow">
              <stop stopColor="#22ffbe" stopOpacity=".6" />
              <stop offset="1" stopColor="#12ffa9" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="route" x1="0" x2="1">
              <stop stopColor="#3cfcbb" />
              <stop offset=".5" stopColor="#2cdbad" stopOpacity=".4" />
              <stop offset="1" stopColor="#48ffcb" />
            </linearGradient>
          </defs>
          {groups.slice(1).map(({ x, y, c }, i) => {
            const h =
              Math.min(y, home.y) -
              Math.min(155, Math.abs(home.x - x) * (0.36 - i * 0.035));
            const d = `M${home.x},${home.y} Q${(home.x + x) / 2},${h} ${x},${y}`;
            return (
              <g key={c}>
                <path
                  d={d}
                  stroke="url(#route)"
                  fill="none"
                  strokeWidth="1.15"
                  strokeDasharray={i > 2 ? "4 5" : undefined}
                />
                <circle r="2" fill="#68ffdc">
                  <animateMotion
                    path={d}
                    dur={`${4 + i}s`}
                    repeatCount="indefinite"
                  />
                </circle>
              </g>
            );
          })}
          {groups.length > 2 && (
            <path
              d={`M${groups[1].x} ${groups[1].y} Q540 12 ${groups[2].x} ${groups[2].y}`}
              fill="none"
              stroke="#45eab2"
              opacity=".65"
              strokeDasharray="4 4"
            />
          )}
          {groups.map(({ x, y, n, c }, i) => (
            <g
              key={c}
              transform={`translate(${x},${y})`}
              onClick={() => go(0, "Все", c)}
              style={{ cursor: "pointer" }}
            >
              <title>{`${c} · ${n}`}</title>
              <circle fill="url(#glow)" r={i < 2 ? 40 : 21} />
              <circle
                r={i < 2 ? 16 : 9}
                fill="#24ffc331"
                stroke="#32fac0"
                opacity=".65"
              />
              <circle r={i < 2 ? 6 : 4} fill="#55ffca" stroke="#bdffe2" />
            </g>
          ))}
          {groups.map(
            ({ x, y, flag, n, c, dx, dy }, i) =>
              i < (big ? 8 : 4) && (
                <g
                  key={c}
                  className="countryTag"
                  aria-label={`${c}: ${n}`}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") go(0, "Все", c);
                  }}
                  transform={`translate(${x + dx},${y + dy})`}
                  onClick={() => go(0, "Все", c)}
                >
                  <rect
                    x="0"
                    width={
                      (flag === "gb" ? 8 : c.length) * 8 +
                      78 +
                      (n >= 100 ? 10 : 0)
                    }
                    height="30"
                    rx="6"
                  />
                  <image
                    href={`/flags/${flag}.svg`}
                    x="9"
                    y="8"
                    height="14"
                    width="19"
                    preserveAspectRatio="none"
                  />
                  <text y="20" x="34" fontSize="14" fill="#f4f7fe">
                    {flag === "gb" ? "Британия" : c}
                    <tspan dx="7" fill="#45efbc" fontWeight="650">
                      {n}
                    </tspan>
                  </text>
                </g>
              ),
          )}
        </svg>
        <div className="mapnote">
          <i />
          {groups.length} стран на карте
        </div>
        <button
          className="expand"
          title={big ? "Свернуть" : "Развернуть карту"}
          onClick={() => expand(!big)}
        >
          {big ? <Minimize /> : <Maximize />}
        </button>
      </div>
    </section>
  );
}
const names: Record<string, string> = {
  "news-1": "OpenAI представила GPT-Live-1.2 с двусторонним видео",
  "bytedance/seedance-2.6": "ByteDance выпустила видеомодель Seedance 2.6",
  "mistralai/mistral-5-flash": "Mistral AI открыла веса Mistral 5 Flash",
  "meta/muse-video-2": "Meta представила Muse Video 2 со звуком",
  "google/gemini-live-1": "Google представила голосовую модель Gemini Live 1",
  "google/lyria-4": "Lyria 4: совместная работа над музыкой",
  "deepseek/deepseek-v4.1-flash-1214":
    "DeepSeek V4.1 Flash получила управление компьютером",
};
const tag = (r: Row) =>
  kinds.includes(r.kind) ? (r.open ? "Open weights" : "Релиз") : r.kind;
function Events({ items, show }: { items: Row[]; show: Show }) {
  return (
    <div className="events">
      {items.map((r) => (
        <button key={r.id} onClick={() => show(r)}>
          <Logo r={r} />
          <span className="eventCopy">
            <span>{names[r.id] || r.name}</span>
            <small>
              <span className="tag" data-label={tag(r)}>
                {tag(r)}
              </span>
              {r.company}
              <b>·</b>
              {date(r.date)}
            </small>
          </span>
          <ChevronRight size={15} />
        </button>
      ))}
      {!items.length && <p className="empty">Нет событий по фильтру</p>}
    </div>
  );
}
function Panel({
  title,
  icon,
  children,
  on,
  link,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  on: () => void;
  link: string;
}) {
  return (
    <section className="card unit">
      <div className="cap">
        <h2>
          {icon}
          {title}
        </h2>
        <button onClick={on}>
          {link}
          <ArrowRight />
        </button>
      </div>
      {children}
    </section>
  );
}
export function Center({
  rows,
  history,
  news,
  go,
  show,
  now,
}: {
  rows: Row[];
  history: Row[];
  news: Row[];
  go: Go;
  show: Show;
  now: number;
}) {
  const releases = [...rows].sort(newest);
  const ranked = [...rows]
    .filter((r) => r.index != null)
    .sort((a, b) => b.index! - a.index!);
  const all = [
    ...news.filter((r) => !["Доступ", "Медиа", "Отзывы"].includes(r.kind)),
    ...rows,
  ].sort(newest);
  const seen = new Set<string>();
  const focus = all.filter((r) => {
    if (seen.has(r.company) || (!names[r.id] && r.date <= "2026-12-18"))
      return false;
    seen.add(r.company);
    return true;
  });
  const feed = [...focus, ...all.filter((r) => !focus.includes(r))]
    .slice(0, 5)
    .sort(newest);
  const windows = [...new Set(history.map((x) => x.company))]
    .map((company) => {
      const set = history.filter((r) => r.company === company).sort(newest);
      return {
        company,
        r: set[0],
        ...forecast(
          set,
          news.filter(
            (r) => r.company === company && ["Анонс", "Слух"].includes(r.kind),
          ),
          now,
        ),
      };
    })
    .filter((x) => x.center)
    .sort(
      (a, b) =>
        Number(!!a.late) - Number(!!b.late) ||
        Math.abs(a.center - now) - Math.abs(b.center - now),
    );
  const [rank, setRank] = useState(false);
  const score = rank && ranked.length > 0;
  return (
    <>
      <Stats rows={rows} now={now} />
      <div className="board">
        <Geo rows={rows} go={go} />
        <Panel
          icon={<Activity />}
          title="Лента событий"
          on={() => go(5)}
          link="Все события"
        >
          <Events items={feed} show={show} />
        </Panel>
        <Panel
          icon={<Layers3 />}
          title={score ? "Лидеры индекса" : "Последние релизы"}
          on={() => go(0, score ? "Все" : "Релизы")}
          link="Все модели"
        >
          <div className="releaseGrid">
            <div className="releaseRow labels">
              <span>Модель</span>
              <span>Тип</span>
              <span>Доступ</span>
              <span>Дата</span>
              <button disabled={!ranked.length} onClick={() => setRank(!rank)}>
                Индекс {score ? "↓" : "↕"}
              </button>
            </div>
            {(score ? ranked : releases).slice(0, 6).map((r) => (
              <button className="releaseRow" key={r.id} onClick={() => show(r)}>
                <span>
                  <Logo r={r} />
                  <b>{r.name}</b>
                </span>
                <span>{r.kind}</span>
                <span>
                  <span className={"tag " + (r.open ? "open" : "closed")}>
                    {r.open ? "Open" : "Closed"}
                  </span>
                </span>
                <span>{date(r.date)}</span>
                <span>{r.index ?? "—"}</span>
              </button>
            ))}
            {!rows.length && (
              <p className="empty">Нет релизов за этот период</p>
            )}
          </div>
        </Panel>
        <Panel
          icon={<ChartNoAxesCombined />}
          title="Радар прогнозов"
          on={() => go(1)}
          link="Forecast"
        >
          <div className="radar">
            {windows.slice(0, 5).map((w) => (
              <button
                key={w.company}
                title="Открыть прогнозы компаний"
                onClick={() => go(1, w.company)}
              >
                <Logo r={w.r} />
                <span>
                  {w.company}
                  <small>
                    {date(w.start)} — {date(w.end)}
                  </small>
                </span>
                <span className={"tag " + (w.late ? "late" : "open")}>
                  {w.late
                    ? `+${w.late} дн. задержки`
                    : w.start <= now
                      ? "В окне"
                      : `Через ${Math.ceil((w.start - now) / day)} дн.`}
                </span>
                <ChevronRight size={15} />
              </button>
            ))}
            {!windows.length && (
              <p className="empty">Недостаточно дат для расчёта</p>
            )}
          </div>
        </Panel>
      </div>
      <div className="intel">
        {[
          "Бесплатные",
          "Отзывы",
          "Shrinkflation",
          "Заявления",
          "Люди",
          "Медиа",
        ].map((kind, i) => {
          const Icon = [
            Gift,
            MessageSquareText,
            TriangleAlert,
            Newspaper,
            BookOpen,
            PlayCircle,
          ][i];
          const list =
            i === 0
              ? [
                  ...rows
                    .filter((r) => r.price === 0 && r.output === 0)
                    .sort((a, b) => (b.index || 0) - (a.index || 0)),
                  ...news.filter((r) => r.kind === "Доступ"),
                ]
              : news.filter((r) => r.kind === kind);
          return list.length ? (
            <Panel
              key={kind}
              icon={<Icon />}
              title={kind}
              on={() => go(5, kind)}
              link="Все"
            >
              <Events items={list.slice(0, 3)} show={show} />
            </Panel>
          ) : null;
        })}
      </div>
      <button className="snapshot" onClick={() => go(5)}>
        <CalendarRange size={15} />
        Снимок репозитория · 18 декабря 2026 · Хроника и источники{" "}
        <ArrowRight size={14} />
      </button>
    </>
  );
}
export function Timeline({
  rows,
  initial,
  show,
}: {
  rows: Row[];
  initial: string;
  show: Show;
}) {
  const [channel, set] = useState(initial),
    [query, search] = useState(""),
    [limit, more] = useState(36);
  const categories = [
    "Все",
    "Релизы",
    "Новости",
    "Отзывы",
    "Бесплатные",
    "Shrinkflation",
    "Заявления",
    "Люди",
    "Медиа",
    "Анонс",
    "Слух",
  ];
  const match = (x: Row, c: string) =>
    c === "Все" ||
    (c === "Релизы"
      ? kinds.includes(x.kind)
      : c === "Бесплатные"
        ? x.kind === "Доступ" || (x.price === 0 && x.output === 0)
        : x.kind === c);
  const filtered = rows
    .filter(
      (r) =>
        match(r, channel) &&
        [r.name, r.company, r.info, r.date]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort(newest);
  return (
    <div className="stack">
      <div className="card toolsline">
        {categories
          .filter((c) => c === channel || rows.some((r) => match(r, c)))
          .map((c) => (
            <button
              key={c}
              className={"btn " + (channel === c ? "chosen" : "")}
              onClick={() => {
                set(c);
                more(36);
              }}
            >
              {c}
            </button>
          ))}
        <label className="search">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="Модель, дата, компания…"
          />
        </label>
      </div>
      <small>
        {filtered.length} записей · Источник базового снимка: репозиторий и PR
        №1. Даты редакционных подборок — даты добавления.
      </small>
      <div className="intel archive">
        {filtered.slice(0, limit).map((r) => (
          <article key={r.id} className="card post stack">
            <small className="model">
              <Logo r={r} />
              {r.company} · {r.kind} · {date(r.date, true)}
            </small>
            <button onClick={() => show(r)}>{r.name}</button>
            <p>{r.info}</p>
            <a href={r.source} target="_blank" rel="noreferrer">
              {new URL(r.source).hostname}
              <ExternalLink size={13} />
            </a>
          </article>
        ))}
      </div>
      {filtered.length > limit && (
        <button className="btn" onClick={() => more(limit + 36)}>
          Показать ещё
        </button>
      )}
      {!filtered.length && (
        <p>По запросу ничего не найдено. Измените фильтр или период.</p>
      )}
    </div>
  );
}
