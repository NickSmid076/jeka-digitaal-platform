import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  // Controleer eigenaar (tenzij admin)
  if (session.user?.rol !== "admin") {
    const { data } = await supabaseAdmin
      .from("logbook")
      .select("auteur_id")
      .eq("id", id)
      .single();

    if (!data || data.auteur_id !== session.user?.id) {
      return NextResponse.json({ error: "Niet toegestaan" }, { status: 403 });
    }
  }

  const { error } = await supabaseAdmin.from("logbook").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return new NextResponse(null, { status: 204 });
}
