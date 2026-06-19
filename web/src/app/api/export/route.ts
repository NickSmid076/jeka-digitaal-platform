import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import * as XLSX from "xlsx";
import type { Sessie } from "@/lib/types";

const DAGEN = ["MA", "DI", "WO", "DO", "VR"];
const DAG_LABELS: Record<string, string> = {
  MA: "Maandag", DI: "Dinsdag", WO: "Woensdag", DO: "Donderdag", VR: "Vrijdag",
};

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const type = req.nextUrl.searchParams.get("type") ?? "rooster";

  if (type === "rooster") return exportRooster();
  if (type === "teams")   return exportTeams();
  return NextResponse.json({ error: "type moet 'rooster' of 'teams' zijn" }, { status: 400 });
}

async function exportRooster() {
  const { data } = await supabaseAdmin
    .from("sessions")
    .select("*")
    .eq("season", "2025-2026")
    .order("start_time");

  const wb = XLSX.utils.book_new();

  for (const dag of DAGEN) {
    const sessies = (data as Sessie[]).filter((s) => s.dag === dag);
    const rows = sessies.map((s) => ({
      Tijd:       `${s.start_time} – ${s.end_time}`,
      Veld:       s.veld,
      SubVeld:    s.subveld ?? "",
      Team:       s.team_id,
      Categorie:  s.prioriteit ?? "",
      Duur:       berekenDuur(s.start_time, s.end_time),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    // Kolombreedte
    ws["!cols"] = [{ wch: 14 }, { wch: 8 }, { wch: 10 }, { wch: 14 }, { wch: 18 }, { wch: 8 }];
    XLSX.utils.book_append_sheet(wb, ws, DAG_LABELS[dag] ?? dag);
  }

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  return new NextResponse(buf, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="JEKA-rooster-2025-2026.xlsx"',
    },
  });
}

async function exportTeams() {
  const [{ data: teams }, { data: sessies }] = await Promise.all([
    supabaseAdmin.from("teams").select("*").order("team_id"),
    supabaseAdmin.from("sessions").select("team_id, dag, start_time, end_time").eq("season", "2025-2026"),
  ]);

  // Groepeer sessies per team
  const sesMap = new Map<string, { dag: string; tijd: string }[]>();
  for (const s of (sessies as { team_id: string; dag: string; start_time: string; end_time: string }[] ?? [])) {
    if (!sesMap.has(s.team_id)) sesMap.set(s.team_id, []);
    sesMap.get(s.team_id)!.push({ dag: s.dag, tijd: `${s.start_time}–${s.end_time}` });
  }

  const rows = (teams ?? []).map((t: Record<string, unknown>) => {
    const tSessies = sesMap.get(t.team_id as string) ?? [];
    return {
      TeamID:           t.team_id,
      Team_naam:        t.naam,
      Categorie:        t.categorie,
      Actief:           t.actief ? "Ja" : "Nee",
      Bijzonderheden:   t.bijzonderheden ?? "",
      Sessies:          tSessies.length,
      Training_1:       tSessies[0] ? `${tSessies[0].dag} ${tSessies[0].tijd}` : "",
      Training_2:       tSessies[1] ? `${tSessies[1].dag} ${tSessies[1].tijd}` : "",
    };
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = [{ wch: 12 }, { wch: 18 }, { wch: 18 }, { wch: 8 }, { wch: 30 }, { wch: 8 }, { wch: 16 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, ws, "Teams");

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  return new NextResponse(buf, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="JEKA-teams-2025-2026.xlsx"',
    },
  });
}

function berekenDuur(start: string, eind: string): string {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = eind.split(":").map(Number);
  const min = (eh * 60 + em) - (sh * 60 + sm);
  return `${min} min`;
}
