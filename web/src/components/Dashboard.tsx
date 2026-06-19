"use client";

import type { Sessie } from "@/lib/types";
import { DAGEN, DAG_LABELS, aggregeerPerCategorie, spreidingPerDag } from "@/lib/roosterUtils";

export default function Dashboard({ sessies }: { sessies: Sessie[] }) {
  const teams     = new Set(sessies.map((s) => s.team_id)).size;
  const perCat    = aggregeerPerCategorie(sessies);
  const perDag    = spreidingPerDag(sessies);
  const maxDag    = Math.max(...Object.values(perDag), 1);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* KPI kaarten */}
      <div className="grid grid-cols-2 gap-3 md:col-span-2">
        {[
          { label: "Ingeplande sessies", waarde: sessies.length },
          { label: "Actieve teams",      waarde: teams },
          { label: "Seizoen",            waarde: "2025-2026" },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <div className="text-2xl font-bold text-green-700">{k.waarde}</div>
            <div className="text-sm text-gray-500 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Per categorie */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-700 mb-3">Sessies per categorie</h3>
        <table className="w-full text-sm">
          <thead className="text-gray-400 text-xs">
            <tr>
              <th className="text-left py-1">Categorie</th>
              <th className="text-right py-1">Teams</th>
              <th className="text-right py-1">Sessies</th>
            </tr>
          </thead>
          <tbody>
            {perCat.map((r) => (
              <tr key={r.categorie} className="border-t border-gray-50">
                <td className="py-1.5 capitalize">{r.categorie}</td>
                <td className="text-right text-gray-600">{r.teams}</td>
                <td className="text-right text-gray-600">{r.sessies}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Spreiding per dag */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-700 mb-3">Spreiding per dag</h3>
        <div className="space-y-2">
          {DAGEN.map((dag) => (
            <div key={dag} className="flex items-center gap-3 text-sm">
              <div className="w-16 text-gray-500">{DAG_LABELS[dag].slice(0, 2)}.</div>
              <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                <div
                  className="bg-green-600 h-4 rounded-full transition-all"
                  style={{ width: `${(perDag[dag] / maxDag) * 100}%` }}
                />
              </div>
              <div className="w-6 text-right text-gray-600 font-medium">{perDag[dag]}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
