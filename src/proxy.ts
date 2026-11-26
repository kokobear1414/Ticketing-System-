import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, dashboardPath, decodeSession } from "@/lib/session-token";

const ROLE_PREFIXES = { ADMIN: "/admin", TECHNICIAN: "/technician", STAFF: "/staff" } as const;

// Optimistic role checks only: read the session cookie, never query the database.
// Real authorization happens in lib/dal.ts.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = decodeSession(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === "/" || pathname === "/login") {
    return session ? NextResponse.redirect(new URL(dashboardPath(session.role), request.url)) : NextResponse.next();
  }

  const isProtected = Object.values(ROLE_PREFIXES).some((prefix) => pathname.startsWith(prefix));
  if (!isProtected) return NextResponse.next();

  if (!session) return NextResponse.redirect(new URL("/login", request.url));
  if (!pathname.startsWith(ROLE_PREFIXES[session.role])) {
    return NextResponse.redirect(new URL(dashboardPath(session.role), request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|ico)$).*)"],
};
