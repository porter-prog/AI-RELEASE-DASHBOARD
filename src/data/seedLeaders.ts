import type { LeaderItem } from "../types";

/**
 * Руководители AI-компаний и их публичная активность.
 * Фото — из Wikimedia Commons (ссылка на страницу автора в photoCredit);
 * события — пересказ публичных материалов, ссылка обязательна.
 */
export const seedLeaders: LeaderItem[] = [
  {
    id: "sam-altman",
    name: "Сэм Альтман",
    company: "OpenAI",
    role: "CEO",
    country: "US",
    photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Meeting_with_Masayoshi_Son_and_Sam_Altman_%28February_3%2C_2025%29_%283x4_cropped_on_Altman%29.jpg/330px-Meeting_with_Masayoshi_Son_and_Sam_Altman_%28February_3%2C_2025%29_%283x4_cropped_on_Altman%29.jpg",
    photoCredit: "Wikimedia Commons · en.wikipedia.org/wiki/Sam_Altman",
    bio: "Заснователь и CEO OpenAI; ведёт компанию через этап агентных продуктов и Sora.",
    events: [
      { id: "l-altman-sora-api", date: "2026-12-08", kind: "product", title: "Sora 3 доступна через API", summary: "OpenAI открыл доступ Sora 3 для разработчиков: базовая настройка — до 60 секунд в 1080p, цена заявлена за секунду генерации.", url: "https://www.cloudquell.com/blog/new-ai-models/", source: "CloudQuell" },
      { id: "l-altman-agents", date: "2026-11-24", kind: "interview", title: "О переходе к агентным задачам", summary: "В интервью Altman назвал многошаговые сценарии в Codex и ChatGPT Work главным направлением: модель должна доводить задачу до результата, а не ждать уточнений.", url: "https://felloai.com/best-ai-models/", source: "Fello AI" },
      { id: "l-altman-astra", date: "2026-11-17", kind: "post", title: "Astra не попадает в обычный чат", summary: "В заметке OpenAI уточнили: GPT-6.2 Astra доступна в ChatGPT Work, Codex и API, но не в обычном чате на платных планах.", url: "https://felloai.com/best-ai-models/", source: "Fello AI" },
    ],
  },
  {
    id: "dario-amodei",
    name: "Дарио Амоди",
    company: "Anthropic",
    role: "CEO",
    country: "US",
    photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Dario_Amodei_at_TechCrunch_Disrupt_2023_01_%28cropped%29.jpg/330px-Dario_Amodei_at_TechCrunch_Disrupt_2023_01_%28cropped%29.jpg",
    photoCredit: "Wikimedia Commons · en.wikipedia.org/wiki/Dario_Amodei",
    bio: "Сооснователь Anthropic; публично говорит о безопасности как о ограничении темпов релизов.",
    events: [
      { id: "l-amodei-delay", date: "2026-11-30", kind: "statement", title: "Релиз нового Opus отложен", summary: "Anthropic сообщила, что публичный релиз ждёт доработки safety-классификатора: в декабре возможен ограниченный доступ, иначе — январь. Разработчики с 2 декабря видят бету.", url: "https://www.kucoin.com/news/flash/december-ai-model-race-anthropic-google-xai-deepseek-openai-and-zhipu-to-launch-new-models", source: "KuCoin News" },
    ],
  },
  {
    id: "demis-hassabis",
    name: "Демис Хассабис",
    company: "Google DeepMind",
    role: "CEO",
    country: "GB",
    photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Demis_Hassabis%2C_2024_Nobel_Prize_Laureate_in_Chemistry_7_%28cropped%29.jpg/330px-Demis_Hassabis%2C_2024_Nobel_Prize_Laureate_in_Chemistry_7_%28cropped%29.jpg",
    photoCredit: "Wikimedia Commons · en.wikipedia.org/wiki/Demis_Hassabis",
    bio: "Председатель Google DeepMind; в 2024 получил Нобелевскую премию по химии.",
    events: [
      { id: "l-hassabis-neon", date: "2026-11-18", kind: "post", title: "Gemini 4 Neon — #4 на Arena", summary: "Google представил Gemini 4 Neon: #4 на LMArena (1759 Elo), цена $3/$15, бесплатного API нет. Компания называет модель #1 по AA Coding Agent Index (58.6) — с оговоркой о разных harness-ах.", url: "https://www.userightai.com/new-ai-models-2026", source: "UseRightAI" },
    ],
  },
  {
    id: "elon-musk",
    name: "Илон Маск",
    company: "xAI",
    role: "CEO",
    country: "US",
    photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Elon_Musk_-_54820081119_%283x4_cropped%2C_Rule_of_thirds%29.jpg/330px-Elon_Musk_-_54820081119_%283x4_cropped%2C_Rule_of_thirds%29.jpg",
    photoCredit: "Wikimedia Commons · en.wikipedia.org/wiki/Elon_Musk",
    bio: "CEO xAI; формулирует обещания о Grok 5 публично, обычно без даты релиза.",
    events: [
      { id: "l-musk-grok5", date: "2026-11-10", kind: "post", title: "Grok 5 превзойдёт Opus 5.5", summary: "Musk заявил, что Grok 5 обгонит Opus 5.5; по его словам, планируемый срок — через 2–3 месяца. Официальной даты нет, Grok 4.8 в ограниченном тесте.", url: "https://whizi.io/resources/grok-5/", source: "Whizi" },
    ],
  },
  {
    id: "liang-wenfeng",
    name: "Лянь Вэньфэн",
    company: "DeepSeek",
    role: "Глава",
    country: "CN",
    photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/%E6%A2%81%E6%96%87%E9%8B%92_Liang_WenFeng.png/330px-%E6%A2%81%E6%96%87%E9%8B%92_Liang_WenFeng.png",
    photoCredit: "Wikimedia Commons · en.wikipedia.org/wiki/Liang_Wenfeng",
    bio: "Основатель DeepSeek; компания выросла из управляющего фонда High-Flyer.",
    events: [
      { id: "l-liang-v4pro", date: "2026-09-10", kind: "interview", title: "V4 Pro сохраняется", summary: "После запросов сообщества DeepSeek отменил план «тихой» замены V4 Pro на Flash и сохранил обслуживание прежней модели.", url: "https://felloai.com/deepseek-v5/", source: "Fello AI" },
      { id: "l-liang-flash", date: "2026-12-14", kind: "product", title: "V4.1-Flash-1214: computer use", summary: "В обновлении Flash добавлена поддержка управления компьютером. V4.1 Pro и V5 по-прежнему не вышли — V5 ожидают в 2027 году.", url: "https://felloai.com/deepseek-v5/", source: "Fello AI" },
    ],
  },
  {
    id: "arthur-mensch",
    name: "Артур Менш",
    company: "Mistral AI",
    role: "CEO",
    country: "FR",
    photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Arthur_Mensch.png/330px-Arthur_Mensch.png",
    photoCredit: "Wikimedia Commons · en.wikipedia.org/wiki/Arthur_Mensch",
    bio: "Сооснователь Mistral AI; часто выступает с позицией «европейского суверенитета» в ИИ.",
    events: [
      { id: "l-mensch-index", date: "2026-11-14", kind: "article", title: "Mistral Large 4 в рейтинге кодинга", summary: "В обзоре Coding Agent Index v2.1 Mistral Large 4 + Vibe занял второе место среди открытых (40.6) после Kimi K3.1 Pro (48.6); подчёркнуто, что harness существенно влияет на результат.", url: "https://www.airealist.ai/p/mistral-vibe-large-4-best-open-duo", source: "AIRealist" },
    ],
  },
];
