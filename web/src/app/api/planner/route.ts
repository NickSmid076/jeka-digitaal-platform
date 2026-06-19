import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function POST() {
  const session = await auth();
  if (!session || session.user?.rol !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const plannerUrl = process.env.PLANNER_API_URL;
  if (!plannerUrl) {
    return NextResponse.json({ error: "PLANNER_API_URL niet geconfigureerd" }, { status: 503 });
  }

  const resp = await fetch(`${plannerUrl}/replan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(120_000), // max 2 min
  });

  const body = await resp.json();
  if (!resp.ok) {
    return NextResponse.json({ error: body }, { status: 502 });
  }

  return NextResponse.json(body);
}
