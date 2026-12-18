import type { Collection, DB } from "../types";
import { slug } from "./util";

export const COLLECTIONS: { key: Collection; label: string; group: "core" | "hub" }[] = [
  { key: "models", label: "Модели", group: "core" },
  { key: "companies", label: "Компании (история релизов)", group: "core" },
  { key: "pending", label: "Ожидаемые модели (Forecast)", group: "core" },
  { key: "news", label: "Новости", group: "hub" },
  { key: "shrinkflation", label: "AI Shrinkflation", group: "hub" },
  { key: "freePicks", label: "Бесплатные модели", group: "hub" },
  { key: "reviews", label: "Отзывы", group: "hub" },
  { key: "media", label: "Медиа / ссылки", group: "hub" },
  { key: "quotes", label: "Цитаты", group: "hub" },
  { key: "leaders", label: "Лидеры и активность", group: "hub" },
];

type Item = Record<string, any>;

export function getColl(db: DB, c: Collection): Item[] {
  switch (c) {
    case "models": return db.models as any;
    case "companies": return db.companies as any;
    case "pending": return db.pending as any;
    default: return ((db.hub as any)?.[c] ?? []) as Item[];
  }
}

function setColl(db: DB, c: Collection, arr: Item[]): DB {
  if (c === "models" || c === "companies" || c === "pending") return { ...db, [c]: arr } as DB;
  return { ...db, hub: { ...db.hub, [c]: arr } } as DB;
}

export interface FieldChange {
  path: string;
  from: unknown;
  to: unknown;
  kind: "set" | "array-add";
  addCount?: number;
}

export interface DiffEntry {
  key: string; // coll:id
  coll: Collection;
  id: string;
  label: string;
  status: "new" | "update" | "same";
  incoming: Item;
  existing?: Item;
  changes: FieldChange[];
}

export interface ParsedImport {
  data: Partial<Record<Collection, Item[]>>;
  meta?: Item;
  warnings: string[];
}

const isObj = (v: unknown): v is Record<string, any> => !!v && typeof v === "object" && !Array.isArray(v);

function itemId(it: Item): string {
  if (it.id) return String(it.id);
  if (it.name) return slug(String(it.name));
  if (it.title) return slug(String(it.title) + "-" + (it.date ?? ""));
  if (it.url) return slug(String(it.url));
  return "";
}

export function parseImport(text: string): ParsedImport {
  const warnings: string[] = [];
  let raw: any;
  // допускаем ```json ... ``` обёртку
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  raw = JSON.parse(cleaned);
  const data: ParsedImport["data"] = {};
  const take = (c: Collection, v: unknown) => {
    if (v == null) return;
    if (!Array.isArray(v)) { warnings.push(`«${c}» должен быть массивом — пропущено`); return; }
    const arr: Item[] = [];
    v.forEach((it, i) => {
      if (!isObj(it)) { warnings.push(`${c}[${i}]: не объект — пропущено`); return; }
      const id = itemId(it);
      if (!id) { warnings.push(`${c}[${i}]: нет id/name — пропущено`); return; }
      arr.push({ ...it, id });
    });
    data[c] = arr;
  };
  if (!isObj(raw)) throw new Error("Корень JSON должен быть объектом");
  take("models", raw.models);
  take("companies", raw.companies);
  take("pending", raw.pending);
  const hub = isObj(raw.hub) ? raw.hub : {};
  for (const c of ["news", "shrinkflation", "freePicks", "reviews", "media", "quotes", "leaders"] as Collection[]) take(c, hub[c] ?? raw[c]);
  if (!Object.keys(data).length) warnings.push("Не найдено ни одной известной коллекции (models, companies, pending, hub.*)");
  return { data, meta: isObj(raw.meta) ? raw.meta : undefined, warnings };
}

const deepEq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function arrKey(x: any): string {
  if (isObj(x)) return String(x.id ?? x.url ?? (x.name ? `${x.name}|${x.date ?? ""}` : JSON.stringify(x)));
  return JSON.stringify(x);
}

function diffItem(existing: Item, incoming: Item): FieldChange[] {
  const out: FieldChange[] = [];
  for (const [k, v] of Object.entries(incoming)) {
    if (k === "id" || v === null || v === undefined) continue;
    const cur = existing[k];
    if (isObj(v) && !Array.isArray(v)) {
      for (const [k2, v2] of Object.entries(v)) {
        if (v2 === null || v2 === undefined) continue;
        const c2 = isObj(cur) ? cur[k2] : undefined;
        if (!deepEq(c2, v2)) out.push({ path: `${k}.${k2}`, from: c2, to: v2, kind: "set" });
      }
    } else if (Array.isArray(v)) {
      const curArr: any[] = Array.isArray(cur) ? cur : [];
      const have = new Set(curArr.map(arrKey));
      const add = v.filter((x) => !have.has(arrKey(x)));
      if (add.length) out.push({ path: k, from: curArr.length, to: add, kind: "array-add", addCount: add.length });
    } else if (!deepEq(cur, v)) {
      out.push({ path: k, from: cur, to: v, kind: "set" });
    }
  }
  return out;
}

export function buildDiff(db: DB, parsed: ParsedImport): DiffEntry[] {
  const entries: DiffEntry[] = [];
  for (const [coll, items] of Object.entries(parsed.data) as [Collection, Item[]][]) {
    const existing = getColl(db, coll);
    const map = new Map(existing.map((e) => [String(e.id), e]));
    for (const inc of items) {
      const ex = map.get(String(inc.id));
      const label = String(inc.name ?? inc.title ?? inc.model ?? inc.id);
      if (!ex) {
        entries.push({ key: `${coll}:${inc.id}`, coll, id: inc.id, label, status: "new", incoming: inc, changes: [] });
      } else {
        const changes = diffItem(ex, inc);
        entries.push({ key: `${coll}:${inc.id}`, coll, id: inc.id, label, status: changes.length ? "update" : "same", incoming: inc, existing: ex, changes });
      }
    }
  }
  return entries;
}

export interface Selection {
  [entryKey: string]: { include: boolean; fields: Record<string, boolean> };
}

export function defaultSelection(diff: DiffEntry[]): Selection {
  const sel: Selection = {};
  for (const e of diff) {
    if (e.status === "same") continue;
    sel[e.key] = { include: true, fields: Object.fromEntries(e.changes.map((c) => [c.path, true])) };
  }
  return sel;
}

function setPath(obj: Item, path: string, value: unknown) {
  const parts = path.split(".");
  if (parts.length === 1) { obj[path] = value; return; }
  obj[parts[0]] = { ...(isObj(obj[parts[0]]) ? obj[parts[0]] : {}) };
  obj[parts[0]][parts[1]] = value;
}

export function applyDiff(db: DB, diff: DiffEntry[], sel: Selection, meta?: Item): { db: DB; added: number; updated: number } {
  let next = db;
  let added = 0, updated = 0;
  const colls = new Set(diff.map((d) => d.coll));
  for (const coll of colls) {
    let arr = [...getColl(next, coll)];
    for (const e of diff.filter((d) => d.coll === coll)) {
      const s = sel[e.key];
      if (!s || !s.include) continue;
      if (e.status === "new") {
        arr.push(e.incoming);
        added++;
      } else if (e.status === "update") {
        const idx = arr.findIndex((x) => String(x.id) === e.id);
        if (idx < 0) continue;
        const cur: Item = { ...arr[idx] };
        let any = false;
        for (const ch of e.changes) {
          if (!s.fields[ch.path]) continue;
          any = true;
          if (ch.kind === "array-add") {
            const key = ch.path;
            cur[key] = [...(Array.isArray(cur[key]) ? cur[key] : []), ...(ch.to as any[])];
          } else setPath(cur, ch.path, ch.to);
        }
        if (any) { arr[idx] = cur; updated++; }
      }
    }
    next = setColl(next, coll, arr);
  }
  if ((added || updated) && meta) {
    const m: Item = { ...next.meta };
    if (typeof meta.asOf === "string" && (!m.asOf || meta.asOf > m.asOf)) m.asOf = meta.asOf;
    if (typeof meta.note === "string") m.note = meta.note;
    next = { ...next, meta: m as DB["meta"] };
  }
  return { db: next, added, updated };
}
