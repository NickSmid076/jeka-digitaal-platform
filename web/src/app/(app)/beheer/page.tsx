import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import BeheerClient from "./BeheerClient";
import type { Team } from "@/lib/types";

export default async function BeheerPage() {
  const session = await auth();
  if (!session) redirect("/login");
  if (!["admin", "trainer"].includes(session.user?.rol ?? "")) redirect("/rooster");

  const { data } = await supabaseAdmin.from("teams").select("*").order("team_id");

  return (
    <BeheerClient
      teams={(data as Team[]) ?? []}
      isAdmin={session.user?.rol === "admin"}
    />
  );
}
