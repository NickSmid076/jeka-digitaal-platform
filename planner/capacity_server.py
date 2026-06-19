#!/usr/bin/env python3
"""
JEKA Capaciteitsmanager Server
Start met: python3 capacity_server.py
Opent automatisch http://localhost:5051
"""

import json
import subprocess
import sys
import webbrowser
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from threading import Timer

import openpyxl

BASE     = Path(__file__).parent
APP_DIR  = BASE / "capacity_app"
ROSTER   = BASE / "roster_export.json"
EXCEL    = BASE / "Trainingschema planner v2.xlsx"

MIME = {".html": "text/html", ".css": "text/css", ".js": "application/javascript",
        ".json": "application/json", ".ico": "image/x-icon"}


def lees_teams_excel():
    """Lees alle teams uit het Excel DATA-blad (inclusief inactieve)."""
    if not EXCEL.exists():
        return {"teams": [], "error": "Excel bestand niet gevonden"}
    try:
        wb = openpyxl.load_workbook(str(EXCEL), read_only=True, data_only=True)
        ws = wb["DATA"]
        headers = {}
        for cell in ws[1]:
            if cell.value:
                headers[cell.value] = cell.column - 1
        teams = []
        for row in ws.iter_rows(min_row=2, values_only=True):
            if not any(row):
                continue
            team_id   = row[headers.get("TeamID", 0)]
            team_naam = row[headers.get("Team_naam", 1)]
            categorie = row[headers.get("Categorie", 2)]
            actief    = row[headers.get("Actief", 3)]
            bijz      = row[headers.get("Bijzonderheden", 4)]
            if not team_naam:
                continue
            is_actief = actief is True or str(actief).upper() in ("TRUE", "1")
            teams.append({
                "team_id":        str(team_id) if team_id else str(team_naam),
                "team_naam":      str(team_naam),
                "categorie":      str(categorie) if categorie else "",
                "actief":         is_actief,
                "bijzonderheden": str(bijz) if bijz else "",
            })
        wb.close()
        return {"teams": teams}
    except Exception as e:
        return {"teams": [], "error": str(e)}


def zet_team_actief(team_id, actief):
    """Zet de Actief-waarde van een team in het Excel DATA-blad."""
    if not EXCEL.exists():
        return {"ok": False, "error": "Excel bestand niet gevonden"}
    try:
        wb = openpyxl.load_workbook(str(EXCEL))
        ws = wb["DATA"]
        headers = {cell.value: cell.column for cell in ws[1] if cell.value}
        actief_col = headers.get("Actief")
        team_id_col = headers.get("TeamID")
        team_naam_col = headers.get("Team_naam")
        if not actief_col:
            return {"ok": False, "error": "Kolom 'Actief' niet gevonden"}
        gevonden = False
        for row in ws.iter_rows(min_row=2):
            id_val   = row[team_id_col - 1].value   if team_id_col else None
            naam_val = row[team_naam_col - 1].value if team_naam_col else None
            if str(id_val) == team_id or str(naam_val) == team_id:
                row[actief_col - 1].value = actief
                gevonden = True
        if not gevonden:
            return {"ok": False, "error": f"Team '{team_id}' niet gevonden"}
        wb.save(str(EXCEL))
        wb.close()
        return {"ok": True, "team_id": team_id, "actief": actief}
    except Exception as e:
        return {"ok": False, "error": str(e)}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?")[0]
        if path in ("/", "/index.html"):
            self._file(APP_DIR / "index.html", "text/html")
        elif path == "/api/roster":
            self._file(ROSTER, "application/json")
        elif path == "/api/teams":
            self._json(lees_teams_excel())
        else:
            fp  = APP_DIR / path.lstrip("/")
            ext = fp.suffix.lower()
            if fp.is_file():
                self._file(fp, MIME.get(ext, "application/octet-stream"))
            else:
                self.send_error(404)

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        body   = self.rfile.read(length)

        if self.path == "/api/refresh":
            try:
                r = subprocess.run(
                    [sys.executable, str(BASE / "planner_v2.py"), "--file", str(EXCEL)],
                    capture_output=True, text=True, cwd=str(BASE),
                )
                self._json({
                    "ok":     r.returncode == 0,
                    "output": r.stdout[-3000:] if r.stdout else "",
                    "error":  r.stderr[-500:]  if r.stderr else "",
                })
            except Exception as e:
                self.send_error(500, str(e))

        elif self.path == "/api/teams/toggle":
            try:
                payload  = json.loads(body)
                team_id  = payload["team_id"]
                actief   = bool(payload["actief"])
                result   = zet_team_actief(team_id, actief)
                self._json(result)
            except (KeyError, json.JSONDecodeError) as e:
                self.send_error(400, str(e))
            except Exception as e:
                self.send_error(500, str(e))

        else:
            self.send_error(404)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def _file(self, path, ct):
        try:
            data = Path(path).read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", ct)
            self._cors()
            self.end_headers()
            self.wfile.write(data)
        except FileNotFoundError:
            self.send_error(404)

    def _json(self, obj):
        data = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self._cors()
        self.end_headers()
        self.wfile.write(data)

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def log_message(self, fmt, *args):
        pass


if __name__ == "__main__":
    port   = 5051
    server = HTTPServer(("localhost", port), Handler)
    url    = f"http://localhost:{port}"
    print(f"JEKA Capaciteitsmanager → {url}")
    print("Druk Ctrl+C om te stoppen.")
    Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer gestopt.")
