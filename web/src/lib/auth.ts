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
      // Maak profiel aan als het nog niet bestaat
      const { error } = await getSupabaseAdmin()
        .from("profiles")
        .upsert(
          {
            id: user.id,
            email: user.email!,
            naam: user.name,
            avatar: user.image,
          },
          { onConflict: "email", ignoreDuplicates: true },
        );
      if (error) console.error("Profiel upsert fout:", error.message);
      return true;
    },

    async session({ session, token }) {
      if (session.user && token.sub) {
        // Haal rol op uit Supabase
        const { data } = await getSupabaseAdmin()
          .from("profiles")
          .select("id, rol")
          .eq("email", session.user.email!)
          .single();

        session.user.id  = data?.id ?? token.sub;
        session.user.rol = data?.rol ?? "viewer";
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
