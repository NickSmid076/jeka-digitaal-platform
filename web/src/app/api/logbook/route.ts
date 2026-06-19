import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const session_id = req.nextUrl.searchParams.get("session_id");
  if (!session_id) return NextResponse.json({ error: "session_id vereist" }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("logbook")
    .select("*, auteur:profiles(naam, email)")
    .eq("session_id", session_id)
    .order("created_at");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { session_id, inhoud, type = "notitie" } = await req.json();
  if (!session_id || !inhoud?.trim()) {
    return NextResponse.json({ error: "session_id en inhoud zijn vereist" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("logbook")
    .insert({
      session_id,
      auteur_id: session.user?.id,
      inhoud: inhoud.trim(),
      type,
    })
    .select("*, auteur:profiles(naam, email)")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
