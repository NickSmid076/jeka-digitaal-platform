import type { Sessie } from "./types";

export const DAGEN = ["MA", "DI", "WO", "DO", "VR"] as const;
export const DAG_LABELS: Record<string, string> = {
  MA: "Maandag", DI: "Dinsdag", WO: "Woensdag", DO: "Donderdag", VR: "Vrijdag",
};
export const VELDEN = ["Veld 6", "Veld 7", "Veld 1", "Veld 2"] as const;

export const PRIO_COLORS: Record<string, string> = {
  onderbouw:          "#AED6F1",
  middenbouw:         "#A9DFBF",
  bovenbouw:          "#F9E79F",
  "senioren-selectie":"#F1948A",
  senioren:           "#F1948A",
  bijzonder:          "#D7BDE2",
};

// Tijdslot helpers (16:00 = slot 0, stap 15 min)
const START_MIN = 960; // 16:00
const STAP_MIN  = 15;
export const N_SLOTS = 27; // tot 22:45

export function slotNaar(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return Math.round((h * 60 + m - START_MIN) / STAP_MIN);
}

export function slotNaarTijd(slot: number): string {
  const min = START_MIN + slot * STAP_MIN;
  const h = Math.floor(min / 60).toString().padStart(2, "0");
  const m = (min % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

export function tijdSlots(): string[] {
  return Array.from({ length: N_SLOTS }, (_, i) => slotNaarTijd(i));
}

// Capaciteit per dag/veld/slot berekenen
export function berekenCapaciteit(sessies: Sessie[]) {
  const cap: Record<string, Record<string, number[]>> = {};
  for (const dag of DAGEN) {
    cap[dag] = {};
    for (const veld of VELDEN) {
      cap[dag][veld] = new Array(N_SLOTS).fill(0);
    }
  }
  for (const s of sessies) {
    const veld = VELDEN.includes(s.veld as typeof VELDEN[number]) ? s.veld : null;
    if (!veld || !cap[s.dag]) continue;
    const start = slotNaar(s.start_time);
    const eind  = slotNaar(s.end_time);
    for (let i = start; i < eind && i < N_SLOTS; i++) {
      cap[s.dag][veld][i] = Math.min(1, cap[s.dag][veld][i] + 0.5);
    }
  }
  return cap;
}

// Categorieën aggregeren voor het dashboard
export function aggregeerPerCategorie(sessies: Sessie[]) {
  const map = new Map<string, { teams: Set<string>; sessies: number }>();
  for (const s of sessies) {
    const cat = s.prioriteit ?? "onbekend";
    if (!map.has(cat)) map.set(cat, { teams: new Set(), sessies: 0 });
    const g = map.get(cat)!;
    g.teams.add(s.team_id);
    g.sessies++;
  }
  return Array.from(map.entries()).map(([cat, g]) => ({
    categorie: cat,
    teams:     g.teams.size,
    sessies:   g.sessies,
  }));
}

// Spreiding per dag
export function spreidingPerDag(sessies: Sessie[]) {
  const map: Record<string, number> = {};
  for (const dag of DAGEN) map[dag] = 0;
  for (const s of sessies) if (map[s.dag] !== undefined) map[s.dag]++;
  return map;
}
