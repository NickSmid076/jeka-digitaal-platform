import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Lazy singletons — initialiseren pas bij eerste gebruik, niet bij module-evaluatie
let _admin: SupabaseClient | null = null;
let _public: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (!_admin) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_KEY;
    if (!url || !key) {
      // Gooi een duidelijke fout zodat Vercel logs exact tonen wat er mist,
      // in plaats van de cryptische NextAuth "Configuration" error.
      throw new Error(
        `[supabase] Ontbrekende env vars — ` +
        `NEXT_PUBLIC_SUPABASE_URL: ${url ? "✓" : "ONTBREEKT"}, ` +
        `SUPABASE_SERVICE_KEY: ${key ? "✓" : "ONTBREEKT"}`,
      );
    }
    _admin = createClient(url, key);
  }
  return _admin;
}

export function getSupabasePublic(): SupabaseClient {
  if (!_public) {
    _public = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
  }
  return _public;
}

// Convenience — werkt als vroegere supabaseAdmin
export const supabaseAdmin = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return (getSupabaseAdmin() as unknown as Record<string | symbol, unknown>)[prop];
  },
});
