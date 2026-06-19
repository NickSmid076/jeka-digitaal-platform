import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { getSupabaseAdmin } from "@/lib/supabase";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      try {
        // user.id is de Google OAuth sub (geen UUID) — gebruik crypto.randomUUID()
        // voor nieuwe profielen. ignoreDuplicates: true zorgt dat bestaande profielen
        // ongewijzigd blijven (enkel INSERT, nooit UPDATE op bestaande email).
        const { error } = await getSupabaseAdmin()
          .from("profiles")
          .upsert(
            {
              id:     crypto.randomUUID(),
              email:  user.email!,
              naam:   user.name ?? null,
              avatar: user.image ?? null,
            },
            { onConflict: "email", ignoreDuplicates: true },
          );
        if (error) {
          console.error("[auth] signIn — Supabase upsert mislukt:", JSON.stringify(error));
        }
      } catch (e) {
        // Vang alle uncaught exceptions op zodat NextAuth NOOIT "Configuration" gooit
        // door een Supabase-fout. Login gaat gewoon door.
        console.error("[auth] signIn — onverwachte fout:", e);
      }
      return true;
    },

    async session({ session, token }) {
      if (session.user) {
        try {
          const { data, error } = await getSupabaseAdmin()
            .from("profiles")
            .select("id, rol")
            .eq("email", session.user.email!)
            .maybeSingle(); // maybeSingle() gooit GEEN error als er 0 rijen zijn

          if (error) {
            console.error("[auth] session — Supabase select mislukt:", JSON.stringify(error));
          }

          session.user.id  = data?.id  ?? token.sub ?? "";
          session.user.rol = data?.rol ?? "viewer";
        } catch (e) {
          console.error("[auth] session — onverwachte fout:", e);
          session.user.id  = token.sub ?? "";
          session.user.rol = "viewer";
        }
      }
      return session;
    },

    async jwt({ token }) {
      return token;
    },
  },
  pages: {
    signIn: "/login",
  },
});
