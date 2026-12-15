import type { Company, DB, HistoryItem, PendingModel, Signal } from "../types";
import { DAY, addDays, daysBetween, median, parseDate } from "./util";

export type FStatus = "upcoming" | "in-window" | "overdue";

export interface PendingForecast {
  pending: PendingModel;
  predicted: Date; // актуальная оценка (с учётом просроченных сигналов)
  rawPredicted: Date; // оценка до «сдвига» просроченных сигналов
  windowStart: Date;
  windowEnd: Date;
  sigma: number;
  status: FStatus;
  lateDays: number; // дней после исходной ожидаемой даты
  daysToWindowEnd: number;
  prob30: number; // 0..1
  prob14: number;
  confidence: "low" | "mid" | "high";
  reasons: string[];
  cadenceUsed: boolean;
}

export interface CompanyForecast {
  company: Company;
  major: HistoryItem[];
  last?: HistoryItem;
  lastSota?: HistoryItem;
  daysSinceLast: number | null;
  daysSinceSota: number | null;
  intervals: number[];
  meanAll: number;
  medianAll: number;
  recentAvg: number; // последние 3
  expected: number;
  sigma: number;
  baseline: Date | null;
  windowStart: Date | null;
  windowEnd: Date | null;
  status: FStatus | "unknown";
  lateDays: number;
  prob30: number;
  confidence: "low" | "mid" | "high";
  pending: PendingForecast[];
  next?: PendingForecast; // ближайший ожидаемый
  dataPoints: number;
}

// --- математика ---
function erf(x: number): number {
  const s = Math.sign(x);
  x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}
const Phi = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2));

function probWithin(daysFromToday: number, mu: number, sigma: number, horizon: number): number {
  // P(релиз в [t, t+h] | ещё не вышел к t), t=0, mu — дней до ожидаемой даты
  const a = Phi((0 - mu) / sigma);
  const b = Phi((horizon - mu) / sigma);
  const rem = 1 - a;
  let p: number;
  if (rem < 0.02) p = 0.8; // сильно просрочено — «вот-вот», но неопределённо
  else p = (b - a) / rem;
  void daysFromToday;
  return Math.max(0.01, Math.min(0.85, p));
}

const KIND_W: Record<Signal["kind"], number> = { official: 1, insider: 0.7, leak: 0.6, market: 0.6, rumor: 0.3 };

export function intervalsOf(major: HistoryItem[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < major.length; i++) {
    out.push(daysBetween(parseDate(major[i - 1].date), parseDate(major[i].date)));
  }
  return out.filter((x) => x > 0);
}

function cadence(intervals: number[]) {
  const n = intervals.length;
  const PRIOR = 110;
  const DECAY = 0.4;
  if (n === 0) return { meanAll: PRIOR, medianAll: PRIOR, recentAvg: PRIOR, expected: PRIOR, sigma: 55 };
  const meanAll = intervals.reduce((a, b) => a + b, 0) / n;
  const medianAll = median(intervals);
  const recent = intervals.slice(-3);
  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  // экспоненциальное взвешивание: свежие окна важнее
  let ws = 0, wsum = 0;
  intervals.forEach((x, i) => {
    const w = Math.pow(DECAY, n - 1 - i);
    ws += w * x;
    wsum += w;
  });
  const weighted = ws / wsum;
  let expected = n >= 3 ? 0.85 * weighted + 0.15 * medianAll : n === 2 ? 0.6 * weighted + 0.2 * medianAll + 0.2 * PRIOR : 0.5 * weighted + 0.5 * PRIOR;
  expected = Math.max(10, expected);
  let v = 0;
  intervals.forEach((x, i) => {
    const w = Math.pow(DECAY, n - 1 - i);
    v += w * (x - weighted) ** 2;
  });
  let sigma = Math.sqrt(v / wsum);
  if (n < 3) sigma = Math.max(sigma, expected * 0.45);
  sigma = Math.min(Math.max(sigma, 7), expected * 0.7);
  return { meanAll, medianAll, recentAvg, expected, sigma };
}

export function forecastPending(p: PendingModel, cf: Pick<CompanyForecast, "baseline" | "sigma" | "expected">, today: Date): PendingForecast {
  const reasons: string[] = [];
  const sigs = (p.signals || []).filter((s) => s.expected);
  const baseline = cf.baseline;

  type P = { t: number; w: number };
  const raw: P[] = [];
  const bumped: P[] = [];
  let hasOfficial = false;

  for (const s of sigs) {
    const exp = parseDate(s.expected!);
    const age = s.date ? Math.max(0, daysBetween(parseDate(s.date), today)) : 0;
    const w = (s.confidence ?? 0.5) * KIND_W[s.kind] * Math.exp(-age / 60);
    if (s.kind === "official") hasOfficial = true;
    raw.push({ t: exp.getTime(), w });
    if (exp.getTime() < today.getTime()) {
      const late = daysBetween(exp, today);
      const slip = Math.min(28, late * 0.5 + 7);
      bumped.push({ t: addDays(today, slip).getTime(), w: w * 0.8 });
      reasons.push(`сигнал «${s.kind}» на ${s.expected} просрочен на ${late} дн.`);
    } else {
      bumped.push({ t: exp.getTime(), w });
      reasons.push(`${s.kind}: ожидание ${s.expected}`);
    }
  }

  let cadenceUsed = false;
  const wavg = (arr: P[]) => arr.reduce((a, b) => a + b.t * b.w, 0) / arr.reduce((a, b) => a + b.w, 0);

  let rawT: number, predT: number, spread = 0;
  if (raw.length && raw.reduce((a, b) => a + b.w, 0) > 0) {
    let rr = raw.slice();
    let bb = bumped.slice();
    if (baseline) {
      const sigT = wavg(raw);
      const near = Math.abs(sigT - baseline.getTime()) < 60 * DAY;
      if (near) {
        const wBase = 0.35;
        rr = [...rr, { t: baseline.getTime(), w: wBase }];
        const bl = Math.max(baseline.getTime(), today.getTime() + 3 * DAY);
        bb = [...bb, { t: bl, w: wBase }];
        cadenceUsed = true;
        reasons.push("каденция компании согласуется с сигналами");
      } else {
        reasons.push("каденция не учтена: сигналы указывают на другой горизонт");
      }
    }
    rawT = wavg(rr);
    predT = wavg(bb);
    const mean = predT;
    const tw = bb.reduce((a, b) => a + b.w, 0);
    spread = Math.sqrt(bb.reduce((a, b) => a + b.w * ((b.t - mean) / DAY) ** 2, 0) / tw);
  } else if (baseline) {
    rawT = baseline.getTime();
    predT = Math.max(baseline.getTime(), today.getTime() + 2 * DAY);
    cadenceUsed = true;
    spread = cf.sigma;
    reasons.push(`по каденции: типичный интервал ≈ ${Math.round(cf.expected)} дн.`);
  } else {
    rawT = predT = addDays(today, 90).getTime();
    spread = 45;
    reasons.push("мало данных — грубая оценка");
  }

  const horizon = Math.max(0, (predT - today.getTime()) / DAY);
  let sigma = Math.sqrt(spread ** 2 + (0.22 * horizon) ** 2);
  if (p.status === "testing" || p.status === "confirmed") sigma *= 0.8;
  if (p.status === "rumor" || p.status === "training") sigma *= 1.25;
  if (hasOfficial) sigma *= 0.85;
  sigma = Math.max(7, sigma);

  const predicted = new Date(Math.round(predT / DAY) * DAY);
  const rawPredicted = new Date(Math.round(rawT / DAY) * DAY);
  const windowStart = addDays(predicted, -Math.round(sigma * 0.9));
  const windowEnd = addDays(predicted, Math.round(sigma * 0.9));

  // статус относительно исходной (до сдвига) оценки
  const rawWindowEnd = addDays(rawPredicted, Math.round(sigma * 0.9));
  const rawWindowStart = addDays(rawPredicted, -Math.round(sigma * 0.9));
  let status: FStatus = "upcoming";
  if (today.getTime() > rawWindowEnd.getTime()) status = "overdue";
  else if (today.getTime() >= rawWindowStart.getTime()) status = "in-window";
  const lateDays = Math.max(0, daysBetween(rawPredicted, today));

  const mu = (predT - today.getTime()) / DAY;
  const prob30 = probWithin(0, mu, sigma, 30);
  const prob14 = probWithin(0, mu, sigma, 14);

  let confidence: "low" | "mid" | "high" = "low";
  if (hasOfficial && sigma < 20) confidence = "high";
  else if ((sigs.length >= 2 || hasOfficial) && sigma < 35) confidence = "mid";

  return { pending: p, predicted, rawPredicted, windowStart, windowEnd, sigma, status, lateDays, daysToWindowEnd: daysBetween(today, windowEnd), prob30, prob14, confidence, reasons, cadenceUsed };
}

export function forecastCompany(c: Company, pendings: PendingModel[], today: Date): CompanyForecast {
  const hist = [...c.history].sort((a, b) => a.date.localeCompare(b.date)).filter((h) => parseDate(h.date).getTime() <= today.getTime());
  let major = hist.filter((h) => h.major !== false);
  if (major.length < 3) major = hist;
  const last = major[major.length - 1];
  const lastAny = hist[hist.length - 1];
  const sotas = hist.filter((h) => h.sota);
  const lastSota = sotas[sotas.length - 1];
  const intervals = intervalsOf(major);
  const cad = cadence(intervals);

  const baseline = last ? addDays(parseDate(last.date), Math.round(cad.expected)) : null;
  const sigma = cad.sigma;
  let windowStart: Date | null = null, windowEnd: Date | null = null, status: CompanyForecast["status"] = "unknown";
  let lateDays = 0, prob30 = 0.1;
  if (baseline) {
    windowStart = addDays(baseline, -Math.round(sigma * 0.9));
    windowEnd = addDays(baseline, Math.round(sigma * 0.9));
    if (today.getTime() > windowEnd.getTime()) status = "overdue";
    else if (today.getTime() >= windowStart.getTime()) status = "in-window";
    else status = "upcoming";
    lateDays = Math.max(0, daysBetween(baseline, today));
    const mu = (baseline.getTime() - today.getTime()) / DAY;
    prob30 = probWithin(0, mu, sigma, 30);
  }

  const base = { baseline, sigma, expected: cad.expected };
  const pend = pendings.filter((p) => p.company === c.id).map((p) => forecastPending(p, base, today));
  pend.sort((a, b) => a.predicted.getTime() - b.predicted.getTime());
  // «ближайший» — не слух с горизонтом > 150 дней, если есть что-то ближе
  const next = pend.find((p) => daysBetween(today, p.predicted) <= 150) ?? pend[0];

  const n = intervals.length;
  const confidence: "low" | "mid" | "high" = n >= 5 && sigma < 30 ? "high" : n >= 3 ? "mid" : "low";

  return {
    company: c, major, last: lastAny ?? last, lastSota,
    daysSinceLast: lastAny ? daysBetween(parseDate(lastAny.date), today) : null,
    daysSinceSota: lastSota ? daysBetween(parseDate(lastSota.date), today) : null,
    intervals, meanAll: cad.meanAll, medianAll: cad.medianAll, recentAvg: cad.recentAvg, expected: cad.expected, sigma,
    baseline, windowStart, windowEnd, status, lateDays, prob30, confidence, pending: pend, next, dataPoints: major.length,
  };
}

export function forecastAll(db: DB, today: Date): CompanyForecast[] {
  // модели, уже вышедшие (есть в таблице моделей с тем же id и датой ≤ сегодня), из прогноза убираем
  const released = new Set(db.models.filter((m) => parseDate(m.releaseDate).getTime() <= today.getTime()).map((m) => m.id));
  const pending = db.pending.filter((p) => !released.has(p.id));
  return db.companies.map((c) => forecastCompany(c, pending, today));
}
