// 本机练习允许游客访问，其他路径需校验会话。
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose/jwt/verify";

const JWT_SECRET = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "";

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  const publicPaths = [
    "/",
    "/discover",
    "/companion",
    "/settings",
    "/memories",
    "/chat",
    "/practice",
    "/api/chat",
    "/api/auth",
    "/api/cron",
    "/auth/login",
    "/auth/register",
    "/_next/static",
    "/_next/image",
    "/favicon.ico",
    "/favicon.svg",
  ];

  const isPublic = publicPaths.some((p) => path === p || path.startsWith(`${p}/`));

  if (isPublic) {
    return NextResponse.next();
  }

  const token = request.cookies.get("auth_token");

  if (!token) {
    const url = new URL("/auth/login", request.url);
    url.searchParams.set("redirect", path);
    return NextResponse.redirect(url);
  }

  try {
    if (JWT_SECRET.length < 32) throw new Error();
    const { payload } = await jwtVerify(token.value, new TextEncoder().encode(JWT_SECRET), {
      algorithms: ["HS256"],
      requiredClaims: ["exp", "userId"],
    });
    if (typeof payload.userId !== "string" || !payload.userId) throw new Error();
    return NextResponse.next();
  } catch {
    const url = new URL("/auth/login", request.url);
    url.searchParams.set("redirect", path);
    return NextResponse.redirect(url);
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
