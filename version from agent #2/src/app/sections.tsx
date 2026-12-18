"use client";
import { useState } from "react";
import { ArrowUpRight, Copy, Download, RefreshCw, Search } from "lucide-react";
import { date, fmt, Logo, State } from "./dashboard";
import { save, sync } from "./actions";
import {
  check,
  day,
  forecast,
  kinds,
  leaders,
  Metric,
  metrics,
  Patch,
  prompt,
  Row,
} from "./data";
function Source({ r }: { r: Row }) {
  return (
    <a href={r.source} title={r.source} rel="noreferrer" target="_blank">
      {new URL(r.source).hostname.replace("www.", "")}{" "}
      <ArrowUpRight size={14} />
    </a>
  );
}
function Post({ r }: { r: Row }) {
  return (
    <article className="card post stack">
      <small>
        {r.kind} · {r.company} · {date(r.date, true)}
      </small>
      <h2>{r.name}</h2>
      <p>{r.info}</p>
      {r.media && (
        <a href={r.media} target="_blank" rel="noreferrer">
          Открыть медиа ↗
        </a>
      )}
      <Source r={r} />
    </article>
  );
}
export function Details({
  r,
  selected,
  select,
  news,
}: {
  r: Row;
  selected: boolean;
  select: () => void;
  news: Row[];
}) {
  const q = encodeURIComponent(r.name);
  return (
    <div className="stack">
      <div className="model">
        <Logo r={r} />
        {r.company} · {r.country || "—"} · {date(r.date, true)} ·{" "}
        {r.open ? "Open" : "Closed"}
      </div>
      <div className="facts">
        {(Object.keys(metrics) as Metric[]).map((m) => (
          <div key={m}>
            {metrics[m]}
            <strong>{fmt(r, m)}</strong>
          </div>
        ))}
      </div>
      <p>
        {r.kind} {r.input && " · Вход: " + r.input}
      </p>
      <p>{r.info}</p>
      <div className="actions">
        <Source r={r} />
        {r.media && (
          <a target="_blank" href={r.media}>
            Анонс разработчика ↗
          </a>
        )}
      </div>
      <button className="btn primary" onClick={select}>
        {selected ? "Убрать из сравнения" : "Добавить к сравнению"}
      </button>
      <h3>Обсуждения</h3>
      {news
        .filter(
          (x) =>
            ["Отзывы", "Shrinkflation"].includes(x.kind) &&
            (x.name + " " + x.info).includes(r.name),
        )
        .map((x) => (
          <Post key={x.id} r={x} />
        ))}
      <div className="actions">
        <a target="_blank" href={"https://www.reddit.com/search/?q=" + q}>
          Поиск на Reddit ↗
        </a>
        <a href={"https://x.com/search?q=" + q} target="_blank">
          Поиск в X ↗
        </a>
      </div>
    </div>
  );
}
const newest = (a: Row, b: Row) => b.date.localeCompare(a.date);
const best = (a: Row, b: Row) => (b.index ?? -1) - (a.index ?? -1);
export function Sections({
  tab,
  models,
  rows,
  news,
  now,
  filter,
  show,
}: {
  tab: number;
  models: Row[];
  rows: Row[];
  news: Row[];
  now: number;
  filter: (s: string) => void;
  show: (r: Row) => void;
}) {
  const [section, set] = useState("Сводка"),
    [q, search] = useState(""),
    [days, change] = useState(0),
    [series, line] = useState(false);
  const match = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase());
  const field = (
    <label className="search">
      <Search size={17} />
      <input
        value={q}
        placeholder="Поиск..."
        onChange={(e) => search(e.target.value)}
      />
    </label>
  );
  const list = (arr: Row[]) =>
    arr.map((r) => (
      <button className="item" key={r.id} onClick={() => show(r)}>
        <Logo r={r} />
        <span>
          {r.name}
          <small>
            {r.company} · {date(r.date, true)}
          </small>
        </span>
        <strong>{r.index ?? "—"}</strong>
      </button>
    ));
  if (tab === 1) {
    const groups = [...new Set(models.map((x) => x.company))]
      .filter(match)
      .map((c) => {
        const all = models
          .filter((r) => r.company === c && Date.parse(r.date) <= now)
          .sort(newest);
        const high = all.filter((x) => x.flagship ?? (x.index ?? 0) >= 50);
        const regular = all.find((x) => !high.includes(x));
        const set = series ? high : all;
        const signals = news.filter(
          (x) => x.company === c && ["Анонс", "Слух"].includes(x.kind),
        );
        return {
          c,
          all,
          high,
          regular,
          set,
          signals,
          ...forecast(set, signals, now),
        };
      })
      .filter((g) => g.all.length)
      .sort((a, b) => b.set.length - a.set.length);
    return (
      <div className="stack">
        <div className="card toolsline">
          {field}
          <button
            className={"btn " + (!series ? "chosen" : "")}
            onClick={() => line(false)}
          >
            Все релизы
          </button>
          <button
            className={"btn " + (series ? "chosen" : "")}
            onClick={() => line(true)}
          >
            Флагманы
          </button>
        </div>
        <details className="card explain">
          <summary>Как устроен прогноз</summary>
          <p>
            Прогноз следующего появления в каталоге, а не обещание компании.
            Используем всю доступную историю уникальных дат по компании: 70%
            медианы последних четырёх интервалов и 30% медианы всех. Окно ±25%,
            минимум 3 дня. Новый анонс с датой заменяет оценку, слух получает
            вес 25%. Флагман — редакционная отметка или индекс ≥50, а не
            доказанный SOTA. Мало интервалов — низкая надёжность.
          </p>
        </details>
        {groups.map((g) => (
          <details key={g.c} className="card forecast">
            <summary>
              <div className="model">
                <Logo r={g.all[0]} />
                <strong>
                  {g.c}
                  <small>{g.set.length} моделей</small>
                </strong>
              </div>
              <div>
                <small>Последний релиз</small>
                {g.all[0].name} · {date(g.all[0].date, true)}
              </div>
              <div>
                <small>Флагман</small>
                {g.high.length
                  ? g.high[0].name + " · " + date(g.high[0].date, true)
                  : "—"}
              </div>
              <div>
                <small>{g.signal?.kind || "Ожидаемое окно"}</small>
                {g.center
                  ? date(g.start) + " – " + date(g.end, true)
                  : "Мало данных"}
              </div>
              <b className={g.late ? "late" : "sorted"}>
                {g.late
                  ? "Запаздывает на " + g.late + " дн."
                  : g.center
                    ? g.start <= now
                      ? "В окне"
                      : "Через " + Math.ceil((g.start - now) / day) + " дн."
                    : "История"}{" "}
                ›
              </b>
            </summary>
            <div className="inside stack">
              {g.regular && (
                <p>
                  Последняя нефлагманская модель: {g.regular.name} ·{" "}
                  {date(g.regular.date, true)}
                </p>
              )}
              <p>
                Интервалы от последних к ранним, дни:{" "}
                {g.gaps.join(" · ") || "—"}
              </p>
              {g.signals.map((r) => (
                <Post key={r.id} r={r} />
              ))}
              {list(g.set)}
            </div>
          </details>
        ))}
        {!groups.length && <p>Компания не найдена</p>}
      </div>
    );
  }
  if (tab === 3) {
    const groups = [...new Set(rows.map((x) => x.country || "—"))]
      .map((c) => {
        const a = rows.filter((r) => (r.country || "—") === c).sort(best);
        return { c, a };
      })
      .sort((x, y) => y.a.length - x.a.length);
    const max = rows.slice().sort(best)[0]?.index;
    return (
      <div className="stack">
        {groups.map(({ c, a }, i) => (
          <article key={c} className="card nation">
            <h2>
              {i + 1}. {c === "—" ? "Без атрибуции" : c}
            </h2>
            <div>
              <strong>{a.length} моделей</strong>
              <div className="track">
                <i
                  style={{ width: (a.length / groups[0].a.length) * 100 + "%" }}
                />
              </div>
              <small>{a.filter((r) => r.open).length} открытых весов</small>
            </div>
            <div>
              <small>Лучшая по индексу</small>
              {a[0].index == null ? "—" : a[0].name + " · " + a[0].index}
            </div>
            <div>
              <small>Отрыв от лидера</small>
              {max && a[0].index != null ? max - a[0].index + " б." : "—"}
            </div>
            <button className="btn" onClick={() => filter(c)}>
              Модели ↗
            </button>
          </article>
        ))}
      </div>
    );
  }
  if (tab === 4)
    return (
      <div className="stack">
        <div className="actions">
          {["Всё время", "Сегодня", "Неделя", "Месяц"].map((s, i) => (
            <button
              key={s}
              className={"btn " + (days === [0, 1, 7, 30][i] ? "chosen" : "")}
              onClick={() => change([0, 1, 7, 30][i])}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="postgrid">
          {Object.entries(leaders).map(([p, c]) => {
            const posts = news.filter(
              (x) =>
                x.person === p &&
                (!days || Date.parse(x.date) > now - day * days),
            );
            return (
              <article key={p} className="card stack post">
                <div className="model">
                  <img className="portrait" src={"/" + p + ".jpg"} alt={p} />
                  <div>
                    <h2>{p.replace("_", " ")}</h2>
                    <small>{c}</small>
                    <a
                      target="_blank"
                      href={"https://en.wikipedia.org/wiki/" + p}
                    >
                      Биография и фото ↗
                    </a>
                  </div>
                </div>
                {posts.length ? (
                  posts.map((x) => <Post r={x} key={x.id} />)
                ) : (
                  <p>Нет записей за период</p>
                )}
                <details>
                  <summary>Релизы компании</summary>
                  {list(
                    models
                      .filter(
                        (r) =>
                          r.company === c &&
                          (!days || Date.parse(r.date) > now - day * days),
                      )
                      .sort(newest)
                      .slice(0, 10),
                  )}
                </details>
              </article>
            );
          })}
        </div>
      </div>
    );
  const found = models.filter((x) => match(x.company + x.name));
  const free = found.filter((r) => r.price === 0 && r.output === 0).sort(best);
  const articles = news.filter(
    (x) => x.kind === section && match(x.name + x.info + x.company),
  );
  return (
    <div className="stack">
      <div className="card toolsline">
        {[
          "Сводка",
          "Новости",
          "Отзывы",
          "Бесплатные",
          "Shrinkflation",
          "Анонс",
          "Слух",
        ].map((s) => (
          <button
            key={s}
            className={"btn " + (s === section ? "chosen" : "")}
            onClick={() => set(s)}
          >
            {s}
          </button>
        ))}
        {field}
      </div>
      {section === "Сводка" ? (
        <div className="postgrid">
          {["Последние релизы", "Лидеры индекса", "Открытые веса"].map(
            (s, i) => (
              <article className="card post" key={s}>
                <h2>{s}</h2>
                {list(
                  found
                    .filter((x) => i !== 2 || x.open)
                    .sort(i ? best : newest)
                    .slice(0, 6),
                )}
              </article>
            ),
          )}
          {["Новости", "Отзывы", "Shrinkflation"]
            .map((k) =>
              news.find(
                (x) => x.kind === k && match(x.name + x.company + x.info),
              ),
            )
            .map((r) => r && <Post r={r} key={r.id} />)}
        </div>
      ) : section === "Бесплатные" ? (
        <div className="card post">
          <h2>OpenRouter · $0 за вход и выход</h2>
          <p>
            Возможны ограничения частоты запросов. Проверьте тариф в карточке
            провайдера.
          </p>
          {list(free)}
        </div>
      ) : articles.length ? (
        <div className="postgrid">
          {articles.map((r) => (
            <Post key={r.id} r={r} />
          ))}
        </div>
      ) : (
        <div className="card empty">
          Нет записей. Данные можно добавить через импорт JSON.
        </div>
      )}
    </div>
  );
}
export function Importer({
  data,
  done,
}: {
  data: State;
  done: (s: State) => void;
}) {
  const [text, write] = useState(""),
    [preview, set] = useState<Patch[]>([]),
    [skip, ignore] = useState<string[]>([]),
    [err, msg] = useState(""),
    [busy, wait] = useState(false),
    [template, toggle] = useState(false);
  function parse(s: string) {
    try {
      set(check(data.rows, JSON.parse(s)));
      ignore([]);
      msg("");
    } catch (e) {
      msg(String(e));
    }
  }
  function flip(ids: string[], on: boolean) {
    ignore([...skip.filter((x) => !ids.includes(x)), ...(on ? [] : ids)]);
  }
  const selected = preview
    .map(
      (p, i) =>
        Object.fromEntries(
          Object.entries(p).filter(
            ([k]) => k === "id" || !skip.includes(i + ":" + k),
          ),
        ) as Patch,
    )
    .filter((p) => Object.keys(p).length > 1);
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data.rows, null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "ai-command.json";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="stack">
      <div className="actions">
        <button className="btn" onClick={() => toggle(!template)}>
          AI-шаблон
        </button>
        <button className="btn" onClick={download}>
          <Download size={15} />
          Экспорт
        </button>
        <button
          disabled={busy}
          className="btn"
          onClick={async () => {
            wait(true);
            try {
              const a = await sync();
              if (!a.length) msg("Нет изменений");
              else {
                write(JSON.stringify(a));
                parse(JSON.stringify(a));
              }
            } catch {
              msg("OpenRouter недоступен. Загрузите JSON вручную.");
            } finally {
              wait(false);
            }
          }}
        >
          <RefreshCw size={15} />
          Из OpenRouter
        </button>
      </div>
      {template && (
        <>
          <textarea readOnly value={prompt} />
          <button
            className="btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(prompt);
                msg("Шаблон скопирован");
              } catch {
                msg("Выделите текст шаблона для копирования");
              }
            }}
          >
            <Copy size={15} />
            Копировать шаблон
          </button>
        </>
      )}
      {preview.length ? (
        <>
          <div className="between">
            <h3>
              Выбрано: {selected.length} / {preview.length}
            </h3>
            <button
              onClick={() =>
                ignore(
                  skip.length
                    ? []
                    : preview.flatMap((p, i) =>
                        Object.keys(p)
                          .filter((k) => k !== "id")
                          .map((k) => i + ":" + k),
                      ),
                )
              }
            >
              {skip.length ? "Выбрать всё" : "Снять всё"}
            </button>
          </div>
          <div className="preview">
            {preview.map((p, i) => {
              const old = data.rows.find((x) => x.id === p.id);
              const entries = Object.entries(p).filter(([k]) => k !== "id");
              const ids = entries.map(([k]) => i + ":" + k);
              return (
                <details key={p.id}>
                  <summary>
                    <input
                      type="checkbox"
                      checked={ids.some((x) => !skip.includes(x))}
                      onChange={(e) => flip(ids, e.target.checked)}
                    />
                    {old ? "Обновить" : "Добавить"} · {p.id}
                  </summary>
                  {entries.map(([k, v], j) => (
                    <label key={k}>
                      <input
                        type="checkbox"
                        checked={!skip.includes(ids[j])}
                        onChange={(e) => flip([ids[j]], e.target.checked)}
                      />
                      {k}: {String(old?.[k as keyof Row] ?? "—")} → {String(v)}
                    </label>
                  ))}
                </details>
              );
            })}
          </div>
          <div className="between">
            <button onClick={() => set([])}>Назад</button>
            <button
              className="btn primary"
              disabled={busy || !selected.length}
              onClick={async () => {
                try {
                  check(data.rows, selected);
                } catch (e) {
                  msg(String(e));
                  return;
                }
                wait(true);
                try {
                  done(await save(selected, data.log.length));
                } catch {
                  msg(
                    "Не удалось сохранить. Проверьте размер файла и обновите страницу для загрузки новых версий.",
                  );
                } finally {
                  wait(false);
                }
              }}
            >
              Сохранить изменения
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            Вставьте массив JSON или выберите файл. Записи объединяются по id.
            Изменения будут видны всем пользователям.
          </p>
          <textarea
            value={text}
            onChange={(e) => write(e.target.value)}
            placeholder='[{"id":"…", "name":"…"}]'
          />
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) write(await f.text());
            }}
          />
          <button
            className="btn primary"
            disabled={busy}
            onClick={() => parse(text)}
          >
            Предпросмотр
          </button>
        </>
      )}
      {busy ? "Загрузка…" : err && <p>{err}</p>}
    </div>
  );
}
