export { auth as middleware } from "@/lib/auth";

export const config = {
  matcher: [
    // Bescherm alle (app) routes; sla auth API en statische bestanden over
    "/((?!login|api/auth|_next/static|_next/image|favicon.ico).*)",
  ],
};
