"use client";

import { useState } from "react";
import Rooster from "@/components/Rooster";
import Heatmap from "@/components/Heatmap";
import Dashboard from "@/components/Dashboard";
import type { Sessie } from "@/lib/types";

const TABS = [
  { id: "rooster",   label: "Weekrooster" },
  { id: "dashboard", label: "Dashboard" },
  { id: "heatmap",   label: "Capaciteitskaart" },
] as const;

type TabId = typeof TABS[number]["id"];

export default function RoosterClient({ initialSessies }: { initialSessies: Sessie[] }) {
  const [tab, setTab] = useState<TabId>("rooster");
  const [sessies, setSessies] = useState<Sessie[]>(initialSessies);
  const [laden, setLaden] = useState(false);

  async function herlaad() {
    setLaden(true);
    const res = await fetch("/api/roster");
    if (res.ok) setSessies(await res.json());
    setLaden(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
        <nav className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
                tab === t.id
                  ? "bg-white shadow text-gray-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <div className="flex gap-2">
          <a
            href="/api/export?type=rooster"
            className="flex items-center gap-1.5 text-sm px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
          >
            ⬇ Rooster Excel
          </a>
          <button
            onClick={herlaad}
            disabled={laden}
            className="text-sm px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
          >
            {laden ? "…" : "↻ Vernieuwen"}
          </button>
        </div>
      </div>

      {tab === "rooster"   && <Rooster   sessies={sessies} />}
      {tab === "dashboard" && <Dashboard sessies={sessies} />}
      {tab === "heatmap"   && <Heatmap   sessies={sessies} />}
    </div>
  );
}
