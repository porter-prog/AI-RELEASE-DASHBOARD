import type { DB } from "../types";
import { seedModels } from "./seedModels";
import { seedCompanies, seedPending } from "./seedForecast";
import { seedHub } from "./seedHub";
import { seedLeaders } from "./seedLeaders";

/**
 * Базовый набор данных. Его можно:
 *  1) редактировать напрямую (ИИ-агентом) — это единственный файл с «правдой»;
 *  2) дополнять JSON-импортом во вкладке «Данные & ИИ» (хранится в localStorage).
 */
export const seedDB: DB = {
  schemaVersion: 1,
  meta: {
    asOf: "2026-12-14",
    note: "Сид собран из публичных обзоров и лидербордов (Artificial Analysis, LMArena, Hugging Face, vendor-карточки). Self-reported бенчмарки помечены в заметках. Даты с dateApprox — приблизительные. Цитаты могут быть пересказом — проверяйте по ссылке.",
    sources: ["artificialanalysis.ai", "lmarena.ai", "huggingface.co", "github.com", "reddit.com", "x.com", "arxiv.org", "releaseoracle.xyz", "artificialwatch.com", "cloudquell.com", "felloai.com", "shattered.io", "gpuwerk.com", "rankllms.com", "cleus.ai", "whizi.io", "elevenlabs.io", "suno.com", "runwayml.com", "klingai.com", "blackforest.ai"],
  },
  companies: seedCompanies,
  models: seedModels,
  pending: seedPending,
  hub: { ...seedHub, leaders: seedLeaders },
};
