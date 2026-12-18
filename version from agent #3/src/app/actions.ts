"use server";
import { db } from "@/db";
import { updates } from "@/db/schema";
import { asc, sql } from "drizzle-orm";
import { check, merge, notes, Patch, Row } from "./data";
import seed from "./seed.json";
const initial = [...seed, ...notes] as Row[];
export async function load() {
  const log = await db.select().from(updates).orderBy(asc(updates.id));
  return {
    rows: merge(
      initial,
      log.flatMap((x) => x.patch as Patch[]),
    ),
    log: log
      .map((x) => ({
        id: x.id,
        date: x.created.toISOString(),
        patch: x.patch as Patch[],
      }))
      .reverse(),
  };
}
export async function save(patch: Patch[], version: number) {
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(997481)`);
    const history = await tx.select().from(updates).orderBy(asc(updates.id));
    if (history.length !== version) throw Error("Conflict");
    const base = merge(
      initial,
      history.flatMap((x) => x.patch as Patch[]),
    );
    await tx.insert(updates).values({ patch: check(base, patch) });
  });
  return load();
}
export async function sync() {
  const { rows } = await load();
  const changes: Patch[] = [];
  const done = new Set<string>();
  const batches = await Promise.all(
    ["text", "image", "audio", "video", "speech", "transcription"].map(
      async (type) => {
        const res = await fetch(
          "https://openrouter.ai/api/v1/models" +
            (type === "text" ? "" : "?output_modalities=" + type),
          { signal: AbortSignal.timeout(10000), cache: "no-store" },
        );
        if (!res.ok) throw Error("OpenRouter");
        const { data } = await res.json();
        return data;
      },
    ),
  );
  for (const data of batches) {
    for (const m of data) {
      const id: string = m.id;
      if (
        +m.pricing.prompt < 0 ||
        +m.pricing.completion < 0 ||
        done.has(id) ||
        id.startsWith("~") ||
        id.startsWith("openrouter/") ||
        (id.includes(":") && !id.endsWith(":free") && !id.endsWith(":batch"))
      )
        continue;
      done.add(id);
      const old = rows.find((x) => x.id === id);
      const o = m.architecture.output_modalities;
      const kind = o.includes("video")
        ? "Видео"
        : o.includes("audio") ||
            o.includes("speech") ||
            o.includes("transcription")
          ? "Аудио"
          : o.includes("image")
            ? "Изображения"
            : "Текст";
      const aa = m.benchmarks?.artificial_analysis;
      const patch: Patch = { id };
      if (!old)
        Object.assign(patch, {
          name: m.name.split(": ").pop(),
          company:
            rows.find((x) => x.id.startsWith(id.split("/")[0] + "/"))
              ?.company || m.name.split(": ")[0],
          source: "https://openrouter.ai/" + id,
          date: new Date(m.created * 1000).toISOString().slice(0, 10),
          kind,
          input: m.architecture.modality || undefined,
          open: !!m.is_open_weight,
          info: m.description?.slice(0, 800) || undefined,
        });
      const stats = {
        index: aa?.intelligence_index,
        coding: aa?.coding_agent_index,
        engineering: aa?.engineering_index,
        math: aa?.economics_index,
        context: m.context_length || null,
        voices: m.supported_voices?.length || null,
        hour:
          o.includes("transcription") &&
          +m.pricing.completion === 0 &&
          +m.pricing.prompt <= 0.001
            ? +(m.pricing.prompt * 3600).toFixed(4)
            : null,
        ...(id.endsWith(":free") ? { price: 0, output: 0 } : {}),
        ...(kind === "Текст"
          ? {
              price: +(m.pricing.prompt * 1e6).toFixed(4),
              output: +(m.pricing.completion * 1e6).toFixed(4),
            }
          : {}),
      };
      for (const [key, n] of Object.entries(stats))
        if (typeof n === "number" && n >= 0 && n !== old?.[key as keyof Row])
          Object.assign(patch, { [key]: n });
      if (Object.keys(patch).length > 1) changes.push(patch);
    }
  }
  return JSON.parse(JSON.stringify(changes)) as Patch[];
}
