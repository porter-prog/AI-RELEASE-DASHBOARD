import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { DB } from "../types";
import { seedDB } from "../data/seed";
import { computeComposite, getToday } from "./util";

const KEY = "aird.db.v1";
const DESK_KEY = "aird.desk.v1";

interface Stored {
  db: DB;
  seedAsOf: string;
}

function load(): { db: DB; modified: boolean } {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Stored;
      // Пользователь импортировал данные → его база; если сид новее — всё равно оставляем базу пользователя
      if (s?.db?.models) return { db: s.db, modified: true };
    }
  } catch {
    /* ignore */
  }
  return { db: seedDB, modified: false };
}

interface Ctx {
  db: DB;
  today: Date;
  composite: Record<string, number | null>;
  modified: boolean;
  setDB: (db: DB) => void;
  reset: () => void;
  desk: string[];
  addToDesk: (id: string) => void;
  removeFromDesk: (id: string) => void;
  clearDesk: () => void;
  setDesk: (ids: string[]) => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const init = useMemo(load, []);
  const [db, setDb] = useState<DB>(init.db);
  const [modified, setModified] = useState(init.modified);
  const [desk, setDeskState] = useState<string[]>(() => {
    try {
      const r = localStorage.getItem(DESK_KEY);
      if (r) return JSON.parse(r);
    } catch {
      /* ignore */
    }
    return ["claude-fable-5-2", "gpt-6-2-astra", "gemini-4-neon", "kimi-k3-1-pro"];
  });

  useEffect(() => {
    localStorage.setItem(DESK_KEY, JSON.stringify(desk));
  }, [desk]);

  const setDB = useCallback((n: DB) => {
    setDb(n);
    setModified(true);
    try {
      localStorage.setItem(KEY, JSON.stringify({ db: n, seedAsOf: seedDB.meta.asOf } as Stored));
    } catch {
      /* ignore */
    }
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem(KEY);
    setDb(seedDB);
    setModified(false);
  }, []);

  const composite = useMemo(() => computeComposite(db.models), [db.models]);
  const today = useMemo(() => getToday(db), [db]);

  const value: Ctx = {
    db, today, composite, modified, setDB, reset, desk,
    addToDesk: (id) => setDeskState((d) => (d.includes(id) ? d : [...d, id])),
    removeFromDesk: (id) => setDeskState((d) => d.filter((x) => x !== id)),
    clearDesk: () => setDeskState([]),
    setDesk: setDeskState,
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore(): Ctx {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("StoreProvider missing");
  return c;
}
