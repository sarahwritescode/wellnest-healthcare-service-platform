import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { AUTH_COOKIE_NAME } from "@wellnest/shared";

// Next.js runs this file BEFORE a protected page is sent to the browser.
// It only asks: "does this visitor have a login cookie?" If not, they go to the login page right away,
// so a logged-out visitor never sees a flash of the dashboard.
//
// This is a convenience, not the real security:
// - It cannot check the cookie is valid or which role the user has (only Express can verify the token).
// - Express still checks the token and the role on every API call, and the pages still use RequireUser / RequireRole.
export function proxy(request: NextRequest) {
  if (request.cookies.has(AUTH_COOKIE_NAME)) return NextResponse.next();

  const login = new URL("/login", request.url);
  // Remember where they wanted to go, so the login page can send them back afterwards.
  login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(login);
}

// Only these private areas are checked. The doctor list (/doctors) stays public, but a single doctor's page needs a login.
// Public pages, /api and static files are never touched.
export const config = {
  matcher: ["/dashboard/:path*", "/profile", "/payment/:path*", "/doctors/:id"],
};
