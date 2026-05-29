import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const protectedPaths = ["/dashboard", "/watchlist", "/leads", "/outreach", "/personalization", "/inbox"];
  const isProtectedPath = protectedPaths.some((p) => request.nextUrl.pathname.startsWith(p));
  const session = request.cookies.get("app_session")?.value;

  if (isProtectedPath && !session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/watchlist/:path*", "/leads/:path*", "/outreach/:path*", "/personalization/:path*", "/inbox/:path*"],
};
