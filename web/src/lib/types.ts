export type Rol = "admin" | "trainer" | "viewer";

export interface Profiel {
  id: string;
  email: string;
  naam: string | null;
  rol: Rol;
  avatar: string | null;
}

export interface Sessie {
  id: string;
  team_id: string;
  dag: string;
  dag_label: string;
  start_time: string;
  end_time: string;
  veld: string;
  subveld: string | null;
  prioriteit: string | null;
  season: string;
}

export interface LogboekEntry {
  id: string;
  session_id: string;
  auteur_id: string;
  type: "notitie" | "aanwezigheid";
  inhoud: string;
  created_at: string;
  auteur?: { naam: string | null; email: string };
}

export interface Team {
  team_id: string;
  naam: string;
  categorie: string;
  actief: boolean;
  bijzonderheden: string | null;
}
