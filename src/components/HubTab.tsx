import { useMemo, useState } from "react";
import { forecastAll } from "../lib/forecast";
import { useStore } from "../lib/store";
import { blendedPrice, countryFlag, daysBetween, DOMAIN_META, DOMAIN_ORDER, domainOf, fmtDate, fmtPrice, fmtShort, isMultimodal, modelMatchesDomain, parseDate } from "../lib/util";
import type { AIModel, ReviewItem, ShrinkItem } from "../types";
import { cn } from "../utils/cn";
import { StatusBadge } from "./ForecastTab";
import { MediaCard } from "./MediaCard";
import { ModelDetail } from "./ModelDetail";
import { Card, Empty, ExtLink, Meter, Pill, Segmented, SourceLink, Stat, TypeBadge, sentimentColor } from "./ui";

type Section = "all" | "models" | "reviews" | "free" | "shrink" | "news" | "quotes" | "media";
const SH_KIND: Record<ShrinkItem["kind"], { label: string; icon: string }> = {
  quality: { label: "Качество", icon: "🧠" }, price: { label: "Цена", icon: "💸" }, limits: { label: "Лимиты/доступ", icon: "🚧" },
  "benchmark-gap": { label: "Разрыв бенчмарков", icon: "📉" }, deprecation: { label: "Депрекейт", icon: "🗑" }, hallucination: { label: "Галлюцинации", icon: "🌀" },
};
const MOOD = { pos: { t: "позитив", c: "#10b981", tone: "emerald" }, neg: { t: "негатив", c: "#ef4444", tone: "red" }, mixed: { t: "смешанно", c: "#f59e0b", tone: "amber" } } as const;
const STATUS = { confirmed: { t: "подтверждено", tone: "emerald" }, reported: { t: "сообщают", tone: "amber" }, disputed: { t: "спорно", tone: "slate" } } as const;
const QUOTE_KIND = {
  official: { t: "официально", tone: "emerald" },
  analyst: { t: "аналитика", tone: "indigo" },
  community: { t: "сообщество", tone: "amber" },
  opinion: { t: "мнение", tone: "slate" },
} as const;
const PLATFORM_ICON: Record<ReviewItem["platform"], string> = { reddit: "🟠", x: "✖", hn: "🟣", youtube: "▶", other: "•" };

export function HubTab() {
  const { db, today, composite } = useStore();
  const [section, setSection] = useState<Section>("all");
  const [detail, setDetail] = useState<AIModel | null>(null);
  const [platform, setPlatform] = useState<"all" | ReviewItem["platform"]>("all");
  const [newsTag, setNewsTag] = useState("all");
  const [minImp, setMinImp] = useState(1);
  const [shKind, setShKind] = useState<"all" | ShrinkItem["kind"]>("all");
  const [pickCat, setPickCat] = useState("all");

  const sc = (m: AIModel) => composite[m.id];
  const ranked = useMemo(() => db.models.filter((m) => sc(m) != null).sort((a, b) => sc(b)! - sc(a)!), [db.models, composite]);
  const bestClosed = ranked.find((m) => m.type === "closed");
  const bestOpen = ranked.find((m) => m.type === "open");
  const value = useMemo(() => {
    const top = ranked[0] ? sc(ranked[0])! : 0;
    return ranked.filter((m) => sc(m)! >= top * 0.5 && blendedPrice(m) != null).sort((a, b) => sc(b)! / (blendedPrice(b)! + 0.5) - sc(a)! / (blendedPrice(a)! + 0.5))[0];
  }, [ranked]);
  const news = useMemo(() => [...db.hub.news].sort((a, b) => b.date.localeCompare(a.date)), [db.hub.news]);
  const news7 = news.filter((n) => daysBetween(parseDate(n.date), today) <= 7).length;
  const forecast = useMemo(() => forecastAll(db, today), [db, today]);
  const radar = useMemo(() => forecast.flatMap((f) => f.pending.map((p) => ({ f, p }))).sort((a, b) => a.p.predicted.getTime() - b.p.predicted.getTime()).slice(0, 7), [forecast]);
  const late = forecast.filter((f) => f.next?.status === "overdue" || (!f.next && f.status === "overdue")).length;
  const alerts = db.hub.shrinkflation.filter((s) => s.severity >= 3).length;

  const tags = useMemo(() => ["all", ...new Set(db.hub.news.flatMap((n) => n.tags ?? []))], [db.hub.news]);
  const newsF = news.filter((n) => (newsTag === "all" || n.tags?.includes(newsTag)) && (n.importance ?? 3) >= minImp);
  const mediaImages = db.hub.media.filter((m) => m.type === "image");
  const mediaVideos = db.hub.media.filter((m) => m.type === "youtube" || m.type === "video");
  const mediaLinks = db.hub.media.filter((m) => m.type === "link" || m.type === "x" || m.type === "reddit");
  const quotes = useMemo(() => [...db.hub.quotes].sort((a, b) => b.date.localeCompare(a.date)), [db.hub.quotes]);

  // отзывы
  const modelById = (k: string) => db.models.find((m) => m.id === k || m.name === k);
  const reviewModels = useMemo(() => {
    const ids = new Set<string>();
    db.models.forEach((m) => m.sentiment && ids.add(m.id));
    db.hub.reviews.forEach((r) => { const m = modelById(r.model); if (m) ids.add(m.id); });
    return [...ids].map((id) => db.models.find((m) => m.id === id)!).sort((a, b) => (b.sentiment?.score ?? 0) - (a.sentiment?.score ?? 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);
  const reviewsOf = (m: AIModel) => db.hub.reviews.filter((r) => (r.model === m.id || r.model === m.name) && (platform === "all" || r.platform === platform));

  const shr = db.hub.shrinkflation.filter((s) => shKind === "all" || s.kind === shKind).sort((a, b) => b.severity - a.severity || b.date.localeCompare(a.date));
  const cats = ["all", ...new Set(db.hub.freePicks.map((p) => p.category))];
  const picks = db.hub.freePicks.filter((p) => pickCat === "all" || p.category === pickCat);
  const show = (s: Section) => section === "all" || section === s;

  return (
    <div className="space-y-4">
      <div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">🛰 AI-Центр — оперативный центр наблюдения</h2>
            <p className="mt-0.5 text-xs text-slate-400">Данные актуальны на {fmtDate(db.meta.asOf)}. У каждой карточки есть ссылка на опубликованный источник; у цитат — отдельная пометка, что это пересказ.</p>
          </div>
          <div className="text-[11px] text-slate-500">{db.models.length} моделей · {db.companies.length} компаний · {db.hub.quotes.length} цитат · {db.hub.leaders?.length ?? 0} лидеров</div>
        </div>
        <div className="mt-3">
          <Segmented full size="sm" value={section} onChange={setSection} options={[
            { value: "all", label: "Всё" },
            { value: "models", label: "Модели" },
            { value: "reviews", label: "Отзывы" },
            { value: "free", label: "Бесплатные" },
            { value: "shrink", label: "Shrinkflation" },
            { value: "news", label: "Новости" },
            { value: "quotes", label: "Цитаты" },
            { value: "media", label: "Медиа" },
          ]} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <Stat label="Лидер (closed)" value={<span className="text-lg">{bestClosed?.name ?? "—"}</span>} sub={bestClosed ? `композит ${sc(bestClosed)!.toFixed(1)}` : ""} accent="#a78bfa" />
        <Stat label="Лидер (open)" value={<span className="text-lg">{bestOpen?.name ?? "—"}</span>} sub={bestOpen ? `композит ${sc(bestOpen)!.toFixed(1)}` : ""} accent="#34d399" />
        <Stat label="Лучшая цена/качество" value={<span className="text-lg">{value?.name ?? "—"}</span>} sub={value ? `${fmtPrice(blendedPrice(value))} blend` : ""} accent="#22d3ee" />
        <Stat label="Новостей за 7 дн." value={news7} sub={`всего ${news.length} · ${db.hub.quotes.length} цитат`} />
        <Stat label="Shrinkflation-алерты" value={alerts} accent="#fbbf24" sub={`серьёзность ≥3 из ${db.hub.shrinkflation.length}`} />
        <Stat label="Запаздывают" value={late} accent="#f87171" sub="компаний с просрочкой" />
      </div>

      {show("models") && (
        <Card title="🧩 Домены моделей" subtitle="Текст, изображения, видео, речь и музыка; мультимодальные модели учитываются отдельно, «текст» — без мультимодальности">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {DOMAIN_ORDER.map((d) => {
              const arr = db.models.filter((m) => (d === "text" ? domainOf(m) === "text" && !isMultimodal(m) : modelMatchesDomain(m, d)));
              const top = [...arr].sort((a, b) => (b.modalityBenchmarks?.index ?? composite[b.id] ?? 0) - (a.modalityBenchmarks?.index ?? composite[a.id] ?? 0))[0];
              const meta = DOMAIN_META[d];
              return (
                <div key={d} className="rounded-xl border border-white/8 bg-slate-950/50 p-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{meta.icon}</span>
                    <b className="text-sm">{meta.label}</b>
                    <span className="num ml-auto text-xs text-slate-400">{arr.length}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{arr.filter((m) => m.type === "open").length} open · {arr.filter((m) => m.type === "closed").length} closed</div>
                  {top && <button onClick={() => setDetail(top)} className="mt-1.5 block max-w-full truncate text-left text-xs font-medium text-slate-200 hover:text-indigo-300">{top.name}</button>}
                  {top?.modalityBenchmarks && <div className="mt-0.5 text-[10px] text-slate-500">Arena {top.modalityBenchmarks.arena ?? "—"} · индекс {top.modalityBenchmarks.index ?? "—"}</div>}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {show("models") && (
        <div className="grid gap-4 xl:grid-cols-3">
          <Card className="xl:col-span-2" title="📊 Сводка по моделям" subtitle="Топ по композитному индексу — клик открывает карточку">
            <div className="space-y-1.5">
              {ranked.slice(0, 10).map((m, i) => (
                <button key={m.id} onClick={() => setDetail(m)} className="grid w-full grid-cols-[22px_1fr_auto] items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-white/5 md:grid-cols-[22px_220px_1fr_auto]">
                  <span className="num text-xs text-slate-500">{i + 1}</span>
                  <div className="min-w-0"><div className="truncate text-sm font-medium text-slate-100">{m.name} {m.isSota && <span className="text-amber-400">★</span>}</div><div className="text-[11px] text-slate-400">{countryFlag(m.country)} {m.company}</div></div>
                  <div className="hidden md:block"><Meter value={sc(m)!} color={m.type === "open" ? "#10b981" : "#8b5cf6"} className="h-2" /></div>
                  <div className="flex items-center gap-2"><span className="num w-10 text-right text-sm font-bold">{sc(m)!.toFixed(1)}</span><TypeBadge type={m.type} /><span className="num hidden w-20 text-right text-[11px] text-slate-400 sm:block">{fmtPrice(m.priceIn)}/{fmtPrice(m.priceOut)}</span></div>
                </button>
              ))}
            </div>
          </Card>
          <Card title="🔮 Радар релизов" subtitle="Ближайшие ожидаемые модели" right={<span className="text-[11px] text-slate-500">см. вкладку Forecast</span>}>
            <div className="space-y-2">
              {radar.map(({ f, p }) => (
                <div key={p.pending.id} className="rounded-lg bg-white/4 p-2.5">
                  <div className="flex items-center justify-between gap-2"><span className="text-sm font-medium text-slate-100">{p.pending.name}</span><span className="num text-[11px] text-slate-400">≈ {fmtShort(p.predicted)}</span></div>
                  <div className="mt-1 flex items-center justify-between"><span className="text-[11px] text-slate-400">{countryFlag(f.company.country)} {f.company.name}</span><StatusBadge status={p.status} lateDays={p.lateDays} windowEnd={p.windowEnd} today={today} /></div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {show("reviews") && (
        <Card title="💬 Сводка отзывов сообщества (Reddit / X)" subtitle="Оценка настроения + темы обсуждений со ссылками. Ссылки на поиск открывают актуальные треды."
          right={<Segmented size="sm" value={platform} onChange={setPlatform} options={[{ value: "all", label: "Все" }, { value: "reddit", label: "Reddit" }, { value: "x", label: "X" }]} />}>
          <div className="mb-3 rounded-lg bg-amber-500/8 p-2.5 text-[11px] text-amber-200/90 ring-1 ring-amber-500/20">Оценки настроения — редакционная сводка (не опрос). Строки отзывов — пересказ тем, не дословные цитаты; нажмите «открыть», чтобы увидеть реальные посты. Добавляйте прямые ссылки на посты через JSON-импорт.</div>
          <div className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
            {reviewModels.map((m) => {
              const rv = reviewsOf(m);
              const cnt = { pos: rv.filter((r) => r.mood === "pos").length, neg: rv.filter((r) => r.mood === "neg").length, mixed: rv.filter((r) => r.mood === "mixed").length };
              if (platform !== "all" && !rv.length) return null;
              return (
                <div key={m.id} className="rounded-xl border border-white/8 bg-slate-950/50 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <button onClick={() => setDetail(m)} className="text-left"><div className="font-semibold text-slate-100 hover:text-indigo-300">{m.name}</div><div className="text-[11px] text-slate-400">{m.company}</div></button>
                    {m.sentiment && <div className="text-right"><div className="num text-2xl font-bold" style={{ color: sentimentColor(m.sentiment.score) }}>{m.sentiment.score}</div><div className="text-[10px] text-slate-500">настроение</div></div>}
                  </div>
                  {m.sentiment && <Meter value={m.sentiment.score} color={sentimentColor(m.sentiment.score)} className="my-2" />}
                  {m.sentiment?.summary && <p className="text-xs text-slate-300">{m.sentiment.summary}</p>}
                  {m.sentiment && <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]"><ul className="space-y-0.5 text-emerald-300">{m.sentiment.pros?.slice(0, 3).map((p) => <li key={p}>＋ {p}</li>)}</ul><ul className="space-y-0.5 text-red-300">{m.sentiment.cons?.slice(0, 3).map((p) => <li key={p}>－ {p}</li>)}</ul></div>}
                  {rv.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-t border-white/6 pt-2">
                      <div className="flex gap-1.5 text-[10px]"><Pill tone="emerald">+{cnt.pos}</Pill><Pill tone="amber">±{cnt.mixed}</Pill><Pill tone="red">−{cnt.neg}</Pill></div>
                      {rv.map((r) => (
                        <div key={r.id} className="flex items-start gap-2 text-[11px]">
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ background: MOOD[r.mood].c }} title={MOOD[r.mood].t} />
                          <div className="min-w-0 flex-1 text-slate-300"><span className="text-slate-500">{PLATFORM_ICON[r.platform]} {r.community} · </span>{r.text} <ExtLink href={r.url} className="text-[11px]">открыть</ExtLink></div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {show("quotes") && (
        <Card title="💬 Цитаты и заявления" subtitle={`${quotes.length} записей; «пересказ» — тезис по опубликованному тексту, дословную формулировку мы не подтверждаем; ссылка ведёт к источнику`}>
          <div className="grid gap-3 md:grid-cols-2">
            {quotes.map((q) => {
              const model = q.model ? db.models.find((m) => m.id === q.model || m.name === q.model) : undefined;
              return (
                <div key={q.id} className="rounded-xl border border-white/8 bg-slate-950/50 p-3.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                    <Pill tone={QUOTE_KIND[q.kind].tone}>{QUOTE_KIND[q.kind].t}</Pill>
                    {q.verified ? <Pill tone="emerald">подтверждено</Pill> : <Pill tone="amber">пересказ</Pill>}
                    <span>{fmtDate(q.date)}</span>
                  </div>
                  <blockquote className="mt-2 text-sm leading-relaxed text-slate-100">«{q.text}»</blockquote>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400">
                    <b className="text-slate-300">{q.person}</b>
                    {q.role && <span>· {q.role}</span>}
                    {q.company && q.company !== q.person && <span>· {q.company}</span>}
                    {model && <button onClick={() => setDetail(model)} className="text-indigo-300 hover:underline">карточка модели</button>}
                  </div>
                  {q.context && <p className="mt-1 text-[11px] text-slate-500">{q.context}</p>}
                  <div className="mt-1.5"><SourceLink url={q.url} source={q.source} /></div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        {show("free") && (
          <Card title="🆓 Где лучшие бесплатные модели сейчас" subtitle="Бесплатный доступ или открытые веса" right={<select value={pickCat} onChange={(e) => setPickCat(e.target.value)} className="max-w-[180px] rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-xs">{cats.map((c) => <option key={c} value={c}>{c === "all" ? "Все категории" : c}</option>)}</select>}>
            <div className="space-y-2.5">
              {picks.length === 0 && <Empty>Нет записей</Empty>}
              {picks.map((p) => {
                const m = modelById(p.model);
                return (
                  <div key={p.id} className="rounded-xl border border-white/8 bg-slate-950/50 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div><Pill tone="cyan">{p.category}</Pill> <button onClick={() => m && setDetail(m)} className="ml-1 font-semibold text-slate-100 hover:text-indigo-300">{p.model}</button></div>
                      {p.rating != null && <span className="text-sm text-amber-300">{"★".repeat(p.rating)}<span className="text-slate-700">{"★".repeat(5 - p.rating)}</span></span>}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-200">{p.verdict}</p>
                    <p className="mt-1 text-[11px] text-slate-400"><b className="text-slate-300">Где:</b> {p.where}</p>
                    {p.limits && <p className="text-[11px] text-slate-400"><b className="text-slate-300">Лимиты:</b> {p.limits}</p>}
                    <div className="mt-1"><SourceLink url={p.url} source={p.source} /></div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {show("shrink") && (
          <Card title="📉 AI Shrinkflation — детектор занижения" subtitle="Удорожание, урезанный доступ, завышенные бенчмарки, тихие замены, падение качества"
            right={<select value={shKind} onChange={(e) => setShKind(e.target.value as any)} className="rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-xs"><option value="all">Все типы</option>{Object.entries(SH_KIND).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>}>
            <div className="space-y-2.5">
              {shr.length === 0 && <Empty>Алертов нет</Empty>}
              {shr.map((s) => (
                <div key={s.id} className={cn("rounded-xl border p-3", s.severity >= 4 ? "border-red-500/40 bg-red-500/5" : s.severity === 3 ? "border-amber-500/30 bg-amber-500/5" : "border-white/8 bg-slate-950/50")}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span>{SH_KIND[s.kind].icon}</span><b className="text-sm text-slate-100">{s.model}</b><Pill>{SH_KIND[s.kind].label}</Pill><Pill tone={STATUS[s.status ?? "reported"].tone}>{STATUS[s.status ?? "reported"].t}</Pill>
                    <span className="ml-auto flex items-center gap-1 text-[10px] text-slate-400" title="Серьёзность">серьёзность {Array.from({ length: 5 }, (_, i) => <i key={i} className={cn("inline-block h-2 w-2 rounded-full", i < s.severity ? (s.severity >= 4 ? "bg-red-400" : "bg-amber-400") : "bg-white/10")} />)}</span>
                  </div>
                  <div className="mt-1 text-sm font-medium text-slate-100">{s.title}</div>
                  <p className="mt-0.5 text-xs text-slate-300">{s.summary}</p>
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">{fmtDate(s.date)}<SourceLink url={s.url} source={s.source} /></div>
                </div>
              ))}
              <p className="text-[11px] text-slate-500">Шкала: 5 — критическая деградация/отказ, 4 — сильное ухудшение, 3 — заметное, 1–2 — контекст. Записи со статусом «спорно» не считаются подтверждёнными.</p>
            </div>
          </Card>
        )}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {show("news") && (
          <Card title="📰 Важные новости ИИ" subtitle={`${newsF.length} из ${news.length}`}
            right={<div className="flex items-center gap-2"><select value={newsTag} onChange={(e) => setNewsTag(e.target.value)} className="max-w-[140px] rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-xs">{tags.map((t) => <option key={t} value={t}>{t === "all" ? "Все теги" : t}</option>)}</select>
              <select value={minImp} onChange={(e) => setMinImp(Number(e.target.value))} className="rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-xs">{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>важность ≥ {n}</option>)}</select></div>}>
            <div className="max-h-[640px] space-y-2 overflow-y-auto pr-1">
              {newsF.map((n) => (
                <article key={n.id} className="rounded-xl border border-white/8 bg-slate-950/50 p-3">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500"><span>{fmtDate(n.date)}</span><span className="text-amber-300">{"●".repeat(n.importance ?? 3)}<span className="text-slate-700">{"●".repeat(5 - (n.importance ?? 3))}</span></span></div>
                  <h4 className="mt-0.5 text-sm font-semibold text-slate-100">{n.title}</h4>
                  <p className="mt-0.5 text-xs text-slate-300">{n.summary}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">{n.tags?.map((t) => <button key={t} onClick={() => setNewsTag(t)} className="rounded-full bg-white/6 px-2 py-0.5 text-[10px] text-slate-300 hover:bg-white/12">#{t}</button>)}<span className="ml-auto"><SourceLink url={n.url} source={n.source} /></span></div>
                </article>
              ))}
              {newsF.length === 0 && <Empty>Нет новостей по фильтрам</Empty>}
            </div>
          </Card>
        )}
        {show("media") && (
          <div className="grid gap-4 xl:grid-cols-2">
            <Card title="🖼 Галерея" subtitle="Изображения и иллюстрации; клик открывает оригинал. Декоративные картинки не являются скриншотами лидербордов.">
              {mediaImages.length ? <div className="grid gap-3 sm:grid-cols-2">{mediaImages.map((m) => <MediaCard key={m.id} item={m} />)}</div> : <Empty>Нет изображений в базе</Empty>}
            </Card>
            <Card title="🎬 Видео и демо" subtitle="YouTube встраивается сразу в страницу (без автозапуска); если видео не грузится — откройте ссылку. Поисковые запросы не гарантируют конкретное видео.">
              {mediaVideos.length ? <div className="space-y-2.5">{mediaVideos.map((m) => <MediaCard key={m.id} item={m} />)}</div> : <Empty>Нет видео в базе</Empty>}
            </Card>
            <Card className="xl:col-span-2" title="🔗 Ссылки и лидерборды" subtitle="Авторитетные источники для проверки цифр и релизов">
              {mediaLinks.length ? <div className="grid gap-2 sm:grid-cols-2">{mediaLinks.map((m) => <MediaCard key={m.id} item={m} />)}</div> : <Empty>Нет ссылок в базе</Empty>}
            </Card>
          </div>
        )}
      </div>

      <ModelDetail model={detail} onClose={() => setDetail(null)} />
    </div>
  );
}
