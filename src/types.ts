export type ModelType = "open" | "closed";

/** Основная модальность продукта. Для текстовых моделей поле можно не указывать. */
export type ModelDomain = "text" | "multimodal" | "image" | "video" | "speech" | "music" | "embedding" | "agents";

export interface Benchmarks {
  aaIndex?: number | null; // Artificial Analysis Intelligence Index v5
  gpqa?: number | null; // GPQA Diamond, %
  hle?: number | null; // Humanity's Last Exam (with tools), %
  terminalBench?: number | null; // Terminal-Bench 4.x, %
  deepswe?: number | null; // DeepSWE v1.1, %
  osworld?: number | null; // OSWorld 2.x, %
  arena?: number | null; // LMArena Elo
}

/** Показатели лидерборда конкретной модальности. Не смешиваются с текстовыми метриками. */
export interface ModalityBenchmarks {
  arena?: number | null; // Elo на доменном лидерборде
  index?: number | null; // нормализованный индекс 0..100
  leaderboard?: string; // название лидерборда, например "LMArena Image"
}

export interface LinkRef {
  title: string;
  url: string;
  source?: string;
}

export interface Sentiment {
  score: number; // 0..100
  pros?: string[];
  cons?: string[];
  summary?: string;
  basis?: string; // откуда оценка
}

export interface AIModel {
  id: string;
  name: string;
  company: string;
  country: string; // ISO-2: US, CN, FR ...
  releaseDate: string; // YYYY-MM-DD
  dateApprox?: boolean;
  type: ModelType;
  tier?: "flagship" | "balanced" | "fast" | "specialized";
  params?: number | null; // млрд, всего
  activeParams?: number | null; // млрд активных
  context?: number | null; // тыс. токенов
  priceIn?: number | null; // $ / 1M
  priceOut?: number | null;
  license?: string;
  freeTier?: boolean;
  isSota?: boolean;
  modalities?: string[];
  /** Основная модальность: text, image, video, speech, music... */
  domain?: ModelDomain;
  /** Показатели лидерборда этой модальности (не входят в текстовый композит). */
  modalityBenchmarks?: ModalityBenchmarks;
  /** Для image/video/audio-моделей: цена за единицу вместо $/1M токенов. */
  unitPrice?: number | null;
  unitLabel?: string;
  benchmarks?: Benchmarks;
  sentiment?: Sentiment;
  notes?: string;
  links?: LinkRef[];
}

export interface HistoryItem {
  name: string;
  date: string;
  sota?: boolean;
  major?: boolean; // учитывается в расчёте интервалов
  approx?: boolean;
}

export interface Company {
  id: string;
  name: string;
  country: string;
  color?: string;
  history: HistoryItem[];
  notes?: string;
}

export interface Signal {
  kind: "official" | "leak" | "market" | "rumor" | "insider";
  text: string;
  date?: string; // когда появился сигнал
  expected?: string; // дата релиза, на которую указывает сигнал
  confidence?: number; // 0..1
  url?: string;
  source?: string;
}

export interface PendingModel {
  id: string;
  company: string; // company id
  name: string;
  status: "confirmed" | "testing" | "leaked" | "rumor" | "training";
  sotaPotential?: boolean;
  summary?: string;
  signals: Signal[];
}

export interface NewsItem {
  id: string;
  date: string;
  title: string;
  summary: string;
  tags?: string[];
  importance?: 1 | 2 | 3 | 4 | 5;
  url: string;
  source: string;
  models?: string[];
}

export interface ShrinkItem {
  id: string;
  model: string;
  kind: "quality" | "price" | "limits" | "benchmark-gap" | "deprecation" | "hallucination";
  severity: 1 | 2 | 3 | 4 | 5;
  date: string;
  title: string;
  summary: string;
  status?: "confirmed" | "reported" | "disputed";
  url: string;
  source: string;
}

export interface FreePick {
  id: string;
  category: string; // чат, код, локально, ризонинг...
  model: string;
  where: string;
  limits?: string;
  verdict: string;
  rating?: number; // 1..5
  url: string;
  source?: string;
}

export interface MediaItem {
  id: string;
  type: "x" | "youtube" | "image" | "video" | "link" | "reddit";
  title: string;
  url: string;
  source?: string;
  date?: string;
  note?: string;
}

export interface ReviewItem {
  id: string;
  model: string; // model id или имя
  platform: "reddit" | "x" | "hn" | "youtube" | "other";
  community?: string; // r/LocalLLaMA, @handle ...
  mood: "pos" | "neg" | "mixed";
  text: string; // краткая сводка/парафраз
  date?: string;
  url: string;
}

export interface QuoteItem {
  id: string;
  date: string;
  /** Текст цитаты или тезиса; для парафраза не выдавайте его дословным. */
  text: string;
  person: string;
  role?: string;
  company?: string;
  /** model id, если цитата касается конкретной модели */
  model?: string;
  context?: string;
  kind: "official" | "analyst" | "community" | "opinion";
  /** true — формулировка проверена по первоисточнику; false — пересказ/тезис. */
  verified?: boolean;
  url: string;
  source: string;
}

/** Событие в активности руководителя: интервью, анонс, статья, заявление. */
export interface LeaderEvent {
  id: string;
  date: string; // YYYY-MM-DD
  kind: "interview" | "product" | "article" | "statement" | "post";
  /** Заголовок события / тизера. */
  title: string;
  /** Краткий пересказ: без выдуманных дословных цитат. */
  summary: string;
  url: string;
  source: string;
}

/** Руководитель AI-компании: фото, роль и хронология событий. */
export interface LeaderItem {
  id: string;
  name: string;
  company: string;
  role: string;
  country: string;
  /** URL фото (Wikimedia Commons / Wikipedia). */
  photo: string;
  photoCredit?: string;
  bio?: string;
  events: LeaderEvent[];
}

export interface Hub {
  news: NewsItem[];
  shrinkflation: ShrinkItem[];
  freePicks: FreePick[];
  media: MediaItem[];
  reviews: ReviewItem[];
  quotes: QuoteItem[];
  leaders: LeaderItem[];
}

export interface DB {
  schemaVersion: 1;
  meta: { asOf: string; note?: string; sources?: string[] };
  companies: Company[];
  models: AIModel[];
  pending: PendingModel[];
  hub: Hub;
}

export type Collection =
  | "companies"
  | "models"
  | "pending"
  | "news"
  | "shrinkflation"
  | "freePicks"
  | "media"
  | "reviews"
  | "quotes"
  | "leaders";
