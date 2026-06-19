-- JEKA Digitaal Platform — Supabase schema
-- Uitvoeren in: Supabase Dashboard > SQL Editor

-- Gebruikersprofielen (koppelt aan Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id         UUID PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  naam       TEXT,
  rol        TEXT NOT NULL DEFAULT 'viewer'
               CHECK (rol IN ('admin', 'trainer', 'viewer')),
  avatar     TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Teams (geïmporteerd vanuit Excel via /api/teams of handmatig)
CREATE TABLE IF NOT EXISTS teams (
  team_id        TEXT PRIMARY KEY,
  naam           TEXT NOT NULL,
  categorie      TEXT NOT NULL,
  actief         BOOLEAN NOT NULL DEFAULT TRUE,
  bijzonderheden TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- Ingeplande trainingssessies (output van planner_v2.py)
CREATE TABLE IF NOT EXISTS sessions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id    TEXT NOT NULL,
  dag        TEXT NOT NULL CHECK (dag IN ('MA','DI','WO','DO','VR')),
  dag_label  TEXT,
  start_time TEXT NOT NULL,
  end_time   TEXT NOT NULL,
  veld       TEXT NOT NULL,
  subveld    TEXT,
  prioriteit TEXT,
  season     TEXT NOT NULL DEFAULT '2025-2026',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_season ON sessions(season);
CREATE INDEX IF NOT EXISTS idx_sessions_dag    ON sessions(dag);
CREATE INDEX IF NOT EXISTS idx_sessions_team   ON sessions(team_id);

-- Logboek (notities per sessie)
CREATE TABLE IF NOT EXISTS logbook (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  auteur_id  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  type       TEXT NOT NULL DEFAULT 'notitie'
               CHECK (type IN ('notitie', 'aanwezigheid')),
  inhoud     TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_logbook_session ON logbook(session_id);

-- RLS: schakel in maar gebruik service key vanuit de app
ALTER TABLE profiles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams     ENABLE ROW LEVEL SECURITY;
ALTER TABLE logbook   ENABLE ROW LEVEL SECURITY;

-- Iedereen kan lezen (via service key in Next.js API routes)
CREATE POLICY "Lezen voor iedereen" ON sessions  FOR SELECT USING (true);
CREATE POLICY "Lezen voor iedereen" ON teams     FOR SELECT USING (true);
CREATE POLICY "Lezen voor iedereen" ON logbook   FOR SELECT USING (true);
CREATE POLICY "Lezen voor iedereen" ON profiles  FOR SELECT USING (true);
