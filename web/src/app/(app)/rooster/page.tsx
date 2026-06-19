import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import RoosterClient from "./RoosterClient";
import type { Sessie } from "@/lib/types";

export default async function RoosterPage() {
  await auth(); // session already checked by layout

  const { data } = await supabaseAdmin
    .from("sessions")
    .select("*")
    .eq("season", "2025-2026")
    .order("dag")
    .order("start_time");

  const sessies: Sessie[] = data ?? [];

  return <RoosterClient initialSessies={sessies} />;
}
