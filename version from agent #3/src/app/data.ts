export const kinds = ["Текст", "Изображения", "Видео", "Аудио"];
export const feeds = [
  "Новости",
  "Медиа",
  "Доступ",
  "Заявления",
  "Отзывы",
  "Shrinkflation",
  "Люди",
  "Анонс",
  "Слух",
];
export type Row = {
  id: string;
  name: string;
  company: string;
  date: string;
  source: string;
  kind: string;
  topic?: string;
  country?: string;
  open?: boolean;
  index?: number;
  price?: number;
  output?: number;
  voices?: number;
  hour?: number;
  params?: number;
  context?: number;
  coding?: number;
  engineering?: number;
  math?: number;
  input?: string;
  info?: string;
  person?: string;
  expected?: string;
  media?: string;
  flagship?: boolean;
};
export type Patch = Partial<Row> & { id: string };
export const metrics = {
  index: "Индекс интеллекта",
  coding: "Кодинг",
  engineering: "Инженерия",
  math: "Экономика",
  context: "Контекст",
  params: "Параметры, млрд",
  price: "Вход, $ / 1M",
  output: "Выход, $ / 1M",
  voices: "Голоса",
  hour: "Распознавание, $/ч",
};
export type Metric = keyof typeof metrics;
export const leaders: Record<string, string> = {
  Liang_Wenfeng: "DeepSeek",
  Arthur_Mensch: "Mistral AI",
  Sam_Altman: "OpenAI",
  Dario_Amodei: "Anthropic",
  Demis_Hassabis: "Google",
  Mark_Zuckerberg: "Meta",
  Elon_Musk: "xAI",
};
export const notes: Row[] = [
  [
    "Отзывы",
    "OpenAI",
    "2025-12-12",
    "GPT-5.2 · @amritwt",
    "«grabs context from codebase pretty well» — автор отмечает работу с контекстом проекта, но для кода предпочитает Opus 4.5 из-за скорости. Это личный опыт.",
    "https://x.com/amritwt/status/1999517951771484222",
  ],
  [
    "Shrinkflation",
    "Anthropic",
    "2026-04-23",
    "Claude Code · снижение качества",
    "Компания подтвердила три проблемы: изменение глубины рассуждения, сброс истории размышлений и слишком краткие ответы. Затронуты Opus 4.6, 4.7 и Sonnet 4.6. Исправлено к 20 апреля. API не пострадал.",
    "https://www.anthropic.com/engineering/april-23-postmortem",
  ],
  [
    "Отзывы",
    "Anthropic",
    "2026-04-16",
    "Claude Opus 4.7 · оценка Vercel",
    "«Claude Opus 4.7 is a solid upgrade with no regressions for Vercel.» Отзыв партнёра в пресс-релизе компании, не независимое исследование.",
    "https://www.anthropic.com/news/claude-opus-4-7",
  ],
  [
    "Люди",
    "Anthropic",
    "2026-11-30",
    "We Must Pace the Frontier · часть II",
    "Дарио Амодеи обсуждает регулирование передовых моделей и усиление требований к разработчикам.",
    "https://www.darioamodei.com/post/we-must-pace-the-frontier-part-2",
    "Dario_Amodei",
  ],
  [
    "Люди",
    "OpenAI",
    "2025-12-18",
    "Запуск GPT-5.2-Codex",
    "Сэм Альтман рассказал о специализации модели на агентном программировании и задачах в терминале. Ссылка на анонс команды.",
    "https://x.com/OpenAIDevs/status/2001723687373017313",
    "Sam_Altman",
  ],
  [
    "Люди",
    "Google",
    "2025-07-23",
    "Интервью · моделирование реальности",
    "Демис Хассабис о построении моделей мира, физике, играх и будущем ИИ. Видео и стенограмма Lex Fridman Podcast.",
    "https://lexfridman.com/demis-hassabis-2-transcript/",
    "Demis_Hassabis",
  ],
  [
    "Люди",
    "Meta",
    "2023-09-28",
    "Интервью · цифровое присутствие",
    "Марк Цукерберг демонстрирует фотореалистичные аватары и обсуждает будущее коммуникаций.",
    "https://lexfridman.com/mark-zuckerberg-3-transcript/",
    "Mark_Zuckerberg",
  ],
  [
    "Люди",
    "xAI",
    "2023-11-10",
    "Интервью · Grok и будущее ИИ",
    "Илон Маск о разработке Grok, рисках ИИ и технологиях SpaceX.",
    "https://lexfridman.com/elon-musk-4-transcript/",
    "Elon_Musk",
  ],
].map(([kind, company, date, name, info, source, person], i) => ({
  id: "article" + i,
  kind,
  company,
  date,
  name,
  info,
  source,
  person,
}));
export const prompt = `Обнови AI Command. Верни только JSON-массив записей. Проверяй первоисточники, исключи дубли и неподтвержденные цифры. Новая запись: id (постоянный уникальный slug, для OpenRouter provider/model), name, company, source (https), date (YYYY-MM-DD UTC), kind (${[...kinds, ...feeds].join(", ")}), info (краткая сводка по-русски). Для событий указывай topic (Текст, Изображения, Видео или Аудио). Для модели обязательно open (boolean, открытые веса); дополнительно country по-русски, context в токенах, params в млрд, voices (число голосов), hour (USD за час распознавания речи), price и output USD за миллион входных и выходных токенов, index, coding, engineering, math (только индексы Artificial Analysis Intelligence, Coding Agent, Engineering, Economics соответственно), flagship boolean. Для Анонс и Слух: expected (YYYY-MM-DD), не путай слух и подтверждение. Для Люди: person (${Object.keys(leaders).join(", ")}), media (https). Для Отзывы дай цитату, автора, модель и ссылку X или Reddit. Для обновления: только id и изменяемые поля. Пример: [{"id":"openai/gpt-5.2","info":"Краткая сводка"}].`;
export function merge(base: Row[], patch: Patch[]) {
  const map = new Map(base.map((r) => [r.id, r]));
  for (const p of patch) map.set(p.id, { ...map.get(p.id), ...p } as Row);
  return [...map.values()];
}
export function check(base: Row[], value: unknown): Patch[] {
  if (!Array.isArray(value) || !value.length || value.length > 800)
    throw Error("Нужен непустой JSON-массив до 800 записей");
  const keys = new Set();
  for (const p of value) {
    if (
      !p ||
      typeof p.id !== "string" ||
      !/^[-\w./:~+@]{1,160}$/.test(p.id) ||
      keys.has(p.id) ||
      Object.keys(p).length < 2
    )
      throw Error("Некорректный или повторный id: " + p?.id);
    keys.add(p.id);
    for (const [k, v] of Object.entries(p)) {
      const valid = Object.hasOwn(metrics, k)
        ? typeof v === "number" && Number.isFinite(v) && v >= 0
        : ["open", "flagship"].includes(k)
          ? typeof v === "boolean"
          : typeof v === "string" &&
            v.trim() &&
            v.length <= 4000 &&
            (["source", "media"].includes(k)
              ? /^https:\/\/[^\s]+$/i.test(v) && URL.canParse(v)
              : ["date", "expected"].includes(k)
                ? /^\d{4}-\d\d-\d\d$/.test(v) &&
                  !isNaN(Date.parse(v)) &&
                  new Date(v).toISOString().startsWith(v)
                : [
                    "id",
                    "company",
                    "country",
                    "name",
                    "kind",
                    "info",
                    "person",
                    "input",
                    "topic",
                  ].includes(k));
      if (!valid) throw Error(`${p.id}: проверьте ${k}`);
    }
    const r = { ...base.find((x) => x.id === p.id), ...p };
    if (
      (r.topic && !kinds.includes(r.topic)) ||
      !r.name ||
      !r.company ||
      !r.source ||
      !r.date ||
      (!feeds.includes(r.kind) &&
        (!kinds.includes(r.kind) || typeof r.open !== "boolean"))
    )
      throw Error(p.id + ": не заполнены обязательные поля (см. AI-шаблон)");
  }
  return value;
}
export const day = 86400000;
export function forecast(rows: Row[], signals: Row[], now: number) {
  const dates = [...new Set(rows.map((x) => Date.parse(x.date)))].sort(
    (a, b) => b - a,
  );
  const gaps = dates.slice(1).map((t, i) => (dates[i] - t) / day);
  const median = (a: number[]) =>
    [...a].sort((a, b) => a - b)[Math.floor(a.length / 2)];
  const signal = signals
    .filter((x) => x.expected && Date.parse(x.date) >= dates[0])
    .sort((a, b) =>
      a.kind === b.kind
        ? b.date.localeCompare(a.date)
        : a.kind === "Анонс"
          ? -1
          : 1,
    )[0];
  let center = gaps.length
    ? dates[0] +
      Math.round(0.7 * median(gaps.slice(0, 4)) + 0.3 * median(gaps)) * day
    : 0;
  if (signal) {
    const t = Date.parse(signal.expected!);
    center =
      signal.kind === "Анонс" || !center
        ? t
        : Math.round((0.75 * center + 0.25 * t) / day) * day;
  }
  const width =
    signal?.kind === "Анонс"
      ? 0
      : Math.max(3, Math.round(((center - dates[0]) / day) * 0.25)) * day;
  return {
    center,
    start: center - width,
    end: center + width,
    late: center ? Math.max(0, Math.floor((now - center - width) / day)) : 0,
    gaps,
    signal,
  };
}
export function related(r: Row, mode: string) {
  if (mode === "Все") return true;
  if (kinds.includes(r.kind)) return r.kind === mode;
  if (r.topic) return r.topic === mode;
  const t = r.name + " " + (r.info || "");
  const video = /видео|sora|veo\b|video|seedance|runway|kling|flow\b/i.test(t),
    audio =
      /музык|голос|реч[ьи]|audio|voice|звук|suno|lyria|duplex|live\b|elevenlabs|transcription|аудио/i.test(
        t,
      ),
    image = /изображ|картин|image|фото|flux|midjourney|diffusion/i.test(t);
  return mode === "Видео"
    ? video
    : mode === "Аудио"
      ? audio
      : mode === "Изображения"
        ? image
        : !(image || audio || video) ||
          /текст|кодинг|coding|reasoning/i.test(t);
}
