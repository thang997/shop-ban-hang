import { type NextRequest, NextResponse } from "next/server";
import { isValidSession, SESSION_COOKIE } from "@/lib/auth";

/**
 * 1. admin.<tên-miền>/... được chuyển ngầm sang /admin/...
 *    (shopban.vn = landing, admin.shopban.vn = trang quản trị, chung 1 project)
 * 2. Mọi trang /admin (trừ /admin/login) phải đăng nhập.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host") ?? "";
  const onAdminHost = host.startsWith("admin.");

  let adminPath: string | null = null;
  if (pathname.startsWith("/admin")) adminPath = pathname;
  else if (onAdminHost) adminPath = `/admin${pathname === "/" ? "" : pathname}`;

  if (!adminPath) return NextResponse.next();

  const isLogin = adminPath === "/admin/login";
  if (!isLogin && !(await isValidSession(request.cookies.get(SESSION_COOKIE)?.value))) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = onAdminHost ? "/login" : "/admin/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  if (adminPath !== pathname) {
    const url = request.nextUrl.clone();
    url.pathname = adminPath;
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)"],
};
