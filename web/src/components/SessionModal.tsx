"use client";

import { useEffect, useState, useRef } from "react";
import type { LogboekEntry, Sessie } from "@/lib/types";
import { DAG_LABELS } from "@/lib/roosterUtils";
import { useSession } from "next-auth/react";

interface Props {
  sessie: Sessie;
  onClose: () => void;
}

export default function SessionModal({ sessie, onClose }: Props) {
  const { data: authSession } = useSession();
  const [entries, setEntries]   = useState<LogboekEntry[]>([]);
  const [tekst, setTekst]       = useState("");
  const [laden, setLaden]       = useState(true);
  const [versturen, setVersturen] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    laadEntries();
    textRef.current?.focus();
  }, [sessie.id]);

  async function laadEntries() {
    setLaden(true);
    const res = await fetch(`/api/logbook?session_id=${sessie.id}`);
    if (res.ok) setEntries(await res.json());
    setLaden(false);
  }

  async function verstuurNotitie() {
    if (!tekst.trim()) return;
    setVersturen(true);
    const res = await fetch("/api/logbook", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ session_id: sessie.id, inhoud: tekst }),
    });
    if (res.ok) {
      setTekst("");
      await laadEntries();
    }
    setVersturen(false);
  }

  async function verwijder(id: string) {
    await fetch(`/api/logbook/${id}`, { method: "DELETE" });
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  const mijnId = authSession?.user?.id;
  const rol    = authSession?.user?.rol;

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-xl text-gray-800">{sessie.team_id}</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {DAG_LABELS[sessie.dag] ?? sessie.dag} · {sessie.start_time}–{sessie.end_time} · {sessie.veld}
              {sessie.subveld ? ` (${sessie.subveld})` : ""}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Logboek */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
            Logboek
          </h3>
          {laden ? (
            <p className="text-sm text-gray-400">Laden…</p>
          ) : entries.length === 0 ? (
            <p className="text-sm text-gray-400 italic">Nog geen notities. Voeg de eerste toe!</p>
          ) : (
            entries.map((e) => (
              <div key={e.id} className="bg-gray-50 rounded-lg px-4 py-3 text-sm">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="font-medium text-gray-700">
                      {e.auteur?.naam ?? e.auteur?.email ?? "Onbekend"}
                    </span>
                    <span className="text-gray-400 text-xs ml-2">
                      {new Date(e.created_at).toLocaleString("nl-NL", {
                        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                      })}
                    </span>
                  </div>
                  {(e.auteur_id === mijnId || rol === "admin") && (
                    <button
                      onClick={() => verwijder(e.id)}
                      className="text-gray-300 hover:text-red-400 text-xs transition"
                    >
                      Verwijder
                    </button>
                  )}
                </div>
                <p className="text-gray-700 mt-1 whitespace-pre-wrap">{e.inhoud}</p>
              </div>
            ))
          )}
        </div>

        {/* Notitie toevoegen */}
        <div className="border-t border-gray-100 p-5">
          <textarea
            ref={textRef}
            value={tekst}
            onChange={(e) => setTekst(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) verstuurNotitie();
            }}
            placeholder="Voeg een notitie toe… (Ctrl+Enter om te verzenden)"
            rows={3}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <div className="flex justify-end mt-2">
            <button
              onClick={verstuurNotitie}
              disabled={!tekst.trim() || versturen}
              className="bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-40 transition"
            >
              {versturen ? "Verzenden…" : "Opslaan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
