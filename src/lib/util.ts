import type { AIModel, Benchmarks, DB, ModelDomain } from "../types";

export const DAY = 86400000;

export function parseDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}
export function toISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}
export function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * DAY);
}
export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / DAY);
}
export function fmtDate(d: Date | string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  const dt = typeof d === "string" ? parseDate(d) : d;
  return dt.toLocaleDateString("ru-RU", { ...opts, timeZone: "UTC" });
}
export function fmtShort(d: Date | string) {
  return fmtDate(d, { day: "numeric", month: "short" });
}

/** «Сегодня» = max(реальная дата, дата актуальности данных) */
export function getToday(db: DB): Date {
  const now = new Date();
  const real = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const asOf = db.meta?.asOf ? parseDate(db.meta.asOf) : real;
  return real.getTime() > asOf.getTime() ? real : asOf;
}

export const COUNTRIES: Record<string, { name: string; flag: string }> = {
  US: { name: "США", flag: "🇺🇸" },
  CN: { name: "Китай", flag: "🇨🇳" },
  FR: { name: "Франция", flag: "🇫🇷" },
  GB: { name: "Великобритания", flag: "🇬🇧" },
  DE: { name: "Германия", flag: "🇩🇪" },
  CA: { name: "Канада", flag: "🇨🇦" },
  KR: { name: "Ю. Корея", flag: "🇰🇷" },
  JP: { name: "Япония", flag: "🇯🇵" },
  AE: { name: "ОАЭ", flag: "🇦🇪" },
  IL: { name: "Израиль", flag: "🇮🇱" },
  IN: { name: "Индия", flag: "🇮🇳" },
  RU: { name: "Россия", flag: "🇷🇺" },
};
export const countryName = (c: string) => COUNTRIES[c]?.name ?? c;
export const countryFlag = (c: string) => COUNTRIES[c]?.flag ?? "🏳️";

export const DOMAIN_META: Record<ModelDomain, { label: string; icon: string; color: string }> = {
  text: { label: "Текст", icon: "💬", color: "#6366f1" },
  multimodal: { label: "Мультимодальные", icon: "🧩", color: "#8b5cf6" },
  image: { label: "Изображения", icon: "🖼", color: "#f59e0b" },
  video: { label: "Видео", icon: "🎬", color: "#ef4444" },
  speech: { label: "Речь / аудио", icon: "🎙", color: "#14b8a6" },
  music: { label: "Музыка", icon: "🎵", color: "#ec4899" },
  embedding: { label: "Эмбеддинги", icon: "🧭", color: "#0ea5e9" },
  agents: { label: "Агенты", icon: "🤖", color: "#f97316" },
};
export const DOMAIN_ORDER: ModelDomain[] = ["text", "multimodal", "image", "video", "speech", "music"];

/** Основная домен-модель; у текстовых моделей — text. */
export function domainOf(m: AIModel): ModelDomain {
  return m.domain ?? "text";
}

/** Мультимодальная модель: явный domain либо несколько входных/выходных модальностей. */
export function isMultimodal(m: AIModel): boolean {
  if (m.domain === "multimodal") return true;
  if (m.domain && m.domain !== "text") return false;
  return (m.modalities?.some((x) => x !== "text") ?? false);
}

export function modelMatchesDomain(m: AIModel, d: ModelDomain): boolean {
  if (d === "multimodal") return isMultimodal(m);
  return domainOf(m) === d;
}

export type BenchKey = keyof Benchmarks;
export const BENCHES: { key: BenchKey; label: string; short: string; hint: string; min: number }[] = [
  { key: "aaIndex", label: "AA Intelligence Index v5", short: "AA Index", hint: "Независимый индекс Artificial Analysis", min: 0 },
  { key: "gpqa", label: "GPQA Diamond (%)", short: "GPQA", hint: "Научные вопросы уровня PhD", min: 0 },
  { key: "hle", label: "Humanity's Last Exam (%)", short: "HLE", hint: "Сложнейший экзамен (с инструментами)", min: 0 },
  { key: "terminalBench", label: "Terminal-Bench 4.x (%)", short: "Term-Bench", hint: "Агентный кодинг в терминале", min: 0 },
  { key: "deepswe", label: "DeepSWE v1.1 (%)", short: "DeepSWE", hint: "Инженерные задачи SWE", min: 0 },
  { key: "osworld", label: "OSWorld 2.x (%)", short: "OSWorld", hint: "Управление компьютером", min: 0 },
  { key: "arena", label: "LMArena Elo", short: "Arena", hint: "Человеческие голосования", min: 1200 },
];

export function benchMaxes(models: AIModel[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const b of BENCHES) {
    let mx = 0;
    for (const m of models) {
      const v = m.benchmarks?.[b.key];
      if (typeof v === "number" && v > mx) mx = v;
    }
    out[b.key] = mx;
  }
  return out;
}

/** Композитный индекс 0..100: среднее нормированных (к лучшему в базе) доступных метрик */
export function computeComposite(models: AIModel[]): Record<string, number | null> {
  const mx = benchMaxes(models);
  const res: Record<string, number | null> = {};
  for (const m of models) {
    const vals: number[] = [];
    for (const b of BENCHES) {
      const v = m.benchmarks?.[b.key];
      if (typeof v === "number" && mx[b.key] > b.min) {
        vals.push(Math.max(0, ((v - b.min) / (mx[b.key] - b.min)) * 100));
      }
    }
    // небольшой штраф за малое покрытие (<4 метрик), чтобы одна-две цифры не давали «идеал»
    const cover = 0.85 + 0.15 * Math.min(1, vals.length / 4);
    res[m.id] = vals.length ? Math.round((vals.reduce((a, c) => a + c, 0) / vals.length) * cover * 10) / 10 : null;
  }
  return res;
}

export function blendedPrice(m: AIModel): number | null {
  if (m.priceIn == null || m.priceOut == null) return null;
  return (3 * m.priceIn + m.priceOut) / 4;
}

export function fmtParams(p?: number | null): string {
  if (p == null) return "—";
  if (p >= 1000) return `${+(p / 1000).toFixed(2)}T`;
  return `${p}B`;
}
export function fmtCtx(c?: number | null): string {
  if (c == null) return "—";
  return c >= 1000 ? `${+(c / 1000).toFixed(2)}M` : `${c}K`;
}
export function fmtPrice(p?: number | null): string {
  if (p == null) return "—";
  return p < 1 ? `$${p.toFixed(2)}` : `$${+p.toFixed(2)}`;
}

export function fmtUnitPrice(m: AIModel): string {
  if (m.unitPrice == null) return "—";
  const base = fmtPrice(m.unitPrice);
  return m.unitLabel ? `${base} ${m.unitLabel}` : base;
}

export function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9а-я]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function median(a: number[]): number {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function monthsAgo(today: Date, n: number): Date {
  const d = new Date(today.getTime());
  d.setUTCMonth(d.getUTCMonth() - n);
  return d;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
