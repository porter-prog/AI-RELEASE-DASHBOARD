import { useEffect, useState } from "react";
import { AnalyticsTab } from "./components/AnalyticsTab";
import { DataTab } from "./components/DataTab";
import { ForecastTab } from "./components/ForecastTab";
import { HubTab } from "./components/HubTab";
import { LeadersTab } from "./components/LeadersTab";
import { ChronicleTab } from "./components/ChronicleTab";
import { ModelsTab } from "./components/ModelsTab";
import { StoreProvider, useStore } from "./lib/store";
import { fmtDate } from "./lib/util";
import { cn } from "./utils/cn";

const TABS = [
  { id: "models", label: "Модели", icon: "🧮" },
  { id: "analytics", label: "Аналитика", icon: "🌍" },
  { id: "leaders", label: "Лидеры", icon: "🧭" },
  { id: "chronicle", label: "Хроника", icon: "📜" },
  { id: "forecast", label: "Forecast", icon: "🔮" },
  { id: "hub", label: "AI-Центр", icon: "🛰" },
  { id: "data", label: "Данные & ИИ", icon: "🗂" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function Shell() {
  const { db, today, modified } = useStore();
  const [tab, setTab] = useState<TabId>(() => {
    const h = window.location.hash.replace("#", "") as TabId;
    return TABS.some((t) => t.id === h) ? h : "models";
  });
  useEffect(() => {
    window.location.hash = tab;
    window.scrollTo({ top: 0 });
  }, [tab]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/8 bg-slate-950/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1700px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 text-sm font-black text-white">AI</div>
            <div className="leading-tight">
              <div className="text-sm font-bold tracking-tight text-white">AI Release Dashboard</div>
              <div className="text-[10px] text-slate-400">релизы · бенчмарки · прогнозы</div>
            </div>
          </div>
          <nav className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={cn("whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors", tab === t.id ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" : "text-slate-300 hover:bg-white/8")}>
                <span className="mr-1.5">{t.icon}</span>{t.label}
              </button>
            ))}
          </nav>
          <div className="hidden text-right text-[11px] text-slate-400 md:block">
            <div>Данные на <b className="text-slate-200">{fmtDate(db.meta.asOf)}</b> · сегодня {fmtDate(today)}</div>
            <div>{db.models.length} моделей · {db.companies.length} компаний {modified && <span className="text-amber-300">· ваша база</span>}</div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1700px] px-4 py-5">
        {tab === "models" && <ModelsTab />}
        {tab === "analytics" && <AnalyticsTab />}
        {tab === "leaders" && <LeadersTab />}
        {tab === "chronicle" && <ChronicleTab />}
        {tab === "forecast" && <ForecastTab />}
        {tab === "hub" && <HubTab />}
        {tab === "data" && <DataTab />}
        <footer className="mt-10 border-t border-white/6 pt-4 text-center text-[11px] text-slate-500">
          Сид-данные собраны из публичных источников (Artificial Analysis, LMArena, обзоры, карточки вендоров). Self-reported бенчмарки и прогнозы — оценочные; всегда сверяйтесь с первоисточником по ссылкам.
        </footer>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
