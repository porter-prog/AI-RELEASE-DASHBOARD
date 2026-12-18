"use client";
import { useState, useEffect, useRef } from "react";
import {
  Layers3,
  Boxes,
  ChartNoAxesCombined,
  Radio,
  Globe2,
  Users,
  History,
  Moon,
  Sun,
  CalendarDays,
  ChevronDown,
  Upload,
  Box,
  LockKeyhole,
  LockKeyholeOpen,
  Building2,
  LayoutGrid,
  MessageSquare,
  Image as Picture,
  Video,
  AudioLines,
  Search,
  SlidersHorizontal,
  ArrowDown,
  ArrowUp,
  ChevronsUpDown,
  Check,
  GripVertical,
  ChartColumn,
  X,
  Trash2,
  Plus,
  ArrowRight,
  ArrowUpRight,
  PanelRight,
  Menu,
  Info,
  RotateCcw,
} from "lucide-react";
import { Center, Clock, Timeline } from "./center";
import { Database, ScrollText, Radar } from "lucide-react";
import { related, kinds, Row, metrics, Metric, day } from "./data";
import { load } from "./actions";
import logos from "./logos.json";
import { Sections, Importer, Details } from "./sections";
export type State = Awaited<ReturnType<typeof load>>;
const nav = ["Модели", "Forecast", "AI-центр", "Страны", "Лидеры", "Хроника"];
const icons = [Boxes, ChartNoAxesCombined, Radar, Globe2, Users, ScrollText];
const modes = ["Все", ...kinds];
const modeIcons = [LayoutGrid, MessageSquare, Picture, Video, AudioLines];
const colors = [
  "#5064f5",
  "#9460ef",
  "#12b798",
  "#f69b38",
  "#e56196",
  "#28a1ed",
];
export const date = (d: string | number, year = false) =>
  new Date(d)
    .toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "short",
      year: year ? "numeric" : undefined,
      timeZone: "UTC",
    })
    .replaceAll(".", "")
    .replace(" г", "");
export function Logo({ r }: { r: Row }) {
  const icon = (logos as Record<string, string>)[r.company];
  return (
    <span className="logo">
      {typeof icon === "string" ? (
        <img alt={r.company} src={"/logo/" + icon + ".svg"} />
      ) : (
        r.company[0]
      )}
    </span>
  );
}
export const fmt = (r: Row, m: Metric) => {
  const x = r[m];
  if (x == null) return "—";
  if (m === "price" || m === "output" || m === "hour")
    return x === 0
      ? "$0"
      : `$${x
          .toFixed(4)
          .replace(/(\.\d\d)0+$/, "$1")
          .replace(/(\.\d\d\d)0$/, "$1")}`;
  if (m === "context")
    return x >= 1000000
      ? +(x / 1e6).toFixed(2) + "M"
      : Math.round(x / 1000) + "K";
  return String(x);
};
export function Stats({ rows, now }: { rows: Row[]; now: number }) {
  return (
    <div className="stats">
      {["Всего моделей", "Открытые", "Закрытые", "Компании"].map((t, i) => {
        const Icon = [Box, LockKeyholeOpen, LockKeyhole, Building2][i];
        const list = rows.filter((x) =>
          i === 1 ? x.open : i === 2 ? !x.open : true,
        );
        const count = (a: Row[]) =>
          i === 3 ? new Set(a.map((x) => x.company)).size : a.length;
        const delta =
          count(list) -
          count(list.filter((x) => Date.parse(x.date) <= now - 30 * day));
        const points = Array.from({ length: 26 }, (_, j) => {
          const end = now - day * (25 - j) * 2;
          return count(
            list.filter(
              (x) =>
                Date.parse(x.date) <= end &&
                Date.parse(x.date) > end - 14 * day,
            ),
          );
        });
        const max = Math.max(...points),
          min = Math.min(...points);
        const ys = points.map(
          (y) => 46 - ((y - min) * 37) / Math.max(1, max - min),
        );
        const path =
          "M0 " +
          ys[0] +
          ys
            .slice(1)
            .map(
              (y, j) =>
                ` C${j * 5 + 2.5} ${ys[j]} ${j * 5 + 2.5} ${y} ${(j + 1) * 5} ${y}`,
            )
            .join("");
        return (
          <article
            className="card stat"
            key={t}
            style={
              {
                "--accent": ["#39e8b3", "#5da9ff", "#ae8aff", "#ffa85e"][i],
              } as React.CSSProperties
            }
          >
            <div>
              <Icon size={17} />
              {t}
            </div>
            <strong>{count(list)}</strong>
            <small>
              <b>
                <ArrowUpRight size={14} /> +{delta}
              </b>{" "}
              за 30 дней
            </small>
            <svg
              className="spark"
              viewBox="0 0 125 58"
              preserveAspectRatio="none"
            >
              <title>За предыдущие 14 дней на каждую дату</title>
              <defs>
                <linearGradient id={"g" + i} x2="0" y2="1">
                  <stop stopColor="var(--accent)" stopOpacity=".23" />
                  <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <circle cx="125" cy={ys[25]} r="2.8" fill="var(--accent)" />
              <path d={path + " V58 H0Z"} fill={"url(#g" + i + ")"} />
              <path
                d={path}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </article>
        );
      })}
    </div>
  );
}
function Chart({ rows, m }: { rows: Row[]; m: Metric }) {
  const max = Math.max(...rows.map((x) => x[m] || 0), 0.001);
  const step = Math.pow(10, Math.floor(Math.log10(max / 4)));
  const top =
    4 *
    step *
    ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((n) => n * step * 4 >= max) ??
      10);
  return (
    <div className="chart">
      {[0, 1, 2, 3, 4].map((i) => (
        <div className="gridline" key={i} style={{ bottom: i * 25 + "%" }}>
          <span>
            {m === "context"
              ? Math.round((top * i) / 4000) + "K"
              : +((top * i) / 4).toFixed(2)}
          </span>
        </div>
      ))}
      {rows.map((r, i) => (
        <div className="barcol" key={r.id}>
          <div
            className="bar"
            style={{
              height: (100 * (r[m] || 0)) / top + "%",
              background: colors[i],
            }}
          >
            <b>{fmt(r, m)}</b>
          </div>
          <Logo r={r} />
        </div>
      ))}
    </div>
  );
}
export default function Dashboard({
  initial,
  today,
}: {
  initial: State;
  today: string;
}) {
  const [data, setData] = useState(initial),
    [tab, setTab] = useState(2),
    [channel, setChannel] = useState("Все"),
    [months, period] = useState(0),
    [mode, setMode] = useState("Все"),
    [query, search] = useState(""),
    [task, setTask] = useState(""),
    [access, setAccess] = useState("Все"),
    [company, setCompany] = useState(""),
    [country, setCountry] = useState(""),
    [sort, setSort] = useState<string>("index"),
    [asc, setAsc] = useState(false),
    [metric, setMetric] = useState<Metric>("index"),
    [ids, pick] = useState([
      "anthropic/claude-fable-5.2",
      "openai/gpt-6.3-astra",
      "google/gemini-4-neon",
      "deepseek/deepseek-v4.1-flash-1214",
    ]),
    [popup, pop] = useState(""),
    [detail, open] = useState<Row>(),
    [dark, theme] = useState(true),
    [limit, more] = useState(30),
    [drag, hover] = useState(false),
    [menu, toggle] = useState(false),
    [ready, init] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const now = Date.parse(today);
  const models = data.rows.filter((x) => kinds.includes(x.kind));
  const news = data.rows
    .filter((x) => !kinds.includes(x.kind))
    .sort((a, b) => b.date.localeCompare(a.date));
  const cutoff = new Date(now);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - months);
  const rows = models.filter(
    (x) => (!months || Date.parse(x.date) >= +cutoff) && x.date <= today,
  );
  const selected = ids
    .map((id) => models.find((x) => x.id === id))
    .filter((x): x is Row => !!x);
  useEffect(() => {
    try {
      const saved = localStorage.radar;
      if (saved) pick(JSON.parse(saved));
      theme(localStorage.dark !== "0");
    } catch {}
    init(true);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        pop("");
        toggle(false);
      }
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.radar = JSON.stringify(ids);
        localStorage.dark = dark ? "1" : "0";
      } catch {}
  }, [ready, ids, dark]);
  function select(id: string, add = false) {
    if (ids.includes(id)) {
      if (!add) pick(ids.filter((x) => x !== id));
    } else if (ids.length < 6) pick([...ids, id]);
    else pop("Не более 6 моделей");
  }
  function show(r: Row) {
    open(r);
    pop("record");
  }
  function reset() {
    search("");
    setTask("");

    setAccess("Все");
    setCountry("");
    setCompany("");
    setSort("index");
    setAsc(false);
  }
  function order(k: string) {
    setAsc(sort === k ? !asc : k === "name");
    setSort(k);
  }
  const filtered = rows
    .filter(
      (r) =>
        (mode === "Все" || mode === r.kind) &&
        (mode !== "Аудио" ||
          !task ||
          (task === "other"
            ? !/speech|transcription/.test(r.input || "")
            : r.input?.includes(task))) &&
        (!company || r.company === company) &&
        (!country || country === (r.country || "—")) &&
        (access === "Все" ||
          (access === "Открытые"
            ? r.open
            : access === "Закрытые"
              ? !r.open
              : r.price === 0 && r.output === 0)) &&
        `${r.name} ${r.company} ${r.id}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => {
      const x = a[sort as keyof Row],
        y = b[sort as keyof Row];
      return x == null
        ? y == null
          ? b.date.localeCompare(a.date)
          : 1
        : y == null
          ? -1
          : (typeof x === "string"
              ? x.localeCompare(String(y))
              : Number(x) - Number(y)) * (asc ? 1 : -1) ||
            b.date.localeCompare(a.date);
    });
  const column: Metric = (
    [
      "params",
      "coding",
      "engineering",
      "math",
      "output",
      "voices",
      "hour",
    ].includes(sort)
      ? sort
      : "index"
  ) as Metric;
  const colTitle =
    column === "index"
      ? "Индекс"
      : column === "params"
        ? "Млрд"
        : column === "output"
          ? "Выход"
          : metrics[column];
  const heading = (k: string, t: string) => {
    const Arrow = sort !== k ? ChevronsUpDown : asc ? ArrowUp : ArrowDown;
    return (
      <button className={sort === k ? "sorted" : ""} onClick={() => order(k)}>
        {t}
        <Arrow size={13} />
      </button>
    );
  };
  const options = (
    [
      "index",
      "coding",
      "engineering",
      "math",
      "context",
      "params",
      "price",
      "output",
      "voices",
      "hour",
    ] as Metric[]
  ).map((k) => (
    <option value={k} key={k}>
      {metrics[k]}
    </option>
  ));
  const active = !!(company || country || access !== "Все");
  const subset = models.filter((x) => related(x, mode) && x.date <= today),
    scope = rows.filter((x) => related(x, mode)),
    stories = news.filter((x) => related(x, mode));
  function go(t: number, ch = "Все", c = "") {
    reset();
    setCountry(c);
    setChannel(ch);
    setTab(t);
    toggle(false);
    window.scrollTo(0, 0);
    if (t === 0 && ch === "Релизы") setSort("date");
  }
  const last = data.log[0]?.date || "2026-12-18";
  return (
    <div className={dark ? "app dark" : "app"}>
      <header>
        <div className="wrap top">
          <button
            className="brand"
            onClick={() => {
              go(2);
              setMode("Все");
              period(0);
            }}
          >
            <svg
              width="34"
              height="36"
              viewBox="0 0 34 36"
              fill="none"
              aria-hidden="true"
            >
              <path d="M17 1 33 10 17 19 1 10Z" fill="#43edbf" />
              <path d="m1 15 16 9 16-9v5l-16 9-16-9Z" fill="#25cfa7" />
              <path d="m1 24 16 9 16-9v4l-16 8-16-8Z" fill="#109e85" />
            </svg>
            AI Command
          </button>
          <nav className={menu ? "on" : ""}>
            {[2, 0, 1, 3, 4, 5].map((i) => {
              const t = nav[i];
              const Icon = icons[i];
              return (
                <button
                  key={t}
                  className={i === tab ? "active" : ""}
                  onClick={() => {
                    go(i);
                    toggle(false);
                    window.scrollTo(0, 0);
                  }}
                >
                  <Icon size={17} />
                  {t}
                </button>
              );
            })}
          </nav>
          <div className="tools">
            <button
              className="status"
              title={"История обновлений · " + date(last, true)}
              onClick={() => pop("История")}
            >
              <i />
              <Clock />
            </button>
            <button
              title="Данные · импорт, синхронизация и экспорт"
              onClick={() => pop("Импорт JSON")}
            >
              <Database />
            </button>
            <button title="Сменить тему" onClick={() => theme(!dark)}>
              {dark ? <Sun /> : <Moon />}
            </button>
            <button className="mobile" onClick={() => toggle(!menu)}>
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="title">
          <h1>
            {
              [
                "Каталог моделей",
                "Forecast",
                "Оперативная сводка",
                "Страны",
                "Лидеры AI",
                "Хроника",
              ][tab]
            }
          </h1>
          <div className="actions">
            <div className="switcher">
              {modes.map((t, i) => {
                const Icon = modeIcons[i];
                return (
                  <button
                    key={t}
                    aria-pressed={mode === t}
                    onClick={() => {
                      setMode(t);
                      setTask("");
                      setSort(t === "Аудио" ? "date" : "index");
                      setAsc(false);
                      setCountry("");
                      setCompany("");
                      setAccess("Все");
                      setChannel("Все");
                    }}
                  >
                    <Icon size={16} />
                    {t}
                  </button>
                );
              })}
            </div>
            {[0, 2, 3, 5].includes(tab) && (
              <label className="btn period">
                <CalendarDays size={16} />
                {months === 0
                  ? "Всё время"
                  : months === 1
                    ? "За месяц"
                    : `За ${months} ${months === 3 ? "месяца" : "месяцев"}`}
                <ChevronDown size={15} />
                <select
                  aria-label="Период"
                  value={months}
                  onChange={(e) => period(+e.target.value)}
                >
                  {[1, 3, 6, 12, 0].map((x) => (
                    <option value={x} key={x}>
                      {x ? x + " мес." : "Всё время"}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>
        {tab === 2 ? (
          <Center
            rows={scope}
            history={subset}
            news={stories.filter(
              (x) => !months || Date.parse(x.date) >= +cutoff,
            )}
            now={now}
            go={go}
            show={show}
          />
        ) : tab === 5 ? (
          <Timeline
            key={mode}
            rows={[
              ...scope,
              ...stories.filter(
                (x) => !months || Date.parse(x.date) >= +cutoff,
              ),
            ]}
            initial={channel}
            show={show}
          />
        ) : tab !== 0 ? (
          <Sections
            initial={channel}
            key={tab + mode + channel}
            tab={tab}
            models={subset}
            rows={scope}
            news={stories}
            show={show}
            now={now}
            filter={(c) => go(0, "Все", c)}
          />
        ) : (
          <>
            <Stats rows={scope} now={now} />
            <div className="workspace">
              <section className="card catalog">
                {mode === "Аудио" && (
                  <div className="toolsline">
                    {[
                      ["", "Все задачи"],
                      ["speech", "Синтез речи"],
                      ["transcription", "Распознавание"],
                      ["other", "Музыка и другое"],
                    ].map(([key, label]) => (
                      <button
                        className={"btn " + (task === key ? "chosen" : "")}
                        key={key}
                        onClick={() => {
                          setTask(key);
                          setSort("date");
                          setAsc(false);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
                <div className="filter">
                  <label className="search">
                    <Search size={17} />
                    <input
                      placeholder="Поиск модели или компании..."
                      value={query}
                      onChange={(e) => search(e.target.value)}
                    />
                    {query && (
                      <button onClick={() => search("")}>
                        <X size={15} />
                      </button>
                    )}
                  </label>
                  <button
                    className={"btn " + (active ? "chosen" : "")}
                    onClick={() => pop("Фильтры")}
                  >
                    <SlidersHorizontal size={16} />
                    Фильтры{active && " •"}
                  </button>
                  <button
                    className="btn square"
                    title="О таблице"
                    onClick={() => pop("О данных")}
                  >
                    <Info size={17} />
                  </button>
                </div>
                <div className="scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>{heading("name", "Модель")}</th>
                        <th>{heading("open", "Доступ")}</th>
                        <th>
                          {mode === "Аудио" && column === "index"
                            ? heading("voices", "Голоса")
                            : heading(column, colTitle)}
                        </th>
                        <th>{heading("context", "Контекст")}</th>
                        <th>
                          {mode === "Аудио"
                            ? heading("hour", "ASR ≈$/ч")
                            : heading("price", "Цена / 1M")}
                        </th>
                        <th>{heading("date", "Релиз")}</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.slice(0, limit).map((r) => {
                        const has = ids.includes(r.id);
                        return (
                          <tr
                            key={r.id}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData("text/plain", r.id);
                              hover(true);
                            }}
                            onDragEnd={() => hover(false)}
                            onClick={() => show(r)}
                          >
                            <td>
                              <div className="model">
                                <GripVertical className="grip" size={15} />
                                <Logo r={r} />
                                <button>
                                  <strong>{r.name}</strong>
                                  <small>{r.company}</small>
                                </button>
                              </div>
                            </td>
                            <td>
                              <span className={r.open ? "pill green" : "pill"}>
                                {r.open ? (
                                  <LockKeyholeOpen size={12} />
                                ) : (
                                  <LockKeyhole size={12} />
                                )}
                                {r.open ? "Open" : "Closed"}
                              </span>
                            </td>
                            <td>
                              <div className="score">
                                {fmt(
                                  r,
                                  mode === "Аудио" && column === "index"
                                    ? "voices"
                                    : column,
                                )}
                                {column === "index" && r.index != null && (
                                  <span>
                                    <i
                                      style={{
                                        width:
                                          Math.min(100, r.index / 0.7) + "%",
                                      }}
                                    />
                                  </span>
                                )}
                              </div>
                            </td>
                            <td>{fmt(r, "context")}</td>
                            <td
                              title={
                                mode === "Аудио"
                                  ? "Стоимость распознавания за час"
                                  : "Вход за 1 млн токенов"
                              }
                            >
                              {fmt(r, mode === "Аудио" ? "hour" : "price")}
                            </td>
                            <td>{date(r.date)}</td>
                            <td>
                              <button
                                title={has ? "Убрать из сравнения" : "Сравнить"}
                                className={"add " + (has ? "has" : "")}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  select(r.id);
                                }}
                              >
                                {has ? <Check size={15} /> : <Plus size={16} />}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {!filtered.length ? (
                  <div className="empty">
                    Нет моделей по запросу
                    <button
                      className="btn"
                      onClick={() => {
                        reset();
                        setMode("Все");
                        period(0);
                      }}
                    >
                      Сбросить всё
                    </button>
                  </div>
                ) : (
                  limit < filtered.length && (
                    <button className="more" onClick={() => more(limit + 40)}>
                      Показать ещё · {filtered.length - limit}
                    </button>
                  )
                )}
              </section>
              <aside
                ref={panel}
                className={"card comparison " + (drag ? "drag" : "")}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  hover(false);
                  const id = e.dataTransfer.getData("text/plain");
                  if (models.some((r) => r.id === id)) select(id, true);
                }}
              >
                <div className="between">
                  <h2>
                    <ChartColumn size={19} />
                    Сравнение <em>{selected.length}/6</em>
                  </h2>
                  <button title="Очистить" onClick={() => pick([])}>
                    <Trash2 size={17} />
                  </button>
                </div>
                <label className="btn metric">
                  {metrics[metric]}
                  <ChevronDown size={15} />
                  <select
                    value={metric}
                    aria-label="Метрика сравнения"
                    onChange={(e) => setMetric(e.target.value as Metric)}
                  >
                    {options}
                  </select>
                </label>
                {selected.length > 0 &&
                  (selected.some((r) => r[metric] != null) ? (
                    <Chart rows={selected} m={metric} />
                  ) : (
                    <p>Нет данных по этой метрике. Выберите другую.</p>
                  ))}
                <div className="legend">
                  {selected.map((r, i) => (
                    <div key={r.id}>
                      <i style={{ background: colors[i] }} />
                      <button onClick={() => show(r)}>{r.name}</button>
                      <strong>{fmt(r, metric)}</strong>
                      <button title="Убрать" onClick={() => select(r.id)}>
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
                {ids.length < 6 && (
                  <div className="drop">
                    <Plus size={17} />
                    Перетащите модель сюда
                  </div>
                )}
                <button
                  className="btn compare"
                  disabled={!selected.length}
                  onClick={() => pop("Подробное сравнение")}
                >
                  Подробное сравнение <ArrowRight size={16} />
                </button>
              </aside>
            </div>
            <button
              className="btn primary floating"
              onClick={() =>
                panel.current?.scrollIntoView({ behavior: "smooth" })
              }
            >
              <PanelRight size={16} /> Сравнение · {ids.length}
            </button>
          </>
        )}
      </main>
      {popup && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) pop("");
          }}
        >
          <section
            role="dialog"
            className={
              "card modal " +
              (["Подробное сравнение", "Импорт JSON"].includes(popup)
                ? "wide"
                : "")
            }
          >
            <div className="between">
              <h2>{popup === "record" ? detail?.name : popup}</h2>
              <button onClick={() => pop("")}>
                <X size={20} />
              </button>
            </div>
            {popup === "Фильтры" ? (
              <div className="stack">
                {[
                  [
                    "Доступ",
                    access,
                    setAccess,
                    ["Все", "Открытые", "Закрытые", "Бесплатные"],
                  ],
                  [
                    "Компания",
                    company,
                    setCompany,
                    ["", ...new Set(rows.map((r) => r.company).sort())],
                  ],
                  [
                    "Страна",
                    country,
                    setCountry,
                    ["", ...new Set(rows.map((r) => r.country || "—").sort())],
                  ],
                ].map(([label, v, fn, arr]) => (
                  <label key={String(label)}>
                    {String(label)}
                    <select
                      value={String(v)}
                      onChange={(e) =>
                        (fn as (v: string) => void)(e.target.value)
                      }
                    >
                      {(arr as string[]).map((x) => (
                        <option key={x} value={x}>
                          {x || "Все"}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
                <label>
                  Сортировка
                  <select
                    value={sort}
                    onChange={(e) => {
                      setSort(e.target.value);
                      setAsc(false);
                    }}
                  >
                    {options}
                    <option value="date">Дата</option>
                    <option value="name">Название</option>
                    <option value="open">Доступ</option>
                  </select>
                </label>
                <button className="btn" onClick={() => setAsc(!asc)}>
                  {asc ? "По возрастанию ↑" : "По убыванию ↓"}
                </button>
                <div className="between">
                  <button onClick={reset}>
                    <RotateCcw size={15} />
                    Сбросить
                  </button>
                  <button className="btn primary" onClick={() => pop("")}>
                    Показать · {filtered.length}
                  </button>
                </div>
              </div>
            ) : popup === "Импорт JSON" ? (
              <Importer
                data={data}
                done={(d) => {
                  setData(d);
                  pop("История");
                }}
              />
            ) : popup === "История" ? (
              <div className="stack">
                {data.log.map((x) => (
                  <details key={x.id}>
                    <summary>
                      №{x.id} · {date(x.date, true)} · записей: {x.patch.length}
                    </summary>
                    <pre>{JSON.stringify(x.patch, null, 2)}</pre>
                  </details>
                ))}
                <p>
                  18 декабря 2026 · исходный снимок из репозитория, включая
                  материалы PR №1. Данные не проверены в реальном времени.
                  Источники: OpenRouter, OpenAI, Google, Anthropic и архив
                  редакции
                </p>
                <button className="btn" onClick={() => pop("О данных")}>
                  О данных
                </button>
              </div>
            ) : popup === "О данных" ? (
              <div className="stack">
                <p>
                  Базовый снимок — 18 декабря 2026. «Релиз» — дата добавления на
                  площадку OpenRouter (UTC), если не указана дата от
                  разработчика. Не всегда совпадает с анонсом. Варианты Free
                  могут учитываться отдельно. Open — открытые веса, не
                  обязательно свободная лицензия. Страна — атрибуция компании,
                  Google учитывается в США.
                </p>
                <p>
                  Индекс — Artificial Analysis Intelligence Index по данным
                  OpenRouter. Шкала полосок до 70 баллов. Цена — USD за 1 млн
                  входных токенов. Прочерк означает отсутствие сопоставимых
                  данных. Для ASR указана оценка часовой ставки, без
                  дополнительных услуг. Графики показывают количество за
                  скользящие 14 дней в пределах фильтра.
                </p>
                <a href="https://openrouter.ai/api/v1/models" target="_blank">
                  OpenRouter ↗
                </a>
                <a
                  href="https://artificialanalysis.ai/leaderboards/models"
                  target="_blank"
                >
                  Artificial Analysis ↗
                </a>
              </div>
            ) : popup === "Подробное сравнение" ? (
              <div className="scroll">
                <table className="matrix">
                  <thead>
                    <tr>
                      <th>Метрика</th>
                      {selected.map((r) => (
                        <th key={r.id}>
                          <Logo r={r} />
                          {r.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(Object.keys(metrics) as Metric[]).map((k) => (
                      <tr key={k}>
                        <td>{metrics[k]}</td>
                        {selected.map((r) => (
                          <td key={r.id}>{fmt(r, k)}</td>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <td>Карточка</td>
                      {selected.map((r) => (
                        <td key={r.id}>
                          <button className="sorted" onClick={() => show(r)}>
                            Открыть ↗
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : popup === "Не более 6 моделей" ? (
              <p>Сначала уберите одну модель из сравнения.</p>
            ) : (
              detail && (
                <Details
                  r={detail}
                  news={news}
                  selected={ids.includes(detail.id)}
                  select={() => {
                    pop("");
                    select(detail.id);
                  }}
                />
              )
            )}
          </section>
        </div>
      )}
    </div>
  );
}
