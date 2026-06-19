import { signIn } from "@/lib/auth";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-700 to-green-900">
      <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center gap-6 w-full max-w-sm">
        <div className="text-5xl">⚽</div>
        <h1 className="text-2xl font-bold text-gray-800">RKVV JEKA</h1>
        <p className="text-gray-500 text-sm text-center">
          Digitaal trainingsplatform voor trainers, bestuur en vrijwilligers.
        </p>
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/rooster" });
          }}
          className="w-full"
        >
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-3 bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-700 font-medium shadow hover:shadow-md transition"
          >
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#4285F4" d="M44.5 20H24v8.5h11.7C34.2 32.9 29.6 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l6-6C34.4 6.1 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.2-4z"/>
            </svg>
            Inloggen met Google
          </button>
        </form>
      </div>
    </div>
  );
}
