"use client";

import { useState } from "react";
import type { Team } from "@/lib/types";

interface Props {
  teams: Team[];
  isAdmin: boolean;
}

export default function BeheerClient({ teams: initTeams, isAdmin }: Props) {
  const [teams, setTeams]           = useState<Team[]>(initTeams);
  const [herplan, setHerplan]       = useState<"idle" | "bezig" | "ok" | "fout">("idle");
  const [herplanMsg, setHerplanMsg] = useState("");
  const [zoek, setZoek]             = useState("");
  const [catFilter, setCatFilter]   = useState("");

  const categorieën = Array.from(new Set(teams.map((t) => t.categorie))).sort();

  const zichtbaar = teams.filter((t) => {
    const matchZoek = t.team_id.toLowerCase().includes(zoek.toLowerCase()) ||
                      t.naam.toLowerCase().includes(zoek.toLowerCase());
    const matchCat  = !catFilter || t.categorie === catFilter;
    return matchZoek && matchCat;
  });

  async function toggleActief(team: Team) {
    const nieuw = !team.actief;
    setTeams((prev) =>
      prev.map((t) => t.team_id === team.team_id ? { ...t, actief: nieuw } : t),
    );
    await fetch("/api/teams", {
      method:  "PATCH",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ team_id: team.team_id, actief: nieuw }),
    });
  }

  async function startHerplan() {
    setHerplan("bezig");
    setHerplanMsg("");
    const res = await fetch("/api/planner", { method: "POST" });
    const body = await res.json();
    if (res.ok) {
      setHerplan("ok");
      setHerplanMsg(`✓ Herplan klaar — ${body.sessies} sessies ingepland.`);
    } else {
      setHerplan("fout");
      setHerplanMsg(`✗ Fout: ${JSON.stringify(body.error)}`);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Beheer</h1>

      {/* Herplan sectie (alleen admin) */}
      {isAdmin && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-700 mb-2">Rooster herplannen</h2>
          <p className="text-sm text-gray-500 mb-4">
            Start de planneralgoritme opnieuw. Dit kan 1-2 minuten duren.
          </p>
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={startHerplan}
              disabled={herplan === "bezig"}
              className="bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-50 transition"
            >
              {herplan === "bezig" ? "Bezig…" : "↻ Herplannen"}
            </button>
            <a
              href="/api/export?type=rooster"
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition"
            >
              ⬇ Rooster Excel
            </a>
            <a
              href="/api/export?type=teams"
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition"
            >
              ⬇ Teams Excel
            </a>
          </div>
          {herplanMsg && (
            <p className={`mt-3 text-sm ${herplan === "ok" ? "text-green-700" : "text-red-600"}`}>
              {herplanMsg}
            </p>
          )}
        </div>
      )}

      {/* Teams tabel */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex gap-3 flex-wrap mb-4">
          <input
            value={zoek}
            onChange={(e) => setZoek(e.target.value)}
            placeholder="Zoek team…"
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-44"
          />
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm"
          >
            <option value="">Alle categorieën</option>
            {categorieën.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-gray-400 border-b border-gray-100">
              <tr>
                <th className="text-left py-2">Team</th>
                <th className="text-left py-2">Categorie</th>
                <th className="text-left py-2">Bijzonderheden</th>
                {isAdmin && <th className="text-center py-2">Actief</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {zichtbaar.map((t) => (
                <tr key={t.team_id} className={!t.actief ? "opacity-40" : ""}>
                  <td className="py-2 font-medium">{t.team_id}</td>
                  <td className="py-2 text-gray-600 capitalize">{t.categorie}</td>
                  <td className="py-2 text-gray-400 text-xs">{t.bijzonderheden ?? "—"}</td>
                  {isAdmin && (
                    <td className="py-2 text-center">
                      <button
                        onClick={() => toggleActief(t)}
                        className={`w-10 h-5 rounded-full transition-colors ${
                          t.actief ? "bg-green-500" : "bg-gray-200"
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full bg-white shadow transform transition-transform mx-0.5 ${
                            t.actief ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
