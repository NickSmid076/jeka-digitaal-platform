"use client";

import { useState } from "react";
import type { Sessie } from "@/lib/types";
import { DAGEN, DAG_LABELS, VELDEN, berekenCapaciteit, N_SLOTS, slotNaarTijd } from "@/lib/roosterUtils";

export default function Heatmap({ sessies }: { sessies: Sessie[] }) {
  const [veld, setVeld] = useState<string>("all");
  const cap = berekenCapaciteit(sessies);

  function getKleur(v: number): string {
    if (v <= 0)   return "#f8f8f8";
    if (v < 0.5)  return "#e8f8e8";
    if (v < 0.8)  return "#fff3cd";
    if (v < 1.0)  return "#fcd199";
    return "#f8d7da";
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <div className="flex items-center gap-4 flex-wrap mb-4">
        <select
          value={veld}
          onChange={(e) => setVeld(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm"
        >
          <option value="all">Alle velden (gemiddeld)</option>
          {VELDEN.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
        <div className="flex gap-3 text-xs">
          {[
            { label: "Vrij",    kleur: "#e8f8e8" },
            { label: "50-79%",  kleur: "#fff3cd" },
            { label: "80-99%",  kleur: "#fcd199" },
            { label: "Vol",     kleur: "#f8d7da" },
          ].map((l) => (
            <span key={l.label} className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded border border-gray-200" style={{ background: l.kleur }} />
              {l.label}
            </span>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="text-xs border-collapse w-full">
          <thead>
            <tr>
              <th className="w-12 text-left text-gray-400 pb-1">Tijd</th>
              {DAGEN.map((dag) => (
                <th key={dag} className="px-1 pb-1 text-gray-600 text-center">
                  {DAG_LABELS[dag].slice(0, 2)}.
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: N_SLOTS }, (_, slot) => {
              const tijd = slotNaarTijd(slot);
              const isHalf = slot % 4 === 0;
              return (
                <tr key={slot}>
                  <td className="text-gray-400 pr-2 text-right">{isHalf ? tijd : ""}</td>
                  {DAGEN.map((dag) => {
                    let v: number;
                    if (veld === "all") {
                      const vals = VELDEN.map((vel) => cap[dag][vel][slot]);
                      v = vals.reduce((a, b) => a + b, 0) / vals.length;
                    } else {
                      v = cap[dag][veld]?.[slot] ?? 0;
                    }
                    return (
                      <td
                        key={dag}
                        title={`${DAG_LABELS[dag]} ${tijd}: ${Math.round(v * 100)}%`}
                        className="border border-white"
                        style={{ background: getKleur(v), width: 40, height: 8 }}
                      />
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
