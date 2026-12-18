import type { Collection, DB } from "../types";

export const SCHEMA_DOC = `{
  "schemaVersion": 1,
  "meta": { "asOf": "YYYY-MM-DD", "note": "что обновлено", "sources": ["домен1", "домен2"] },

  "models": [{
    "id": "kebab-case-уникальный-id",
    "name": "Claude Fable 5.2",
    "company": "Anthropic",
    "country": "US",                      // ISO-2: US, CN, FR, GB, KR, JP, AE, CA ...
    "releaseDate": "2026-11-09",          // YYYY-MM-DD
    "dateApprox": false,                  // true если дата неточная
    "type": "closed",                     // "open" (открытые веса) | "closed"
    "tier": "flagship",                   // flagship | balanced | fast | specialized
    "params": 2800,                       // млрд параметров всего, null если неизвестно
    "activeParams": 104,                  // млрд активных (MoE) или null
    "context": 1000,                      // тыс. токенов
    "priceIn": 8, "priceOut": 40,         // $ за 1M токенов, null если нет
    "license": "MIT | Proprietary | ...",
    "freeTier": false,                    // есть бесплатный доступ (чат/API)
    "isSota": false,                      // была SOTA на момент/сейчас
    "modalities": ["text", "image"],
    "benchmarks": {                       // только то, что нашли в источниках; остальное опустить
      "aaIndex": 64.8,                    // Artificial Analysis Intelligence Index (текущая версия)
      "gpqa": 94.2, "hle": 70.0, "terminalBench": 65.7, "deepswe": 75.5, "osworld": 79.6, "arena": 1759
    },
    "sentiment": { "score": 0-100, "pros": ["..."], "cons": ["..."], "summary": "...", "basis": "откуда оценка" },
    "notes": "важные оговорки (self-reported, API-only и т.д.)",
    "links": [{ "title": "...", "url": "https://...", "source": "домен" }]
  }],

  "companies": [{
    "id": "openai", "name": "OpenAI", "country": "US", "color": "#10b981",
    "history": [ { "name": "GPT-6.3 Astra", "date": "2026-12-11", "sota": true, "major": true, "approx": false } ]
    // major=false для мелких релизов (Mini/Flash/обновления) — они не влияют на интервалы прогноза
  }],

  "pending": [{                           // НЕвышедшие модели (Forecast)
    "id": "grok-4-8", "company": "xai",   // company = id компании
    "name": "Grok 4.8",
    "status": "testing",                  // confirmed | testing | leaked | rumor | training
    "sotaPotential": false,
    "summary": "что известно",
    "signals": [{
      "kind": "official",                 // official | insider | leak | market | rumor
      "text": "что именно сказано/найдено",
      "date": "2026-11-17",               // когда сигнал появился
      "expected": "2026-12-31",           // на какую дату релиза указывает (если указывает)
      "confidence": 0.5,                  // 0..1 надёжность источника
      "url": "https://...", "source": "домен"
    }]
  }],

  "hub": {
    "news": [{ "id": "n-...", "date": "YYYY-MM-DD", "title": "", "summary": "", "tags": ["релиз"], "importance": 1-5, "url": "https://...", "source": "домен", "models": ["id модели"] }],
    "shrinkflation": [{ "id": "s-...", "model": "название", "kind": "quality|price|limits|benchmark-gap|deprecation|hallucination", "severity": 1-5, "date": "YYYY-MM-DD", "title": "", "summary": "", "status": "confirmed|reported|disputed", "url": "https://...", "source": "домен" }],
    "freePicks": [{ "id": "f-...", "category": "Чат|Код|Локально|Ризонинг", "model": "", "where": "где использовать", "limits": "лимиты", "verdict": "вывод", "rating": 1-5, "url": "https://...", "source": "" }],
    "reviews": [{ "id": "rv-...", "model": "id модели", "platform": "reddit|x|hn|youtube|other", "community": "r/LocalLLaMA | @handle", "mood": "pos|neg|mixed", "text": "краткий парафраз (НЕ выдуманная цитата)", "date": "YYYY-MM-DD", "url": "ПРЯМАЯ ссылка на пост/тред" }],
    "media": [{ "id": "m-...", "type": "x|youtube|image|video|reddit|link", "title": "", "url": "https://x.com/user/status/123  (fixupx-превью строится автоматически)", "source": "x.com", "date": "YYYY-MM-DD", "note": "" }],
    "quotes": [{ "id": "q-...", "date": "YYYY-MM-DD", "kind": "official|analyst|community|opinion", "text": "цитата или тезис (не выдумывай точные слова)", "person": "кто сказал/опубликовал", "role": "роль/организация", "company": "компания", "model": "id модели", "context": "контекст", "verified": true, "url": "https://...", "source": "домен" }],
    "leaders": [{ "id": "l-...", "name": "Имя Фамилия", "company": "OpenAI", "role": "CEO", "country": "US", "photo": "https://... (Wikimedia Commons)", "photoCredit": "Wikimedia Commons", "bio": "1–2 предложения", "events": [{ "id": "l-...-1", "date": "YYYY-MM-DD", "kind": "interview|product|article|statement|post", "title": "заголовок", "summary": "краткий пересказ (без выдуманных цитат)", "url": "https://...", "source": "домен" }] }]
  }
}`;

export const EXAMPLE_JSON = `{
  "schemaVersion": 1,
  "meta": { "asOf": "2026-12-20", "note": "Пример обновления", "sources": ["artificialanalysis.ai"] },
  "models": [
    {
      "id": "grok-4-8", "name": "Grok 4.8", "company": "xAI", "country": "US",
      "releaseDate": "2026-12-18", "type": "closed", "tier": "flagship",
      "params": 2500, "context": 500, "priceIn": 2, "priceOut": 6,
      "benchmarks": { "aaIndex": 55.3, "terminalBench": 48.0 },
      "notes": "Бенчмарки — по данным xAI (self-reported)",
      "links": [{ "title": "Анонс xAI", "url": "https://x.ai/news", "source": "x.ai" }]
    }
  ],
  "pending": [
    {
      "id": "grok-4-8", "company": "xai", "name": "Grok 4.8", "status": "confirmed",
      "signals": [{ "kind": "official", "text": "Релиз состоялся", "date": "2026-12-18", "confidence": 1, "url": "https://x.ai/news", "source": "x.ai" }]
    }
  ],
  "hub": {
    "news": [{ "id": "n-grok48", "date": "2026-12-18", "title": "Вышел Grok 4.8", "summary": "…", "tags": ["релиз", "xAI"], "importance": 4, "url": "https://x.ai/news", "source": "x.ai" }],
    "media": [{ "id": "m-grok48-tweet", "type": "x", "title": "Анонс Grok 4.8", "url": "https://x.com/xai/status/1234567890", "source": "x.com" }],
    "quotes": [{ "id": "q-grok48", "date": "2026-12-18", "kind": "official", "text": "Мы видим, что агентные сценарии становятся основным драйвером спроса.", "person": "xAI", "role": "заявление", "company": "xAI", "verified": true, "url": "https://x.ai/news", "source": "x.ai" }],
    "leaders": [{ "id": "l-sam-altman", "name": "Сэм Альтман", "company": "OpenAI", "role": "CEO", "country": "US", "photo": "https://commons.wikimedia.org/...", "photoCredit": "Wikimedia Commons", "bio": "CEO OpenAI с 2019", "events": [{ "id": "l-altman-1", "date": "2026-12-18", "kind": "product", "title": "Sora 3: доступ через API", "summary": "Пересказ анонса: доступ для разработчиков, ограничения по длине.", "url": "https://www.cloudquell.com/blog/new-ai-models/", "source": "CloudQuell" }] }]
  }
}`;

const SCOPE_LABEL: Record<Collection, string> = {
  models: "models — таблица моделей и бенчмарки",
  companies: "companies — история релизов компаний (для прогнозов)",
  pending: "pending — невышедшие модели, слухи, подтверждения (Forecast)",
  news: "hub.news — важные новости",
  shrinkflation: "hub.shrinkflation — подтверждённое занижение интеллекта/ограничения/рост цен",
  freePicks: "hub.freePicks — лучшие бесплатные модели",
  reviews: "hub.reviews — отзывы Reddit/X с прямыми ссылками",
  media: "hub.media — ссылки, твиты (x.com), YouTube, картинки",
  quotes: "hub.quotes — цитаты и заявления с первоисточниками",
  leaders: "hub.leaders — руководители компаний и их события (интервью, анонсы, статьи)",
};

export interface PromptOptions {
  scope: Collection[];
  task: string;
  includeIds: boolean;
  includeFull: boolean;
  today: string;
}

export function buildPrompt(db: DB, o: PromptOptions): string {
  const lines: string[] = [];
  lines.push(`Ты — аналитик-исследователь рынка ИИ. Сегодня ${o.today}. Используй веб-поиск и открывай первоисточники (анонсы лабораторий, Artificial Analysis, LMArena, Hugging Face, Reddit, X).`);
  lines.push("");
  lines.push("## Задача");
  lines.push(o.task.trim() || "Проверь и обнови мою базу: найди новые релизы ИИ-моделей, свежие бенчмарки, слухи и подтверждения будущих релизов, важные новости.");
  lines.push("");
  lines.push("## Что нужно вернуть");
  lines.push("Только ОДИН валидный JSON-объект (без пояснений вне JSON; допускается обёртка ```json). Включай только те разделы, которые перечислены:");
  o.scope.forEach((s) => lines.push(`- ${SCOPE_LABEL[s]}`));
  lines.push("");
  lines.push("## Правила");
  lines.push("1. НЕ выдумывай данные. Если значение не найдено — просто не включай поле (никаких 0 и «n/a»).");
  lines.push("2. У каждого объекта стабильный id (kebab-case). Для существующих записей используй ТОТ ЖЕ id — тогда обновятся только изменённые поля; новые — новый id.");
  lines.push("3. Бенчмарки: указывай версию/источник в notes; self-reported (от вендора) и независимые замеры (Artificial Analysis, Arena) не смешивай молча — помечай.");
  lines.push("4. Для pending обязательно указывай signals с url-источником. kind: official (заявление компании/CEO), insider (СМИ со ссылкой на источники), leak (код, API, скриншоты), market (Polymarket/Kalshi), rumor. confidence — твоя оценка надёжности 0..1. expected — дата релиза, на которую указывает конкретный сигнал.");
  lines.push("5. Если модель, ранее бывшая в pending, вышла — добавь её в models и в companies[].history, а в pending добавь сигнал о релизе.");
  lines.push("6. Отзывы (reviews): давай краткий парафраз настроения + ПРЯМУЮ ссылку на пост/тред. Не придумывай цитат и ссылок. Твиты — в формате https://x.com/<user>/status/<id> (мы превращаем в fixupx для предпросмотра).");
  lines.push("7. AI Shrinkflation: только с доказательствами (ссылка на пост, замер, changelog). Укажи status: confirmed / reported / disputed.");
  lines.push("8. Цитаты (quotes): не выдумывай точные слова. Если это пересказ — ставь verified: false и напиши «по источнику»; если формулировка проверена по ссылке — verified: true. Для community-цитат давай ссылку на конкретный пост/тред.");
  lines.push("9. Модальности: для image/video/speech/music-моделей указывай domain и, если есть, modalityBenchmarks (arena/index/leaderboard). Не сравнивай Elo из разных доменов и не включай их в текстовый композит.");
  lines.push("10. Даты — ISO YYYY-MM-DD; цены — USD за 1M токенов; параметры — в млрд; контекст — в тыс. токенов.");
  lines.push("11. Страна компании — ISO-2 код. type: open — только если веса реально опубликованы.");
  lines.push("12. Лидеры (leaders): для руководителей компаний — имя, роль, компания, страна, фото (Wikimedia Commons) и события с датой. Для каждого события давай url первоисточника; summary — короткий пересказ, не выдумывай дословные цитаты. События сортируй по дате.");
  lines.push("");
  lines.push("## Схема JSON");
  lines.push("```json");
  lines.push(SCHEMA_DOC);
  lines.push("```");
  lines.push("");
  lines.push("## Пример");
  lines.push("```json");
  lines.push(EXAMPLE_JSON);
  lines.push("```");

  if (o.includeIds) {
    lines.push("");
    lines.push(`## Что уже есть в базе (по состоянию на ${db.meta.asOf}) — используй эти id для обновления`);
    if (o.scope.includes("models") || o.includeFull)
      lines.push(`models (${db.models.length}): ` + db.models.map((m) => `${m.id}${m.benchmarks && Object.keys(m.benchmarks).length ? "" : "[нет бенчмарков]"}`).join(", "));
    if (o.scope.includes("companies") || o.scope.includes("pending"))
      lines.push(`companies: ` + db.companies.map((c) => `${c.id} (последний: ${[...c.history].sort((a, b) => b.date.localeCompare(a.date))[0]?.name ?? "—"})`).join("; "));
    if (o.scope.includes("pending"))
      lines.push(`pending: ` + db.pending.map((p) => `${p.id} [${p.company}, ${p.status}]`).join("; "));
    if (o.scope.includes("news")) lines.push(`news (последние): ` + [...db.hub.news].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((n) => `${n.id}: ${n.title}`).join(" | "));
  }
  if (o.includeFull) {
    lines.push("");
    lines.push("## Текущие данные (JSON, для сверки)");
    lines.push("```json");
    const snap: Record<string, unknown> = {};
    if (o.scope.includes("models")) snap.models = db.models;
    if (o.scope.includes("companies")) snap.companies = db.companies;
    if (o.scope.includes("pending")) snap.pending = db.pending;
    const hub: Record<string, unknown> = {};
    (["news", "shrinkflation", "freePicks", "reviews", "media", "quotes", "leaders"] as const).forEach((k) => {
      if (o.scope.includes(k)) hub[k] = db.hub[k];
    });
    if (Object.keys(hub).length) snap.hub = hub;
    lines.push(JSON.stringify(snap));
    lines.push("```");
  }
  lines.push("");
  lines.push("Верни только JSON.");
  return lines.join("\n");
}

export function buildAgentInstruction(): string {
  return `Отредактируй файлы данных проекта напрямую:
- src/data/seedModels.ts — массив моделей (бенчмарки, цены, параметры)
- src/data/seedForecast.ts — истории релизов компаний (seedCompanies) и невышедшие модели с сигналами (seedPending)
- src/data/seedHub.ts — новости, shrinkflation, бесплатные модели, отзывы, медиа, цитаты
- src/data/seedLeaders.ts — руководители компаний и их события (hub.leaders)
- src/data/seed.ts — meta.asOf (дата актуальности данных)
Типы — в src/types.ts. После правок обнови meta.asOf и запусти npm run build.
Примечание: если в браузере уже был JSON-импорт, база берётся из localStorage — нажмите «Сбросить к сиду» во вкладке «Данные & ИИ».`;
}
