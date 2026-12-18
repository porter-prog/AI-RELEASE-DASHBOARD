import { useStore } from "../lib/store";
import { BENCHES, benchMaxes, countryFlag, countryName, DOMAIN_META, domainOf, fmtCtx, fmtDate, fmtParams, fmtPrice, fmtUnitPrice, isMultimodal } from "../lib/util";
import type { AIModel } from "../types";
import { ExtLink, Meter, Modal, Pill, TypeBadge, sentimentColor, SourceLink } from "./ui";

const MOOD = { pos: { t: "Позитив", tone: "emerald" }, neg: { t: "Негатив", tone: "red" }, mixed: { t: "Смешанно", tone: "amber" } } as const;

export function ModelDetail({ model, onClose }: { model: AIModel | null; onClose: () => void }) {
  const { db, composite, addToDesk, desk } = useStore();
  const maxes = benchMaxes(db.models);
  if (!model) return <Modal open={false} onClose={onClose}>{null}</Modal>;
  const reviews = db.hub.reviews.filter((r) => r.model === model.id || r.model === model.name);
  const news = db.hub.news.filter((n) => n.models?.includes(model.id));
  const shr = db.hub.shrinkflation.filter((s) => s.model.toLowerCase().includes(model.name.toLowerCase().split(" (")[0]));
  const comp = composite[model.id];
  const dom = domainOf(model) === "text" && isMultimodal(model) ? "multimodal" : domainOf(model);

  return (
    <Modal open={!!model} onClose={onClose} wide>
      <div className="p-6">
        <div className="flex flex-wrap items-start gap-3 pr-8">
          <div>
            <h2 className="text-xl font-bold text-white">{model.name}</h2>
            <p className="mt-1 text-sm text-slate-400">
              {model.company} · {countryFlag(model.country)} {countryName(model.country)} · {fmtDate(model.releaseDate)}
              {model.dateApprox && <span className="text-amber-300"> (дата приблизительная)</span>}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <TypeBadge type={model.type} />
            {model.domain && <Pill tone="cyan">{DOMAIN_META[model.domain].icon} {DOMAIN_META[model.domain].label}</Pill>}
            {!model.domain && isMultimodal(model) && <Pill tone="indigo">мультимодальные</Pill>}
            {model.isSota && <Pill tone="amber">★ SOTA</Pill>}
            {model.freeTier && <Pill tone="cyan">Есть бесплатный доступ</Pill>}
            {model.tier && <Pill>{model.tier}</Pill>}
          </div>
          <button onClick={() => addToDesk(model.id)} disabled={desk.includes(model.id)}
            className="ml-auto rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-400 disabled:opacity-40">
            {desk.includes(model.id) ? "На столе" : "+ На стол сравнения"}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            ["Параметры", fmtParams(model.params) + (model.activeParams ? ` (акт. ${fmtParams(model.activeParams)})` : "")],
            ["Контекст", fmtCtx(model.context)],
            ["Цена in / out", `${fmtPrice(model.priceIn)} / ${fmtPrice(model.priceOut)}`],
            ["Цена/ед.", fmtUnitPrice(model)],
            ["Домен", DOMAIN_META[dom].label],
            ["Композит", comp != null ? comp.toFixed(1) : "—"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/4 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">{k}</div>
              <div className="num mt-0.5 text-sm font-semibold text-slate-100">{v}</div>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Бенчмарки</h4>
            <div className="space-y-2.5">
              {BENCHES.map((b) => {
                const v = model.benchmarks?.[b.key];
                return (
                  <div key={b.key} title={b.hint}>
                    <div className="flex justify-between text-xs"><span className="text-slate-300">{b.label}</span><span className="num font-semibold text-slate-100">{v ?? "—"}</span></div>
                    {typeof v === "number" ? <Meter value={v - b.min} max={(maxes[b.key] || 100) - b.min} color={model.type === "open" ? "#10b981" : "#8b5cf6"} className="mt-1" /> : <div className="mt-1 h-1.5 rounded-full bg-white/5" />}
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] text-slate-500">Полоса — доля от лучшего значения в базе. Большинство цифр — self-reported, сверяйте с источником.</p>
          </div>
          {model.modalityBenchmarks && (
            <div className="rounded-xl bg-white/4 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Лидерборд домена</div>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs">
                {model.modalityBenchmarks.arena != null && <div>Arena Elo <b className="num text-base text-slate-100">{model.modalityBenchmarks.arena}</b></div>}
                {model.modalityBenchmarks.index != null && <div>Индекс <b className="num text-base text-slate-100">{model.modalityBenchmarks.index}</b></div>}
                {model.modalityBenchmarks.leaderboard && <div className="text-slate-400">{model.modalityBenchmarks.leaderboard}</div>}
              </div>
              <p className="mt-1 text-[10px] text-slate-500">Не сравнивайте Elo разных доменов: текстовые и видео-/изображенческие лидерборды — разные шкалы.</p>
            </div>
          )}
          <div className="space-y-4">
            <div>
              <div className="flex flex-wrap gap-1.5 text-xs text-slate-300">
                <span className="text-slate-400">Лицензия:</span> {model.license ?? "—"}
              </div>
              {model.modalities && <div className="mt-1.5 flex flex-wrap gap-1">{model.modalities.map((m) => <Pill key={m}>{m}</Pill>)}</div>}
              {model.notes && <p className="mt-3 rounded-lg bg-amber-500/10 p-2.5 text-xs text-amber-200 ring-1 ring-amber-500/20">{model.notes}</p>}
            </div>
            {model.sentiment && (
              <div className="rounded-xl bg-white/4 p-3">
                <div className="flex items-center justify-between text-xs"><span className="text-slate-400">Настроение сообщества</span>
                  <span className="num text-lg font-bold" style={{ color: sentimentColor(model.sentiment.score) }}>{model.sentiment.score}</span></div>
                <Meter value={model.sentiment.score} color={sentimentColor(model.sentiment.score)} className="my-2" />
                {model.sentiment.summary && <p className="text-xs text-slate-300">{model.sentiment.summary}</p>}
                <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
                  <ul className="space-y-1 text-emerald-300">{model.sentiment.pros?.map((p) => <li key={p}>＋ {p}</li>)}</ul>
                  <ul className="space-y-1 text-red-300">{model.sentiment.cons?.map((p) => <li key={p}>－ {p}</li>)}</ul>
                </div>
                {model.sentiment.basis && <p className="mt-2 text-[10px] text-slate-500">{model.sentiment.basis}</p>}
              </div>
            )}
          </div>
        </div>

        {reviews.length > 0 && (
          <div className="mt-5">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Обсуждения (Reddit / X)</h4>
            <div className="space-y-2">
              {reviews.map((r) => (
                <div key={r.id} className="flex flex-wrap items-start gap-2 rounded-lg bg-white/4 p-2.5 text-xs">
                  <Pill tone={MOOD[r.mood].tone}>{MOOD[r.mood].t}</Pill>
                  <span className="text-slate-400">{r.community}</span>
                  <span className="min-w-0 flex-1 text-slate-200">{r.text}</span>
                  <ExtLink href={r.url}>открыть</ExtLink>
                </div>
              ))}
            </div>
          </div>
        )}
        {shr.length > 0 && (
          <div className="mt-5">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-300">AI Shrinkflation</h4>
            {shr.map((s) => (
              <div key={s.id} className="mb-2 rounded-lg bg-amber-500/8 p-2.5 text-xs ring-1 ring-amber-500/20"><b>{s.title}</b> — {s.summary} <SourceLink url={s.url} source={s.source} /></div>
            ))}
          </div>
        )}
        {news.length > 0 && (
          <div className="mt-5">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Новости</h4>
            {news.map((n) => <div key={n.id} className="mb-1 text-xs text-slate-300">{fmtDate(n.date)} — <ExtLink href={n.url}>{n.title}</ExtLink></div>)}
          </div>
        )}
        {model.links && model.links.length > 0 && (
          <div className="mt-5">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Источники</h4>
            <div className="flex flex-col gap-1 text-xs">
              {model.links.map((l) => <div key={l.url}><ExtLink href={l.url}>{l.title}</ExtLink>{l.source && <span className="text-slate-500"> · {l.source}</span>}</div>)}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
