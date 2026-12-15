import { useMemo, useRef, useState } from "react";
import { applyDiff, buildDiff, COLLECTIONS, defaultSelection, parseImport, type DiffEntry, type ParsedImport, type Selection } from "../lib/merge";
import { buildAgentInstruction, buildPrompt, EXAMPLE_JSON } from "../lib/prompt";
import { useStore } from "../lib/store";
import { copyText, fmtDate, toISO } from "../lib/util";
import type { Collection } from "../types";
import { cn } from "../utils/cn";
import { Card, Pill, Segmented } from "./ui";

const short = (v: unknown) => {
  const s = typeof v === "string" ? v : JSON.stringify(v);
  if (s === undefined) return "∅";
  return s.length > 90 ? s.slice(0, 90) + "…" : s;
};

export function DataTab() {
  const { db, reset, modified, today } = useStore();
  const [mode, setMode] = useState<"import" | "prompt" | "agent" | "export">("import");

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-white">🗂 Данные & ИИ</h2>
        <p className="text-xs text-slate-400">Обновляйте базу JSON-шаблоном: новые записи добавляются, существующие (по id) обновляются выборочно. Данные пользователя хранятся в браузере (localStorage). Источник: {modified ? <Pill tone="amber">ваша база (импорт)</Pill> : <Pill tone="slate">встроенный сид</Pill>} · актуальность {fmtDate(db.meta.asOf)}</p>
      </div>
      <Segmented value={mode} onChange={setMode} options={[{ value: "import", label: "⬆ Импорт JSON" }, { value: "prompt", label: "🤖 ИИ-промпт (шаблон)" }, { value: "agent", label: "✏️ Прямая правка ИИ" }, { value: "export", label: "⬇ Экспорт / сброс" }]} />

      {mode === "import" && <ImportPanel />}
      {mode === "prompt" && <PromptPanel todayISO={toISO(today)} />}
      {mode === "agent" && (
        <Card title="Попросить ИИ-агента отредактировать данные напрямую" subtitle="Если проект открыт у ИИ-ассистента (как этот) — достаточно сказать, что обновить.">
          <div className="space-y-3 text-sm text-slate-300">
            <p>Скажите, например: <i className="text-slate-100">«Добавь Grok 4.8 в базу: вышел 18 декабря, бенчмарки … и обнови прогноз для xAI»</i>. ИИ изменит файлы данных проекта и пересоберёт сайт.</p>
            <CopyBlock text={buildAgentInstruction()} label="Скопировать инструкцию для ИИ-агента" />
            <p className="text-xs text-slate-400">Файлы данных: <code>src/data/seedModels.ts</code>, <code>seedForecast.ts</code>, <code>seedHub.ts</code>. Если вы раньше делали импорт в браузере, нажмите «Сбросить к сиду» во вкладке «Экспорт / сброс», чтобы увидеть правки файлов.</p>
          </div>
        </Card>
      )}
      {mode === "export" && (
        <Card title="Экспорт и сброс">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              {COLLECTIONS.map((c) => <div key={c.key} className="rounded-lg bg-white/4 p-2.5"><div className="text-slate-400">{c.label}</div><div className="num text-lg font-bold">{c.key === "models" ? db.models.length : c.key === "companies" ? db.companies.length : c.key === "pending" ? db.pending.length : db.hub[c.key as keyof typeof db.hub].length}</div></div>)}
            </div>
            <CopyBlock text={JSON.stringify(db, null, 2)} label="Копировать всю базу как JSON" download="ai-dashboard-db.json" rows={10} />
            <button onClick={() => { if (confirm("Сбросить все импортированные данные и вернуться к встроенному сиду?")) reset(); }} className="rounded-lg bg-red-500/80 px-4 py-2 text-sm font-semibold hover:bg-red-500">Сбросить к сиду</button>
          </div>
        </Card>
      )}
    </div>
  );
}

function CopyBlock({ text, label, download, rows = 8 }: { text: string; label: string; download?: string; rows?: number }) {
  const [ok, setOk] = useState(false);
  return (
    <div>
      <textarea readOnly value={text} rows={rows} className="w-full rounded-lg border border-white/10 bg-slate-950 p-3 font-mono text-[11px] text-slate-300" />
      <div className="mt-2 flex gap-2">
        <button onClick={async () => { setOk(await copyText(text)); setTimeout(() => setOk(false), 1800); }} className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold hover:bg-indigo-400">{ok ? "✓ Скопировано" : label}</button>
        {download && <button onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.download = download; a.click(); }} className="rounded-lg bg-white/8 px-4 py-2 text-sm hover:bg-white/14">Скачать файл</button>}
      </div>
    </div>
  );
}

function PromptPanel({ todayISO }: { todayISO: string }) {
  const { db } = useStore();
  const [scope, setScope] = useState<Collection[]>(["models", "pending", "companies", "news", "shrinkflation", "reviews", "quotes", "media", "leaders"]);
  const [task, setTask] = useState("");
  const [ids, setIds] = useState(true);
  const [full, setFull] = useState(false);
  const prompt = useMemo(() => buildPrompt(db, { scope, task, includeIds: ids, includeFull: full, today: todayISO }), [db, scope, task, ids, full, todayISO]);
  const toggle = (c: Collection) => setScope((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));
  const presets: { label: string; scope: Collection[]; task: string }[] = [
    { label: "Полный апдейт", scope: ["models", "pending", "companies", "news", "shrinkflation", "reviews", "freePicks", "media", "quotes", "leaders"], task: "" },
    { label: "Только новые релизы", scope: ["models", "companies", "news"], task: "Найди все ИИ-модели, выпущенные после последней даты в моей базе, с ценами, параметрами и бенчмарками." },
    { label: "Слухи и прогнозы", scope: ["pending", "companies"], task: "Обнови список невышедших моделей: подтверждения компаний, утечки, рынки предсказаний (Polymarket), инсайды СМИ. Отметь вышедшие." },
    { label: "Отзывы Reddit/X", scope: ["reviews", "media"], task: "Найди свежие обсуждения топ-моделей на Reddit и X с прямыми ссылками на посты и оцени настроение." },
    { label: "Цитаты", scope: ["quotes"], task: "Найди новые публичные заявления и аналитические цитаты о моделях; для пересказа отмечай verified=false и дай ссылку." },
    { label: "Лидеры", scope: ["leaders"], task: "Найди свежие публичные события руководителей AI-компаний (интервью, анонсы, статьи) за последние 2–4 недели; для каждого — ссылка и короткий пересказ." },
    { label: "Shrinkflation", scope: ["shrinkflation"], task: "Найди подтверждённые случаи ухудшения качества моделей, урезания лимитов, повышения цен, расхождения бенчмарков (self-reported vs независимые)." },
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="1. Настройте промпт" subtitle="Скопируйте результат и отправьте любому ИИ с веб-поиском (ChatGPT, Claude, Gemini, Perplexity…)">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">{presets.map((p) => <button key={p.label} onClick={() => { setScope(p.scope); setTask(p.task); }} className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs text-indigo-200 hover:bg-indigo-500/30">{p.label}</button>)}</div>
          <div className="grid grid-cols-2 gap-1.5">
            {COLLECTIONS.map((c) => <label key={c.key} className={cn("flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs", scope.includes(c.key) ? "border-indigo-400/50 bg-indigo-500/10" : "border-white/8")}><input type="checkbox" className="accent-indigo-500" checked={scope.includes(c.key)} onChange={() => toggle(c.key)} />{c.label}</label>)}
          </div>
          <textarea value={task} onChange={(e) => setTask(e.target.value)} rows={4} placeholder="Что именно обновить? (необязательно) — например: «Добавь Grok 4.8 и обнови прогноз xAI»" className="w-full rounded-lg border border-white/10 bg-slate-950 p-2.5 text-sm placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none" />
          <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300"><input type="checkbox" className="accent-indigo-500" checked={ids} onChange={(e) => setIds(e.target.checked)} />Приложить список существующих id (для корректного обновления)</label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300"><input type="checkbox" className="accent-indigo-500" checked={full} onChange={(e) => setFull(e.target.checked)} />Приложить текущие данные целиком (длинный промпт, но ИИ сверит значения)</label>
          <div className="rounded-lg bg-white/4 p-2.5 text-[11px] text-slate-400">Затем вставьте ответ ИИ во вкладке «Импорт JSON» — вы увидите, что новое и что изменилось, и выберете, что применить.</div>
        </div>
      </Card>
      <Card title="2. Готовый промпт" subtitle={`${prompt.length.toLocaleString("ru-RU")} символов`}>
        <CopyBlock text={prompt} label="Скопировать промпт" rows={22} download="ai-update-prompt.md" />
      </Card>
      <Card className="lg:col-span-2" title="Пример корректного JSON" subtitle="Именно в таком формате ИИ должен вернуть ответ">
        <CopyBlock text={EXAMPLE_JSON} label="Копировать пример" rows={12} />
      </Card>
    </div>
  );
}

function ImportPanel() {
  const { db, setDB } = useStore();
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<ParsedImport | null>(null);
  const [diff, setDiff] = useState<DiffEntry[]>([]);
  const [sel, setSel] = useState<Selection>({});
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [showSame, setShowSame] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const analyze = (src = text) => {
    setMsg("");
    try {
      const p = parseImport(src);
      const d = buildDiff(db, p);
      setParsed(p); setDiff(d); setSel(defaultSelection(d)); setError("");
      setOpen(new Set());
    } catch (e: any) {
      setError("Ошибка JSON: " + (e?.message ?? e)); setParsed(null); setDiff([]);
    }
  };

  const counts = {
    new: diff.filter((d) => d.status === "new").length,
    upd: diff.filter((d) => d.status === "update").length,
    same: diff.filter((d) => d.status === "same").length,
  };
  const selected = Object.values(sel).filter((s) => s.include).length;

  const bulk = (fn: (d: DiffEntry) => boolean) => {
    const n: Selection = {};
    for (const d of diff) if (d.status !== "same") n[d.key] = { include: fn(d), fields: Object.fromEntries(d.changes.map((c) => [c.path, fn(d)])) };
    setSel(n);
  };

  const apply = () => {
    const r = applyDiff(db, diff, sel, parsed?.meta);
    setDB(r.db);
    setMsg(`Готово: добавлено ${r.added}, обновлено ${r.updated}.`);
    setDiff([]); setParsed(null); setText("");
  };

  const colLabel = (c: Collection) => COLLECTIONS.find((x) => x.key === c)?.label ?? c;
  const groups = COLLECTIONS.map((c) => ({ c, items: diff.filter((d) => d.coll === c.key && (showSame || d.status !== "same")) })).filter((g) => g.items.length);

  return (
    <div className="space-y-4">
      <Card title="1. Вставьте JSON" subtitle="Принимается любое подмножество разделов: models, companies, pending, hub.news / shrinkflation / freePicks / reviews / media">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={9} placeholder='{ "schemaVersion": 1, "models": [ ... ] }' className="w-full rounded-lg border border-white/10 bg-slate-950 p-3 font-mono text-xs text-slate-200 placeholder:text-slate-600 focus:border-indigo-400 focus:outline-none" />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button onClick={() => analyze()} disabled={!text.trim()} className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold hover:bg-indigo-400 disabled:opacity-40">Проанализировать</button>
          <button onClick={() => fileRef.current?.click()} className="rounded-lg bg-white/8 px-4 py-2 text-sm hover:bg-white/14">Загрузить .json</button>
          <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const t = await f.text(); setText(t); analyze(t); } e.target.value = ""; }} />
          <button onClick={() => { setText(EXAMPLE_JSON); }} className="rounded-lg bg-white/8 px-4 py-2 text-sm hover:bg-white/14">Вставить пример</button>
        </div>
        {error && <p className="mt-2 rounded-lg bg-red-500/10 p-2.5 text-xs text-red-300 ring-1 ring-red-500/30">{error}</p>}
        {msg && <p className="mt-2 rounded-lg bg-emerald-500/10 p-2.5 text-xs text-emerald-300 ring-1 ring-emerald-500/30">{msg}</p>}
      </Card>

      {parsed && (
        <Card title="2. Выберите, что применить" subtitle="Галочка у записи — применять; раскройте обновлённую запись, чтобы выбрать конкретные поля (старое → новое).">
          {parsed.warnings.length > 0 && <ul className="mb-3 space-y-1 rounded-lg bg-amber-500/10 p-2.5 text-xs text-amber-200 ring-1 ring-amber-500/30">{parsed.warnings.map((w, i) => <li key={i}>⚠ {w}</li>)}</ul>}
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <Pill tone="emerald">новых: {counts.new}</Pill><Pill tone="amber">с изменениями: {counts.upd}</Pill><Pill>без изменений: {counts.same}</Pill>
            <span className="mx-1 text-slate-600">|</span>
            <button onClick={() => bulk(() => true)} className="rounded-md bg-white/8 px-2 py-1 hover:bg-white/14">Выбрать всё</button>
            <button onClick={() => bulk((d) => d.status === "new")} className="rounded-md bg-white/8 px-2 py-1 hover:bg-white/14">Только новые</button>
            <button onClick={() => bulk((d) => d.status === "update")} className="rounded-md bg-white/8 px-2 py-1 hover:bg-white/14">Только обновления</button>
            <button onClick={() => bulk(() => false)} className="rounded-md bg-white/8 px-2 py-1 hover:bg-white/14">Снять всё</button>
            <label className="ml-auto flex cursor-pointer items-center gap-1 text-slate-400"><input type="checkbox" className="accent-indigo-500" checked={showSame} onChange={(e) => setShowSame(e.target.checked)} />показывать без изменений</label>
          </div>

          <div className="space-y-4">
            {groups.map(({ c, items }) => (
              <div key={c.key}>
                <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">{colLabel(c.key)} · {items.length}</h4>
                <div className="space-y-1.5">
                  {items.map((d) => {
                    const s = sel[d.key];
                    const isOpen = open.has(d.key);
                    return (
                      <div key={d.key} className={cn("rounded-lg border p-2.5", d.status === "same" ? "border-white/5 opacity-50" : s?.include ? "border-indigo-400/40 bg-indigo-500/5" : "border-white/8")}>
                        <div className="flex items-center gap-2 text-sm">
                          {d.status !== "same" && <input type="checkbox" className="accent-indigo-500" checked={!!s?.include} onChange={(e) => setSel((p) => ({ ...p, [d.key]: { ...p[d.key], include: e.target.checked, fields: Object.fromEntries(d.changes.map((ch) => [ch.path, e.target.checked])) } }))} />}
                          <span className="font-medium text-slate-100">{d.label}</span>
                          <span className="text-[11px] text-slate-500">{d.id}</span>
                          {d.status === "new" && <Pill tone="emerald">новая</Pill>}
                          {d.status === "update" && <Pill tone="amber">{d.changes.length} изм.</Pill>}
                          {d.status === "same" && <Pill>без изменений</Pill>}
                          {d.status !== "same" && <button onClick={() => setOpen((o) => { const n = new Set(o); n.has(d.key) ? n.delete(d.key) : n.add(d.key); return n; })} className="ml-auto text-xs text-indigo-300 hover:underline">{isOpen ? "скрыть" : "детали"}</button>}
                        </div>
                        {isOpen && d.status === "update" && (
                          <div className="mt-2 space-y-1 border-t border-white/6 pt-2">
                            {d.changes.map((ch) => (
                              <label key={ch.path} className="flex cursor-pointer items-start gap-2 text-[11px]">
                                <input type="checkbox" className="mt-0.5 accent-indigo-500" checked={!!s?.fields[ch.path]} onChange={(e) => setSel((p) => { const cur = p[d.key] ?? { include: true, fields: {} }; const fields = { ...cur.fields, [ch.path]: e.target.checked }; return { ...p, [d.key]: { include: Object.values(fields).some(Boolean), fields } }; })} />
                                <span className="w-36 shrink-0 font-mono text-slate-300">{ch.path}</span>
                                {ch.kind === "array-add" ? <span className="text-emerald-300">+ {ch.addCount} элемент(ов): {short(ch.to)}</span> : <span className="min-w-0 break-words"><span className="text-red-300/80 line-through">{short(ch.from)}</span> <span className="text-slate-500">→</span> <span className="text-emerald-300">{short(ch.to)}</span></span>}
                              </label>
                            ))}
                          </div>
                        )}
                        {isOpen && d.status === "new" && <pre className="mt-2 max-h-40 overflow-auto rounded bg-slate-950 p-2 text-[10px] text-slate-400">{JSON.stringify(d.incoming, null, 1)}</pre>}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {groups.length === 0 && <p className="text-sm text-slate-400">Нет изменений — база уже содержит эти данные.</p>}
          </div>

          <div className="mt-4 flex items-center gap-3 border-t border-white/8 pt-3">
            <button onClick={apply} disabled={!selected} className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40">Применить выбранное ({selected})</button>
            <button onClick={() => { setParsed(null); setDiff([]); }} className="rounded-lg bg-white/8 px-4 py-2 text-sm hover:bg-white/14">Отмена</button>
            <span className="text-[11px] text-slate-500">Массивы (history, signals, links) дополняются, а не заменяются. Удаление записей не выполняется.</span>
          </div>
        </Card>
      )}
    </div>
  );
}
