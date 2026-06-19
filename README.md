# JEKA Digitaal Platform

Trainingsrooster en logboek voor RKVV JEKA.

## Structuur

```
planner/    Python planneralgoritme (deploy op Railway)
web/        Next.js web app (deploy op Vercel)
supabase/   Database schema (uitvoeren in Supabase)
```

## Lokaal opstarten

### 1. Supabase opzetten
1. Maak een gratis project aan op [supabase.com](https://supabase.com)
2. Voer `supabase/schema.sql` uit in de SQL Editor
3. Kopieer de project URL en keys vanuit Settings → API

### 2. Google OAuth
1. Ga naar [console.cloud.google.com](https://console.cloud.google.com)
2. Maak een OAuth 2.0 Client ID aan (type: Web Application)
3. Voeg `http://localhost:3000/api/auth/callback/google` toe als redirect URI
4. Kopieer Client ID en Secret

### 3. Web app (Next.js)

```bash
cd web
cp .env.example .env.local
# Vul alle waarden in .env.local in

npm install
npm run dev   # → http://localhost:3000
```

### 4. Planner API (FastAPI)

```bash
cd planner
pip install -r requirements.txt
cp .env.example .env
# Vul SUPABASE_URL en SUPABASE_SERVICE_KEY in

uvicorn api:app --reload --port 8000
# → http://localhost:8000
```

Zet `PLANNER_API_URL=http://localhost:8000` in `web/.env.local`.

## Deployment

### Vercel (web app)
1. Push naar GitHub
2. Importeer repo in [vercel.com](https://vercel.com)
3. Stel alle env vars in uit `.env.example`
4. Vercel detecteert Next.js automatisch

### Railway (planner)
1. Maak een nieuw project aan op [railway.app](https://railway.app)
2. Deploy vanuit de `planner/` map (of gebruik de `railway.toml`)
3. Stel `SUPABASE_URL` en `SUPABASE_SERVICE_KEY` in als env vars
4. Kopieer de gegenereerde URL naar `PLANNER_API_URL` in Vercel

## Rollen

| Rol     | Kan doen |
|---------|----------|
| viewer  | Rooster bekijken, notities lezen |
| trainer | + Notities toevoegen/verwijderen |
| admin   | + Teams aan/uit, herplannen, Excel exporteren |

Rollen instellen via Supabase Dashboard → Table Editor → profiles → kolom `rol`.

## Excel exports

- **Rooster** → `/api/export?type=rooster` (tab per dag)
- **Teams** → `/api/export?type=teams` (alle teams met trainingsslotons)

Download-knoppen staan op de Rooster- en Beheerpagina.
