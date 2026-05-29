/**
 * Middleware — V2 直通模式
 *
 * 纯前端产品，不拦截任何路由。
 * 后续接入后端时再启用 auth 中间件。
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
