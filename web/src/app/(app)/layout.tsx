import { auth, signOut } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/login");

  const rol = session.user?.rol ?? "viewer";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-green-800 text-white shadow-md">
        <div className="max-w-screen-xl mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚽</span>
            <span className="font-bold text-lg tracking-tight">RKVV JEKA</span>
          </div>
          <nav className="flex items-center gap-1">
            <NavLink href="/rooster">Rooster</NavLink>
            {(rol === "admin" || rol === "trainer") && (
              <NavLink href="/beheer">Beheer</NavLink>
            )}
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-sm opacity-75 hidden sm:inline">
              {session.user?.name} ({rol})
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1 rounded transition">
                Uitloggen
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-screen-xl mx-auto w-full px-4 py-6">
        {children}
      </main>
    </div>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="px-4 py-2 rounded hover:bg-white/10 transition text-sm font-medium"
    >
      {children}
    </Link>
  );
}
