"""
FastAPI wrapper around planner_v2.py.
Deploy op Railway; roep aan via POST /replan vanuit de Next.js web app.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

app = FastAPI(title="JEKA Planner API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR   = Path(__file__).parent
EXCEL_FILE = BASE_DIR / "Trainingschema planner v2.xlsx"
JSON_FILE  = BASE_DIR / "roster_export.json"

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY", "")


@app.get("/health")
def health():
    return {"status": "ok", "excel_exists": EXCEL_FILE.exists()}


@app.post("/replan")
async def replan():
    """Draai de planner en importeer het resultaat in Supabase."""
    if not EXCEL_FILE.exists():
        raise HTTPException(404, f"Excel niet gevonden: {EXCEL_FILE.name}")

    result = subprocess.run(
        [sys.executable, str(BASE_DIR / "planner_v2.py"), "--file", str(EXCEL_FILE)],
        capture_output=True,
        text=True,
        cwd=str(BASE_DIR),
    )

    if result.returncode != 0:
        raise HTTPException(500, {"error": "Planner mislukt", "detail": result.stderr})

    if not JSON_FILE.exists():
        raise HTTPException(500, "roster_export.json niet aangemaakt na herplanning")

    sessies = json.loads(JSON_FILE.read_text())

    # Importeer in Supabase (als env vars beschikbaar zijn)
    if SUPABASE_URL and SUPABASE_KEY:
        await _import_to_supabase(sessies)

    return {
        "status": "ok",
        "sessies": len(sessies),
        "output": result.stdout[-2000:],
    }


@app.get("/roster")
def get_roster():
    """Geef het laatste roster terug als JSON."""
    if not JSON_FILE.exists():
        raise HTTPException(404, "Nog geen roster gegenereerd. Roep eerst /replan aan.")
    return json.loads(JSON_FILE.read_text())


async def _import_to_supabase(sessies: list[dict]):
    """Verwijder huidige sessies voor dit seizoen en importeer nieuw roster."""
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=minimal",
    }
    season = "2025-2026"

    async with httpx.AsyncClient() as client:
        # Verwijder bestaande sessies
        await client.delete(
            f"{SUPABASE_URL}/rest/v1/sessions",
            headers=headers,
            params={"season": f"eq.{season}"},
        )

        # Maak nieuwe sessies aan in batches van 100
        rows = [
            {
                "team_id":    s["team_id"],
                "dag":        s["dag"],
                "dag_label":  s.get("dag_label", s["dag"]),
                "start_time": s["start"],
                "end_time":   s["eind"],
                "veld":       s["veld"],
                "subveld":    s.get("subveld"),
                "prioriteit": s.get("prioriteit"),
                "season":     season,
            }
            for s in sessies
        ]
        for i in range(0, len(rows), 100):
            await client.post(
                f"{SUPABASE_URL}/rest/v1/sessions",
                headers=headers,
                json=rows[i : i + 100],
            )
