"use client";

import { useState } from "react";
import type { Sessie } from "@/lib/types";
import {
  DAGEN, DAG_LABELS, VELDEN, PRIO_COLORS,
  slotNaar, slotNaarTijd, N_SLOTS,
} from "@/lib/roosterUtils";
import SessionModal from "./SessionModal";

interface Props {
  sessies: Sessie[];
}

const SUBVELDEN = ["A", "B"] as const;

export default function Rooster({ sessies }: Props) {
  const [veldFilter, setVeldFilter] = useState<string>("Veld 6");
  const [actieveSessie, setActieveSessie] = useState<Sessie | null>(null);

  const velden = veldFilter ? [veldFilter] : VELDEN;

  // Bouw een grid: dag → veld → subveld → slot → sessie
  const grid: Record<string, Record<string, Record<string, (Sessie | null)[]>>> = {};
  for (const dag of DAGEN) {
    grid[dag] = {};
    for (const veld of VELDEN) {
      grid[dag][veld] = { A: new Array(N_SLOTS).fill(null), B: new Array(N_SLOTS).fill(null) };
    }
  }

  for (const s of sessies) {
    if (!grid[s.dag]?.[s.veld]) continue;
    const sub = s.subveld?.slice(-1) ?? "A"; // "Veld 6A" → "A"
    const subKey = (sub === "B") ? "B" : "A";
    const start = slotNaar(s.start_time);
    const eind  = slotNaar(s.end_time);
    for (let i = start; i < eind && i < N_SLOTS; i++) {
      grid[s.dag][s.veld][subKey][i] = s;
    }
  }

  return (
    <div>
      {/* Veld toggle */}
      <div className="flex gap-2 flex-wrap mb-4">
        {[...VELDEN, ""].map((v) => (
          <button
            key={v || "alle"}
            onClick={() => setVeldFilter(v)}
            className={`px-3 py-1.5 rounded text-sm font-medium transition border ${
              veldFilter === v
                ? "bg-green-700 text-white border-green-700"
                : "bg-white text-gray-700 border-gray-200 hover:border-green-400"
            }`}
          >
            {v || "Alle velden"}
          </button>
        ))}
      </div>

      {/* Legenda */}
      <div className="flex gap-4 flex-wrap mb-4 text-xs">
        {Object.entries(PRIO_COLORS).map(([cat, kleur]) => (
          <span key={cat} className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-4 rounded" style={{ background: kleur }} />
            {cat}
          </span>
        ))}
      </div>

      {/* Rooster per dag */}
      {DAGEN.map((dag) => (
        <details key={dag} open className="mb-4 border border-gray-200 rounded-lg overflow-hidden">
          <summary className="bg-gray-50 px-4 py-2 font-semibold text-gray-700 cursor-pointer select-none">
            {DAG_LABELS[dag]}
          </summary>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-600">
                  <th className="sticky left-0 bg-gray-100 px-2 py-1 text-left w-16">Tijd</th>
                  {velden.map((veld) =>
                    SUBVELDEN.map((sub) => (
                      <th key={veld + sub} className="px-2 py-1 text-center border-l border-gray-200">
                        {veld}{sub}
                      </th>
                    )),
                  )}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: N_SLOTS }, (_, slot) => {
                  const tijd = slotNaarTijd(slot);
                  const isHalf = slot % 4 === 0; // heel uur
                  return (
                    <tr key={slot} className={isHalf ? "border-t border-gray-200" : ""}>
                      <td className="sticky left-0 bg-white px-2 text-gray-400 w-16">
                        {isHalf ? tijd : ""}
                      </td>
                      {velden.map((veld) =>
                        SUBVELDEN.map((sub) => {
                          const s = grid[dag][veld][sub][slot];
                          const volgende = grid[dag][veld][sub][slot + 1];
                          const isStart = s && (slot === 0 || grid[dag][veld][sub][slot - 1] !== s);
                          const isEind  = s && !volgende;

                          if (!s) return (
                            <td key={veld + sub} className="border-l border-gray-100 h-4" />
                          );

                          if (!isStart) return (
                            <td
                              key={veld + sub}
                              className="border-l border-gray-100 h-4"
                              style={{ background: PRIO_COLORS[s.prioriteit ?? ""] ?? "#f0f0f0", opacity: 0.5 }}
                            />
                          );

                          // Tel hoeveel slots deze sessie duurt
                          let n = 0;
                          while (slot + n < N_SLOTS && grid[dag][veld][sub][slot + n] === s) n++;

                          return (
                            <td
                              key={veld + sub}
                              rowSpan={n}
                              className="border-l border-gray-200 px-1 py-0.5 cursor-pointer hover:brightness-95 transition align-top"
                              style={{ background: PRIO_COLORS[s.prioriteit ?? ""] ?? "#f0f0f0" }}
                              onClick={() => setActieveSessie(s)}
                            >
                              <div className="font-semibold leading-tight">{s.team_id}</div>
                              <div className="text-gray-600 text-[10px]">
                                {s.start_time}–{s.end_time}
                              </div>
                            </td>
                          );
                        }),
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </details>
      ))}

      {actieveSessie && (
        <SessionModal
          sessie={actieveSessie}
          onClose={() => setActieveSessie(null)}
        />
      )}
    </div>
  );
}
