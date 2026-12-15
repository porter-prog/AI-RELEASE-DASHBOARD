import type { Hub, ReviewItem } from "../types";

const redditSearch = (sub: string, q: string) =>
  `https://www.reddit.com/r/${sub}/search/?q=${encodeURIComponent(q)}&restrict_sr=1&sort=top&t=month`;
const xSearch = (q: string) => `https://x.com/search?q=${encodeURIComponent(q)}&f=top`;

let rid = 0;
const rv = (
  model: string, platform: "reddit" | "x", community: string, mood: ReviewItem["mood"], text: string, query: string, sub?: string
): ReviewItem => ({
  id: `rv-${++rid}`, model, platform, community, mood, text,
  url: platform === "reddit" ? redditSearch(sub || community.replace("r/", ""), query) : xSearch(query),
});

export const seedHub: Hub = {
  news: [
    { id: "n-1214", date: "2026-12-14", title: "DeepSeek V4.1-Flash-1214: добавлен computer use", summary: "Очередное обновление Flash «на месте» с поддержкой управления компьютером. V4.1-Pro и V5 по-прежнему не вышли; V5 ожидают в 2027 на Huawei Ascend.", tags: ["open-source", "DeepSeek", "агенты"], importance: 4, url: "https://felloai.com/deepseek-v5/", source: "Fello AI", models: ["deepseek-v4-1-flash"] },
    { id: "n-1211", date: "2026-12-11", title: "OpenAI выпустила GPT-6.3 Astra", summary: "Третье обновление линейки 6.x за полтора месяца. Лидирует на BenchLeader (84.9) впереди Fable 5.2 и Gemini 4 Neon.", tags: ["релиз", "OpenAI", "SOTA"], importance: 5, url: "https://www.benchleader.com/", source: "BenchLeader", models: ["gpt-6-3-astra"] },
    { id: "n-1207", date: "2026-12-07", title: "Утечка: в Gemini API найден tier «max» над xhigh", summary: "Ошибка API показала уровень рассуждений, недоступный ни одной вышедшей модели; название Krypton встречается в коде плагинов Google Cloud.", tags: ["утечка", "Google"], importance: 4, url: "https://www.kucoin.com/news/flash/end-of-year-ai-model-race-anthropic-google-xai-deepseek-openai-and-zhipu-to-launch-new-models", source: "KuCoin News" },
    { id: "n-1203", date: "2026-12-03", title: "MiniMax M4: 2.74T MoE, пока только API", summary: "Лидирует среди open-weight по 27 из 30 тестов (по отчёту компании). Веса обещаны после проверок безопасности «в ближайшие недели».", tags: ["релиз", "open-weights", "Китай"], importance: 4, url: "https://betanews.com/article/minimax-m4-model-api-launch/", source: "BetaNews", models: ["minimax-m4"] },
    { id: "n-1202", date: "2026-12-02", title: "Z.ai запустила GLM-5.4 с нативным зрением", summary: "Веса отложены до «safety hardening». Модель сразу появилась в Mistral Cloud ($1.40/$4.40).", tags: ["релиз", "Китай"], importance: 3, url: "https://shattered.io/open-source-ai-models-5-labs-ship-gpt-oss-idles-16-months-dec-10/", source: "shattered.io", models: ["glm-5-4"] },
    { id: "n-1130", date: "2026-11-30", title: "Anthropic: релиз нового Opus откладывается", summary: "Публичный релиз зависит от доработки safety-классификатора — в декабре лишь ограниченный доступ либо январь. Разработчики с 2 декабря видят бету.", tags: ["Anthropic", "безопасность"], importance: 4, url: "https://www.kucoin.com/news/flash/december-ai-model-race-anthropic-google-xai-deepseek-openai-and-zhipu-to-launch-new-models", source: "KuCoin News" },
    { id: "n-1123", date: "2026-11-23", title: "Anthropic депрекейтнула Opus 4.5", summary: "Вывод из эксплуатации 22 января 2027. Параллельно вышел ограниченный Mythos 5.2 для верифицированных организаций.", tags: ["deprecation", "Anthropic"], importance: 2, url: "https://www.cloudquell.com/blog/new-ai-models/", source: "CloudQuell" },
    { id: "n-1118", date: "2026-11-18", title: "Gemini 4 Neon — #4 на Arena (1759 Elo)", summary: "$3/$15, без бесплатного API. Google заявляет #1 в AA Coding Agent Index (58.6).", tags: ["релиз", "Google"], importance: 4, url: "https://www.userightai.com/new-ai-models-2026", source: "UseRightAI", models: ["gemini-4-neon"] },
    { id: "n-1117", date: "2026-11-17", title: "GPT-6.2 Astra и Sol: -20% к цене", summary: "Astra — #1 в ARC-AGI-2 (95.8%). Модели доступны в ChatGPT Work и Codex, но не в обычном чате.", tags: ["релиз", "OpenAI"], importance: 4, url: "https://felloai.com/best-ai-models/", source: "Fello AI", models: ["gpt-6-2-astra", "gpt-6-2-sol"] },
    { id: "n-1116", date: "2026-11-16", title: "Qwen4-Max: 2.4T параметров, $1.50/$4.50", summary: "Первая модель поколения Qwen4. Веса закрыты, но малые Qwen4 обещают открыть.", tags: ["релиз", "Китай"], importance: 4, url: "https://felloai.com/best-ai-models/", source: "Fello AI", models: ["qwen4-max"] },
    { id: "n-1114", date: "2026-11-14", title: "Artificial Analysis: Coding Agent Index v2.1", summary: "Среди открытых лидирует Kimi K3.1 Pro в Kimi Code CLI (48.6), затем Mistral Large 4 + Vibe (40.6), GLM-5.3 + Opencode (40.1).", tags: ["бенчмарки", "open-source"], importance: 3, url: "https://www.airealist.ai/p/mistral-vibe-large-4-best-open-duo", source: "AIRealist" },
    { id: "n-1110", date: "2026-11-10", title: "Маск: Grok 5 превзойдёт Opus 5.5 «через 2–3 месяца»", summary: "Grok 4.8 в ограниченном тесте, 4.9 — следом. Официальной даты Grok 5 нет.", tags: ["xAI", "прогноз"], importance: 3, url: "https://whizi.io/resources/grok-5/", source: "Whizi" },
    { id: "n-1109", date: "2026-11-09", title: "Claude Fable 5.2 — новый лидер AA Index (64.8)", summary: "$8/$40, на 20% дешевле Fable 5.1. Лидирует и на WebDev/creative writing Arena.", tags: ["релиз", "SOTA", "Anthropic"], importance: 5, url: "https://www.cloudquell.com/blog/new-ai-models/", source: "CloudQuell", models: ["claude-fable-5-2"] },
    { id: "n-1104", date: "2026-11-04", title: "Kimi K3.1 Pro: веса опубликованы", summary: "2.8T MoE (104B активных). Лучшая open-weight модель по AA (≈46) — ближайший конкурент DeepSeek (33).", tags: ["open-source", "релиз"], importance: 5, url: "https://shattered.io/open-weight-models-kimi-k3-1-pro-vs-deepseek-v4-1-flash-qwen4-max-glm-5-3-2026/", source: "shattered.io", models: ["kimi-k3-1-pro"] },
    { id: "n-1103", date: "2026-11-03", title: "DeepSeek V5 будет учиться на Huawei Ascend", summary: "По данным Caiwen/STAR Market Daily, релиз — в 2027 году. Подтверждения от DeepSeek нет.", tags: ["DeepSeek", "чипы", "Китай"], importance: 3, url: "https://felloai.com/deepseek-v5/", source: "Fello AI" },
  ],
  shrinkflation: [
    { id: "s-carbon-price", model: "Gemini 4 Carbon", kind: "price", severity: 3, date: "2026-12-01", title: "Цена удвоилась после вводного периода", summary: "С $2/$10 до $4/$20 за 1M токенов с 1 декабря. Модель та же — платите вдвое больше.", status: "confirmed", url: "https://cleus.ai/blog/new-ai-models-october-2026", source: "Cleus" },
    { id: "s-flash-price", model: "Gemini 3.8 Flash", kind: "price", severity: 3, date: "2026-09-02", title: "Анонсированное удвоение цены с 1 января 2027", summary: "$0.75/$3.75 до 31 декабря, затем $1.50/$7.50. Модель продолжает обслуживаться без даты закрытия.", status: "confirmed", url: "https://mungomash.com/ai/models/", source: "mungomash" },
    { id: "s-astra-limits", model: "GPT-6.2 Astra", kind: "limits", severity: 3, date: "2026-11-17", title: "Топ-модель не в обычном чате ChatGPT", summary: "Доступна лишь в ChatGPT Work, Codex и API; обычный чат на платных планах всё ещё на GPT-6 Sol.", status: "confirmed", url: "https://felloai.com/best-ai-models/", source: "Fello AI" },
    { id: "s-fable-free", model: "Claude Fable 5.2", kind: "limits", severity: 2, date: "2026-11-09", title: "Флагман недоступен на бесплатном плане", summary: "Бесплатные пользователи Claude остаются на более слабых моделях; Mythos 5.2 — только для верифицированных организаций.", status: "confirmed", url: "https://felloai.com/best-ai-models/", source: "Fello AI" },
    { id: "s-m31-gap", model: "MiniMax M3.1 Flash", kind: "benchmark-gap", severity: 3, date: "2026-12-07", title: "Self-reported Terminal-Bench 4.0 завышен на 12 п.п.", summary: "MiniMax: 38.1 (Codex 0.149.1) против 25.8 в независимом прогоне Artificial Analysis.", status: "reported", url: "https://gpuwerk.com/blog/best-open-weight-coding-models/", source: "gpuwerk" },
    { id: "s-harness", model: "Kimi K3.1 Pro / GLM-5.3 / DeepSeek", kind: "benchmark-gap", severity: 2, date: "2026-12-10", title: "Сравнение кодинговых тестов смешивает harness-ы", summary: "Kimi тестировали в KimiCode, GLM и DeepSeek — в Claude Code. Сам по себе harness двигает результат — таблицы сравнивают сборки, а не только модели.", status: "reported", url: "https://shattered.io/open-source-ai-models-5-labs-ship-gpt-oss-idles-16-months-dec-10/", source: "shattered.io" },
    { id: "s-mistral-index", model: "Mistral Large 4", kind: "benchmark-gap", severity: 2, date: "2026-11-16", title: "Расхождение AA Index: 26 против 38", summary: "Карточка Meta приводит 38 (вероятно, старая версия индекса), Mistral и AA — 26.", status: "disputed", url: "https://iotdigitaltwinplm.com/open-weight-llm-benchmark-leaderboard-november-2026-qwen-deepseek-llama-mistral-glm-kimi-and-gpt-oss/", source: "iotdigitaltwinplm" },
    { id: "s-v4pro", model: "DeepSeek V4 Pro", kind: "deprecation", severity: 2, date: "2026-09-10", title: "Планировали «тихо» заменить V4 Pro на Flash — отменили", summary: "DeepSeek сначала собирался направлять трафик V4 Pro на V4.1 Flash, но по просьбам пользователей сохранил обслуживание.", status: "confirmed", url: "https://felloai.com/deepseek-v5/", source: "Fello AI" },
    { id: "s-opus45", model: "Claude Opus 4.5", kind: "deprecation", severity: 1, date: "2026-11-23", title: "Опус 4.5 выводится из эксплуатации", summary: "Deprecated 23 ноября, окончательное отключение 22 января 2027. Claude Opus 5 покидает GitHub Copilot 16 ноября.", status: "confirmed", url: "https://www.cloudquell.com/blog/new-ai-models/", source: "CloudQuell" },
    { id: "s-kimi-price", model: "Kimi K3.1 Pro", kind: "price", severity: 1, date: "2026-11-13", title: "Источники называют разные цены ($0.40 – $2 за 1M)", summary: "Для open-weight цена зависит от провайдера; официальный тариф не сверен. Проверяйте прайс провайдера перед расчётами.", status: "disputed", url: "https://rankllms.com/news/november-2026-ai-model-releases-benchmarks-pricing/", source: "RankLLMs" },
  ],
  freePicks: [
    { id: "f-hydrogen", category: "Повседневный чат", model: "Gemini 4 Hydrogen", where: "Приложение Gemini, Google Search, AI Studio (free tier)", limits: "Лимиты бесплатного тарифа зависят от региона", verdict: "Самая сильная быстрая модель с бесплатным доступом; мультимодальность и 1M контекста.", rating: 5, url: "https://www.cloudquell.com/blog/new-ai-models/", source: "CloudQuell" },
    { id: "f-deepseek", category: "Дёшево / бесплатно + open", model: "DeepSeek V4.1 Flash", where: "chat.deepseek.com, приложение DeepSeek; API $0.30/$1.20", limits: "Скидка 50% вне пиковых часов; веса MIT на Hugging Face", verdict: "Лучшее соотношение цена/качество и свобода лицензии.", rating: 5, url: "https://chat.deepseek.com", source: "DeepSeek" },
    { id: "f-kimi", category: "Лучшая open-weight", model: "Kimi K3.1 Pro", where: "Hugging Face (moonshotai), сторонние провайдеры API", limits: "1.5 ТБ в MXFP4 — нужен кластер", verdict: "Абсолютный лидер открытых моделей; по кодингу рядом с закрытыми.", rating: 5, url: "https://huggingface.co/moonshotai", source: "Hugging Face" },
    { id: "f-qwen27", category: "Локально на одной GPU", model: "Qwen3.8 27B", where: "Hugging Face / Ollama / LM Studio", limits: "Нужна GPU 24 ГБ+ (в квантовании)", verdict: "Лучший практичный вариант для домашнего запуска.", rating: 4, url: "https://huggingface.co/Qwen", source: "Hugging Face" },
    { id: "f-glmflash", category: "Локально (мини-кластер)", model: "GLM-5.3-Flash", where: "Hugging Face; UD-Q2 ≈108 ГБ — 1 DGX Spark", limits: "Тяжёлый для обычных ПК", verdict: "Баланс размера и кодинга (TB 4.0 ≈ 33).", rating: 4, url: "https://gpuwerk.com/blog/best-open-weight-coding-models/", source: "gpuwerk" },
    { id: "f-mistral", category: "Европа / суверенность", model: "Mistral Large 4", where: "Le Chat, API ($0.70/$2.10), веса на HF", limits: "Лицензия Mistral Ecosystem — для MaaS нужна коммерческая", verdict: "Хороший выбор при требованиях GDPR/локализации данных.", rating: 3, url: "https://chat.mistral.ai", source: "Mistral" },
  ],
  media: [
    { id: "m-aa", type: "link", title: "Artificial Analysis — независимые индексы и цены", url: "https://artificialanalysis.ai/", source: "artificialanalysis.ai", note: "Эталон независимых замеров интеллекта, скорости и цены." },
    { id: "m-arena", type: "link", title: "LMArena — человеческие голосования", url: "https://lmarena.ai/", source: "lmarena.ai", note: "Текстовый, WebDev и другие лидерборды." },
    { id: "m-ro", type: "link", title: "Release Oracle — прогнозы дат релизов по рынкам", url: "https://releaseoracle.xyz/", source: "releaseoracle.xyz", note: "Агрегатор Polymarket-контрактов." },
    { id: "m-aw", type: "link", title: "ArtificialWatch — трекер будущих релизов и слухов", url: "https://artificialwatch.com/releases", source: "artificialwatch.com" },
    { id: "m-aa-x", type: "x", title: "Artificial Analysis в X", url: "https://x.com/ArtificialAnlys", source: "x.com" },
    { id: "m-reddit-local", type: "reddit", title: "r/LocalLLaMA — открытые и локальные модели", url: "https://www.reddit.com/r/LocalLLaMA/", source: "reddit.com" },
    { id: "m-reddit-claude", type: "reddit", title: "r/ClaudeAI — обсуждение Claude", url: "https://www.reddit.com/r/ClaudeAI/", source: "reddit.com" },
    { id: "m-reddit-oai", type: "reddit", title: "r/OpenAI", url: "https://www.reddit.com/r/OpenAI/", source: "reddit.com" },
  ],
  reviews: [
    rv("claude-fable-5-2", "reddit", "r/ClaudeAI", "mixed", "Восхищение качеством агентной работы, но жалобы на цену и «слишком уверенные» ответы (рост галлюцинаций).", "Fable 5.2"),
    rv("claude-fable-5-2", "x", "X / Twitter", "pos", "Разработчики называют Fable 5.2 новой «планкой» для сложных рефакторингов; обсуждают $26 за задачу индекса.", "Claude Fable 5.2"),
    rv("claude-opus-5-5", "reddit", "r/ClaudeAI", "pos", "Opus 5.5 — «основная рабочая лошадка»: лучше цена/качество, чем Fable для повседневного кода.", "Opus 5.5"),
    rv("gpt-6-3-astra", "x", "X / Twitter", "pos", "Первые впечатления позитивные: сильнее в Codex и длинных задачах; но замеров пока мало.", "GPT-6.3 Astra"),
    rv("gpt-6-2-astra", "reddit", "r/OpenAI", "mixed", "Недовольство тем, что Astra недоступна в обычном чате; восторг от ARC-AGI-2.", "GPT-6.2 Astra", "OpenAI"),
    rv("gemini-4-carbon", "reddit", "r/Bard", "neg", "Жалобы на удвоение цены после промо; качество рассуждений хвалят.", "Gemini 4 Carbon", "Bard"),
    rv("gemini-4-neon", "x", "X / Twitter", "pos", "Хвалят баланс цены и мультимодальности; лидер WebDev среди Gemini.", "Gemini 4 Neon"),
    rv("gemini-4-hydrogen", "reddit", "r/Bard", "pos", "Бесплатный доступ и скорость — основная причина перехода с конкурентов.", "Gemini 4 Hydrogen", "Bard"),
    rv("kimi-k3-1-pro", "reddit", "r/LocalLLaMA", "pos", "«Первая открытая модель, которая реально конкурирует с закрытыми в кодинге», но запустить дома нельзя (1.5 ТБ).", "Kimi K3.1"),
    rv("deepseek-v4-1-flash", "reddit", "r/LocalLLaMA", "pos", "Любят за MIT-лицензию и цену; computer use из обновления 1214 тестируют первыми.", "DeepSeek V4.1 Flash"),
    rv("minimax-m4", "reddit", "r/LocalLLaMA", "mixed", "Скептицизм: веса не выложены, бенчмарки self-reported; но анонс ждут.", "MiniMax M4"),
    rv("grok-4-7", "x", "X / Twitter", "neg", "Сообщество устало ждать Grok 4.8; Маск сам признаёт, что Opus 5.5 лучше.", "Grok 4.7"),
    rv("mistral-large-4", "reddit", "r/LocalLLaMA", "mixed", "Рады европейской open-weight модели, но по сумме тестов уступает Kimi и DeepSeek.", "Mistral Large 4"),
    rv("qwen4-max", "x", "X / Twitter", "mixed", "Цена впечатляет; обсуждают закрытые веса и слабость в терминальном кодинге.", "Qwen4-Max"),
  ],
};
