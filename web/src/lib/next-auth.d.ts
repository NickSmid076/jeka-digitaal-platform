import type { Rol } from "./types";

declare module "next-auth" {
  interface Session {
    user: {
      id:    string;
      name:  string | null;
      email: string;
      image: string | null;
      rol:   Rol;
    };
  }
}
