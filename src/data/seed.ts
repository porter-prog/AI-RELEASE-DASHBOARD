import type { DB } from "../types";
import { seedModels } from "./seedModels";
import { seedCompanies, seedPending } from "./seedForecast";
import { seedHub } from "./seedHub";

/**
 * Базовый набор данных. Его можно:
 *  1) редактировать напрямую (ИИ-агентом) — это единственный файл с «правдой»;
 *  2) дополнять JSON-импортом во вкладке «Данные & ИИ» (хранится в localStorage).
 */
export const seedDB: DB = {
  schemaVersion: 1,
  meta: {
    asOf: "2026-12-14",
    note: "Сид собран из публичных обзоров и лидербордов (Artificial Analysis, Arena, vendor-карточки). Self-reported бенчмарки помечены в заметках. Даты с dateApprox — приблизительные.",
    sources: ["artificialanalysis.ai", "lmarena.ai", "releaseoracle.xyz", "artificialwatch.com"],
  },
  companies: seedCompanies,
  models: seedModels,
  pending: seedPending,
  hub: seedHub,
};
