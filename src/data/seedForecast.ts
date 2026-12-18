import type { Company, PendingModel } from "../types";

const h = (name: string, date: string, o: { sota?: boolean; major?: boolean; approx?: boolean } = {}) => ({
  name, date, sota: !!o.sota, major: o.major !== false, approx: !!o.approx,
});
const minor = (name: string, date: string, approx = false) => h(name, date, { major: false, approx });

export const seedCompanies: Company[] = [
  {
    id: "openai", name: "OpenAI", country: "US", color: "#10b981",
    history: [
      h("GPT-5", "2025-08-07", { sota: true }),
      h("GPT-5.1", "2025-11-12"),
      h("GPT-5.2", "2025-12-11", { sota: true }),
      h("GPT-5.4", "2026-03-05", { sota: true, approx: true }),
      h("GPT-5.6 Sol/Terra", "2026-05-14", { approx: true }),
      h("GPT-6 Astra", "2026-07-09", { sota: true, approx: true }),
      minor("GPT-6 Luna", "2026-09-22"),
      h("GPT-6.1 Terra/Sol", "2026-10-26"),
      h("GPT-6.2 Astra/Sol", "2026-11-17", { sota: true }),
      h("GPT-6.3 Astra", "2026-12-11", { sota: true }),
    ],
    notes: "Темп релизов ускорился до ~3–4 недель между версиями 6.x.",
  },
  {
    id: "anthropic", name: "Anthropic", country: "US", color: "#f59e0b",
    history: [
      h("Claude Opus 4.5", "2025-11-24", { sota: true }),
      h("Claude Opus 4.6", "2026-02-05", { sota: true, approx: true }),
      h("Claude Opus 4.8", "2026-05-14", { approx: true }),
      h("Claude Opus 5", "2026-07-15", { sota: true, approx: true }),
      h("Claude Fable 5.1", "2026-08-25", { sota: true, approx: true }),
      h("Claude Opus 5.5", "2026-09-22"),
      minor("Claude Sonnet 5.5", "2026-09-28"),
      minor("Claude Haiku 5.5", "2026-10-07"),
      h("Claude Fable 5.2", "2026-11-09", { sota: true }),
    ],
  },
  {
    id: "google", name: "Google DeepMind", country: "US", color: "#3b82f6",
    history: [
      h("Gemini 3 Pro", "2025-11-18", { sota: true }),
      minor("Gemini 3 Flash", "2025-12-17"),
      h("Gemini 3.1 Pro", "2026-02-19", { sota: true, approx: true }),
      h("Gemini 3.8 Flash", "2026-09-02", { approx: false }),
      h("Gemini 4 Argon", "2026-10-13"),
      h("Gemini 4 Carbon", "2026-11-10", { sota: true }),
      minor("Gemini 4 Hydrogen", "2026-11-12"),
      h("Gemini 4 Neon", "2026-11-18"),
    ],
  },
  {
    id: "xai", name: "xAI (SpaceXSI)", country: "US", color: "#e5e7eb",
    history: [
      h("Grok 4", "2025-07-09", { sota: true }),
      h("Grok 4.1", "2025-11-17"),
      h("Grok 4.20", "2026-03-10", { approx: false }),
      h("Grok 4.3", "2026-04-17"),
      h("Grok 4.5", "2026-07-14", { approx: true }),
      h("Grok 4.6", "2026-08-12"),
      h("Grok 4.7", "2026-09-21"),
    ],
    notes: "Маск не раз сдвигал сроки (Grok 5: «конец 2025» → «Q1 2026» → «2027»).",
  },
  {
    id: "deepseek", name: "DeepSeek", country: "CN", color: "#06b6d4",
    history: [
      h("DeepSeek V3.2", "2025-12-01", { approx: true }),
      h("DeepSeek V4", "2026-04-24", { sota: true }),
      h("DeepSeek V4 Pro 0813", "2026-08-13"),
      h("DeepSeek V4.1 Flash", "2026-09-10"),
      minor("V4.1 Flash 1017", "2026-10-17"),
      minor("V4.1 Flash 1214", "2026-12-14"),
    ],
  },
  {
    id: "alibaba", name: "Alibaba (Qwen)", country: "CN", color: "#8b5cf6",
    history: [
      h("Qwen3-Max", "2025-09-05"),
      h("Qwen3.5", "2026-02-16", { approx: true }),
      h("Qwen3.8-Max", "2026-08-02"),
      minor("Qwen3.8-Flash", "2026-08-26"),
      h("Qwen4-Max", "2026-11-16"),
    ],
  },
  {
    id: "moonshot", name: "Moonshot AI (Kimi)", country: "CN", color: "#ec4899",
    history: [
      h("Kimi K2 Thinking", "2025-11-06", { sota: true }),
      h("Kimi K2.5", "2026-01-27", { approx: true }),
      h("Kimi K3", "2026-07-08", { approx: true, sota: true }),
      h("Kimi K3.1 Pro", "2026-10-23", { sota: true }),
    ],
  },
  {
    id: "zai", name: "Z.ai (Zhipu)", country: "CN", color: "#14b8a6",
    history: [
      h("GLM-4.7", "2025-12-22"),
      h("GLM-5", "2026-02-11", { approx: true }),
      h("GLM-5.2", "2026-07-20", { approx: true }),
      h("GLM-5.3", "2026-10-05", { approx: true }),
      h("GLM-5.4", "2026-12-02"),
    ],
  },
  {
    id: "minimax", name: "MiniMax", country: "CN", color: "#f97316",
    history: [
      h("MiniMax M2", "2025-10-27"),
      h("MiniMax M2.5", "2026-02-12", { approx: true }),
      h("MiniMax M3", "2026-07-10", { approx: true }),
      minor("M3.1 Flash", "2026-10-15", true),
      h("MiniMax M4", "2026-12-03"),
    ],
  },
  {
    id: "mistral", name: "Mistral AI", country: "FR", color: "#fb923c",
    history: [
      h("Mistral Large 3", "2025-12-02"),
      h("Mistral Small 4", "2026-03-16", { approx: true }),
      h("Mistral Large 4", "2026-10-06"),
    ],
  },
  {
    id: "meta", name: "Meta (MSL)", country: "US", color: "#60a5fa",
    history: [
      h("Llama 4", "2025-04-05"),
      h("Muse Spark", "2026-04-08", { approx: true }),
      h("Muse Spark Open", "2026-11-10", { approx: true }),
    ],
    notes: "Мало данных: прогноз низкой уверенности.",
  },
  {
    id: "amazon", name: "Amazon", country: "US", color: "#fbbf24",
    history: [
      h("Nova 2", "2025-12-02"),
      h("Nova 2 Premier", "2026-05-20", { approx: true }),
      h("Ergo 1.0", "2026-11-25", { approx: true }),
    ],
    notes: "Мало данных: прогноз низкой уверенности.",
  },
  {
    id: "tencent", name: "Tencent (Hunyuan)", country: "CN", color: "#22c55e",
    history: [
      h("Hunyuan-T1 update", "2025-11-20", { approx: true }),
      h("Hy3", "2026-06-12", { approx: true }),
      h("Hy4", "2026-11-05", { approx: true }),
    ],
    notes: "Мало данных: прогноз низкой уверенности.",
  },
  {
    id: "blackforest", name: "Black Forest Labs", country: "DE", color: "#f97316",
    history: [
      h("FLUX.1", "2025-08-01", { approx: true }),
      h("FLUX.2", "2026-08-12"),
      h("FLUX.2 Pro", "2026-10-28"),
    ],
    notes: "Сфокусирована на генеративных изображениях; FLUX.2 — открытые веса с ограниченной коммерческой лицензией.",
  },
  {
    id: "stability", name: "Stability AI", country: "GB", color: "#0ea5e9",
    history: [
      h("Stable Diffusion 3.5", "2024-10-01", { approx: true }),
      h("Stable Audio 2.5", "2026-09-10"),
      h("Stable Diffusion 4", "2026-09-18"),
    ],
    notes: "Исторически быстро меняла направления; прогноз по интервалам ниже уверенный.",
  },
  {
    id: "midjourney", name: "Midjourney", country: "US", color: "#a855f7",
    history: [
      h("Midjourney V6", "2024-04-01", { approx: true }),
      h("Midjourney V7", "2026-01-15", { approx: true }),
      h("Midjourney V8", "2026-08-20"),
    ],
    notes: "Фокус — изображения; видео-функции в разработке, официальных дат нет.",
  },
  {
    id: "runway", name: "Runway", country: "US", color: "#ef4444",
    history: [
      h("Gen-3 Alpha", "2024-06-01", { approx: true }),
      h("Gen-4", "2025-03-15", { approx: true }),
      h("Gen-4.5", "2026-10-22"),
    ],
    notes: "Релизы чаще связаны с обновлением инструментов; интервалы ~6–9 месяцев.",
  },
  {
    id: "kuaishou", name: "Kuaishou", country: "CN", color: "#facc15",
    history: [
      h("Kling 1.0", "2024-06-01", { approx: true }),
      h("Kling 2.0", "2025-09-15", { approx: true }),
      h("Kling 3", "2026-10-30"),
    ],
    notes: "Быстрый ритм обновлений видео-генератора; даты часто анонсируются заранее.",
  },
  {
    id: "bytedance", name: "ByteDance (Doubao)", country: "CN", color: "#f43f5e",
    history: [
      h("Doubao 1.5", "2025-03-01", { approx: true }),
      h("Seedance 1", "2026-03-15", { approx: true }),
      h("Seedance 2", "2026-11-05"),
    ],
    notes: "Сильная интеграция с Doubao; для внешних разработчиков доступ через API.",
  },
  {
    id: "elevenlabs", name: "ElevenLabs", country: "GB", color: "#f472b6",
    history: [
      h("Eleven v1", "2023-01-15", { approx: true }),
      h("Eleven v2", "2024-06-01", { approx: true }),
      h("Eleven v3", "2026-10-06"),
    ],
    notes: "Релизы часто анонсируются заранее; для прогноза используется средний интервал.",
  },
  {
    id: "cartesia", name: "Cartesia", country: "US", color: "#22d3ee",
    history: [
      h("Sonic 1", "2025-02-01", { approx: true }),
      h("Sonic 2", "2026-03-15", { approx: true }),
      h("Sonic 3", "2026-11-12"),
    ],
    notes: "Сфера real-time голоса; релизы короткие, но сигналы обычно явные.",
  },
  {
    id: "suno", name: "Suno", country: "US", color: "#eab308",
    history: [
      h("Suno v3", "2024-03-01", { approx: true }),
      h("Suno v4", "2025-06-01", { approx: true }),
      h("Suno v5", "2026-09-15"),
    ],
    notes: "Релизы музыки редко анонсируются заранее; часть сигналов — сообщество.",
  },
  {
    id: "udio", name: "Udio", country: "US", color: "#f97316",
    history: [
      h("Udio 1", "2024-04-01", { approx: true }),
      h("Udio v2", "2025-09-01", { approx: true }),
      h("Udio v2.5", "2026-08-20"),
    ],
    notes: "Меньше публичных сигналов; прогноз низкой уверенности.",
  },
];

export const seedPending: PendingModel[] = [
  {
    id: "gpt-6-4", company: "openai", name: "GPT-6.4 (следующий инкремент)", status: "rumor", sotaPotential: true,
    summary: "Нет анонса. Прогноз строится на каденции 6.1 → 6.2 → 6.3 (≈3–4 недели).",
    signals: [],
  },
  {
    id: "gpt-7", company: "openai", name: "GPT-7", status: "rumor", sotaPotential: true,
    summary: "Рынки предсказаний: медиана ~14 июля 2027.",
    signals: [
      { kind: "market", text: "Polymarket-агрегатор Release Oracle: медиана 14 июл 2027, 3.3% в ближайшую неделю", date: "2026-12-12", expected: "2027-07-14", confidence: 0.35, url: "https://releaseoracle.xyz/", source: "Release Oracle" },
    ],
  },
  {
    id: "claude-opus-5-6", company: "anthropic", name: "Claude Opus 5.6+ (след. Opus)", status: "testing", sotaPotential: true,
    summary: "С 2 декабря разработчики видят бэкенд-бету в вебе и CLI. 30 ноября Anthropic заявила, что публичный релиз задержится до улучшения safety-классификатора.",
    signals: [
      { kind: "leak", text: "Бэкенд-бета в вебе и CLI: меньше токенов, лучше визуал/3D", date: "2026-12-02", expected: "2026-12-26", confidence: 0.55, url: "https://www.kucoin.com/news/flash/end-of-year-ai-model-race-anthropic-google-xai-deepseek-openai-and-zhipu-to-launch-new-models", source: "KuCoin News" },
      { kind: "official", text: "30 ноя: полный релиз откладывается до доработки safety-классификатора; в декабре возможен лишь ограниченный доступ, иначе — январь", date: "2026-11-30", expected: "2027-01-08", confidence: 0.6, url: "https://www.kucoin.com/news/flash/december-ai-model-race-anthropic-google-xai-deepseek-openai-and-zhipu-to-launch-new-models", source: "KuCoin News" },
      { kind: "market", text: "Prediction markets: медиана 24 дек 2026, окно 18 дек – 10 янв", date: "2026-12-12", expected: "2026-12-24", confidence: 0.5, url: "https://releaseoracle.xyz/", source: "Release Oracle" },
    ],
  },
  {
    id: "claude-6", company: "anthropic", name: "Claude 6", status: "rumor", sotaPotential: true,
    summary: "Только рыночные ожидания.",
    signals: [{ kind: "market", text: "Рынки: медиана 3 мая 2027", date: "2026-12-12", expected: "2027-05-03", confidence: 0.3, url: "https://releaseoracle.xyz/", source: "Release Oracle" }],
  },
  {
    id: "gemini-4-krypton", company: "google", name: "Gemini 4 Krypton", status: "leaked", sotaPotential: true,
    summary: "Кодовое имя найдено в коде плагинов Google Cloud; в Gemini API 7 декабря всплыл уровень рассуждений «max» выше текущего xhigh.",
    signals: [
      { kind: "leak", text: "Ошибка Gemini API раскрыла tier «max» над xhigh — недоступный ни одной вышедшей модели", date: "2026-12-07", expected: "2027-01-15", confidence: 0.5, url: "https://www.kucoin.com/news/flash/end-of-year-ai-model-race-anthropic-google-xai-deepseek-openai-and-zhipu-to-launch-new-models", source: "KuCoin News" },
      { kind: "market", text: "Рынки: медиана 15 янв 2027 (25% в течение недели от медианы)", date: "2026-12-12", expected: "2027-01-15", confidence: 0.45, url: "https://releaseoracle.xyz/", source: "Release Oracle" },
    ],
  },
  {
    id: "gemini-5", company: "google", name: "Gemini 5", status: "rumor", sotaPotential: true,
    summary: "Официально не анонсирован. Наблюдатели ждут 2027 на TPU v8.",
    signals: [{ kind: "rumor", text: "Ожидание 2027 на TPU v8, упоминание рекурсивного самоулучшения (Брин)", date: "2026-10-27", expected: "2027-09-01", confidence: 0.2, url: "https://finance.biggo.com/news/e8406621-4109-480c-9b61-897378d61be7", source: "BigGo Finance" }],
  },
  {
    id: "grok-4-8", company: "xai", name: "Grok 4.8", status: "testing", sotaPotential: false,
    summary: "~2.5T параметров (со слов Маска). Ограниченный роллаут у части пользователей Grok Bot с ноября; Маск (17 ноя): «нужна ещё неделя-две».",
    signals: [
      { kind: "official", text: "Маск: ограниченный роллаут Grok 4.8 идёт, нужно ещё 1–2 недели доработки (17 ноября)", date: "2026-11-17", expected: "2026-12-01", confidence: 0.4, url: "https://grokmag.com/grok-5/", source: "GrokMag" },
      { kind: "market", text: "Polymarket: 74% на релиз до 31 декабря", date: "2026-12-01", expected: "2026-12-31", confidence: 0.55, url: "https://artificialwatch.com/releases", source: "ArtificialWatch" },
    ],
  },
  {
    id: "grok-5", company: "xai", name: "Grok 5", status: "training", sotaPotential: true,
    summary: "«Находится в обучении». Маск 10 ноября: «превзойдёт Opus 5.5, возможно через 2–3 месяца».",
    signals: [
      { kind: "official", text: "Маск (10 ноя): «может быть через 2 или 3 месяца» → 10 янв – 10 фев 2027", date: "2026-11-10", expected: "2027-02-10", confidence: 0.35, url: "https://whizi.io/resources/grok-5/", source: "Whizi" },
      { kind: "market", text: "Рынки: медиана ~22 мая 2027", date: "2026-12-12", expected: "2027-05-22", confidence: 0.4, url: "https://releaseoracle.xyz/", source: "Release Oracle" },
    ],
  },
  {
    id: "deepseek-v4-1-pro", company: "deepseek", name: "DeepSeek V4.1 Pro", status: "confirmed", sotaPotential: false,
    summary: "Единственная публично названная DeepSeek будущая модель (10 сентября); даты нет.",
    signals: [
      { kind: "official", text: "DeepSeek упомянул V4.1-Pro как «более крупного собрата» Flash", date: "2026-09-10", confidence: 0.5, url: "https://felloai.com/deepseek-v5/", source: "Fello AI" },
    ],
  },
  {
    id: "deepseek-v5", company: "deepseek", name: "DeepSeek V5", status: "training", sotaPotential: true,
    summary: "Обучение на Huawei Ascend 950; не анонсирован. В репозитории есть тестовая ветка deepseek-v5.",
    signals: [
      { kind: "insider", text: "Caiwen (3 ноя): релиз в 1-й или 2-й половине 2027, фаза выбора архитектуры", date: "2026-11-03", expected: "2027-06-15", confidence: 0.45, url: "https://felloai.com/deepseek-v5/", source: "Caiwen / Fello AI" },
      { kind: "rumor", text: "Command Code в X: «V5 or V4.2» (7 дек) — слух о скором релизе", date: "2026-12-07", expected: "2026-12-30", confidence: 0.15, url: "https://aihubmix.com/blog/deepseek-v5-or-v4-2-what-the-release-date-clues-actually-show", source: "AIHubMix" },
    ],
  },
  {
    id: "glm-5-5", company: "zai", name: "GLM-5.5 (~3T)", status: "leaked", sotaPotential: false,
    summary: "Запланирован на декабрь; Reuters писал о возможном сдвиге на Q1 2027, Zhipu отрицает задержку.",
    signals: [
      { kind: "leak", text: "~3 трлн параметров, релиз в декабре", date: "2026-12-07", expected: "2026-12-28", confidence: 0.45, url: "https://www.kucoin.com/news/flash/december-ai-model-race-anthropic-google-xai-deepseek-openai-and-zhipu-to-launch-new-models", source: "KuCoin News" },
      { kind: "insider", text: "Reuters: возможна задержка до Q1 2027 (Zhipu отрицает)", date: "2026-12-05", expected: "2027-02-15", confidence: 0.3, url: "https://www.kucoin.com/news/flash/december-ai-model-race-anthropic-google-xai-deepseek-openai-and-zhipu-to-launch-new-models", source: "KuCoin / Reuters" },
    ],
  },
  {
    id: "minimax-m4-weights", company: "minimax", name: "MiniMax M4 (открытые веса)", status: "confirmed", sotaPotential: false,
    summary: "Репозиторий на GitHub с 3 декабря; «надеемся завершить за ближайшие недели».",
    signals: [
      { kind: "official", text: "MiniMax: открытый релиз после внутренней и внешней проверки безопасности «в ближайшие несколько недель»", date: "2026-12-03", expected: "2026-12-31", confidence: 0.6, url: "https://betanews.com/article/minimax-m4-model-api-launch/", source: "BetaNews" },
    ],
  },
  {
    id: "kimi-k4", company: "moonshot", name: "Kimi K4", status: "rumor", sotaPotential: true,
    summary: "Только рынки предсказаний — 8% к 31 декабря.",
    signals: [{ kind: "market", text: "Polymarket: 8% до 31 декабря 2026", date: "2026-12-01", confidence: 0.2, url: "https://artificialwatch.com/releases", source: "ArtificialWatch" }],
  },
  {
    id: "qwen4-open", company: "alibaba", name: "Qwen4 (малые модели, open-weights)", status: "confirmed", sotaPotential: false,
    summary: "Alibaba заявила, что меньшие Qwen4 будут открыты.",
    signals: [{ kind: "official", text: "Alibaba: «меньшие Qwen4 будут open-source» (при запуске Qwen4-Max, 16 ноя)", date: "2026-11-16", expected: "2027-01-15", confidence: 0.45, url: "https://felloai.com/best-ai-models/", source: "Fello AI" }],
  },
  {
    id: "flux-3", company: "blackforest", name: "FLUX.3", status: "leaked", sotaPotential: true,
    summary: "Кодовое имя появилось в API; ожидаются улучшения текста и возможно видео.",
    signals: [{ kind: "leak", text: "В API/блоге Black Forest Labs упомянут внутренний идентификатор flux-3", date: "2026-12-08", expected: "2027-02-15", confidence: 0.35, url: "https://www.reddit.com/r/LocalLLaMA/", source: "r/LocalLLaMA" }],
  },
  {
    id: "sora-4", company: "openai", name: "Sora 4", status: "rumor", sotaPotential: true,
    summary: "Только рыночные ожидания; возможен рост длины и разрешения.",
    signals: [{ kind: "market", text: "Polymarket: медиана — 2027 год", date: "2026-12-12", expected: "2027-06-01", confidence: 0.25, url: "https://releaseoracle.xyz/", source: "Release Oracle" }],
  },
  {
    id: "veo-5", company: "google", name: "Veo 5", status: "rumor", sotaPotential: true,
    summary: "Слухи о 4K и более длинных клипах; официально не анонсировано.",
    signals: [{ kind: "rumor", text: "Разработчики упоминают Veo 5 в ранних тестах", date: "2026-12-03", expected: "2027-07-01", confidence: 0.2, url: "https://www.reddit.com/r/singularity/", source: "r/singularity" }],
  },
  {
    id: "elevenlabs-v4", company: "elevenlabs", name: "ElevenLabs v4", status: "rumor", sotaPotential: false,
    summary: "Рыночные ожидания; возможен новый голосовой движок.",
    signals: [{ kind: "market", text: "Рынки: медиана — 2027 год", date: "2026-12-12", expected: "2027-04-01", confidence: 0.2, url: "https://releaseoracle.xyz/", source: "Release Oracle" }],
  },
  {
    id: "suno-v6", company: "suno", name: "Suno v6", status: "rumor", sotaPotential: true,
    summary: "Слухи о улучшенном вокале и более длинных форматах.",
    signals: [{ kind: "rumor", text: "В сообществе обсуждают v6-демо", date: "2026-12-06", expected: "2027-05-01", confidence: 0.15, url: "https://www.reddit.com/r/SunoAI/", source: "r/SunoAI" }],
  },
];
