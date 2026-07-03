import { NextResponse, type NextRequest } from "next/server";

/**
 * GoonerBoard Auth Proxy
 *
 * Protected routes: /chat/* and /dm/*
 * Auth is stored in the Zustand persisted store under the key "goonboard-store"
 * in localStorage. Since Proxy (middleware) runs on the Edge and has no access
 * to localStorage, we set a lightweight session cookie on login/onboard and
 * check it here instead.
 *
 * Cookie: "gb_session" = "1" when logged in, cleared on logout.
 */

const PUBLIC_PATHS = ["/login", "/onboard", "/_next", "/favicon.ico"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths through without any check
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Allow static assets
  if (pathname.match(/\.(png|jpg|jpeg|svg|ico|webp|css|js|woff2?)$/)) {
    return NextResponse.next();
  }

  // Check for session cookie
  const session = request.cookies.get("gb_session");

  // Redirect unauthenticated users to /login
  if (!session?.value && (pathname.startsWith("/chat") || pathname.startsWith("/dm"))) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/chat/:path*", "/dm/:path*", "/onboard"],
};
