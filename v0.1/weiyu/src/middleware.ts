/**
 * Middleware - 认证中间件
 *
 * 检查用户登录状态，实现登录状态差异化体验。
 * 未登录可以"看"，登录了才能"用"。
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.NEXTAUTH_SECRET || "weiyu-secret-key";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  const publicPaths = [
    "/",
    "/discover",
    "/auth/login",
    "/auth/register",
    "/_next/static",
    "/_next/image",
    "/favicon.ico",
  ];
  
  const isPublic = publicPaths.some(p => path.startsWith(p));
  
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
    jwt.verify(token.value, JWT_SECRET);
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
