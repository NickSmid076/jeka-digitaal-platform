import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || session.user?.rol !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sessies = await req.json();
  if (!Array.isArray(sessies)) {
    return NextResponse.json({ error: "Verwacht een array van sessies" }, { status: 400 });
  }

  const season = "2025-2026";

  // Verwijder bestaande sessies voor dit seizoen
  await supabaseAdmin.from("sessions").delete().eq("season", season);

  const rows = sessies.map((s: Record<string, unknown>) => ({
    team_id:    s.team_id,
    dag:        s.dag,
    dag_label:  s.dag_label ?? s.dag,
    start_time: s.start,
    end_time:   s.eind,
    veld:       s.veld,
    subveld:    s.subveld ?? null,
    prioriteit: s.prioriteit ?? null,
    season,
  }));

  const { error } = await supabaseAdmin.from("sessions").insert(rows);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true, ingevoerd: rows.length });
}
