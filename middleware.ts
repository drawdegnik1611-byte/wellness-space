import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback_secret"
);

// Danh sách các trang chỉ ADMIN mới được truy cập (EDITOR gõ thẳng URL sẽ bị đẩy về /admin)
const ADMIN_ONLY_PATHS = [
  "/admin/users",
  "/admin/vouchers",
  "/admin/products/edit",
  "/admin/logs",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;

  if (pathname.startsWith("/admin")) {
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      const { payload } = await jwtVerify(token, SECRET);
      const role = String(payload.role || "").toUpperCase();

      // Chỉ cho phép ADMIN và EDITOR vào khu vực quản trị
      if (role !== "ADMIN" && role !== "EDITOR") {
        return NextResponse.redirect(new URL("/", request.url));
      }

      // Chặn EDITOR truy cập các trang phân quyền, voucher và sửa thông tin/giá sách
      const isAdminOnlyRoute = ADMIN_ONLY_PATHS.some((path) =>
        pathname.startsWith(path)
      );

      if (isAdminOnlyRoute && role !== "ADMIN") {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    } catch {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};