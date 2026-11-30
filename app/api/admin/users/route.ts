import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { logActivity } from "@/lib/audit";

const ALLOWED_ROLES = ["ADMIN", "EDITOR", "USER"] as const;
type AllowedRole = (typeof ALLOWED_ROLES)[number];

// Chống dò mã Passcode: sai quá 5 lần sẽ khóa 15 phút theo tài khoản thao tác
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const passcodeAttempts = new Map<
  string,
  { count: number; lockedUntil: number }
>();

function isValidPasscode(input: string, expected: string): boolean {
  const bufInput = Buffer.from(input, "utf8");
  const bufExpected = Buffer.from(expected, "utf8");
  if (bufInput.length !== bufExpected.length) return false;
  return crypto.timingSafeEqual(bufInput, bufExpected);
}

// GET: Lấy danh sách thành viên
export async function GET() {
  try {
    const admin = await requireRole(["ADMIN"]);
    if (!admin) {
      return NextResponse.json(
        { error: "Bạn không có quyền truy cập chức năng này." },
        { status: 403 }
      );
    }

    const superAdminEmail = (process.env.SUPER_ADMIN_EMAIL || "")
      .trim()
      .toLowerCase();

    const rawUsers = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        displayName: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
      },
    });

    const users = rawUsers.map((u) => ({
      ...u,
      isOwner:
        Boolean(superAdminEmail) &&
        u.email.trim().toLowerCase() === superAdminEmail,
    }));

    return NextResponse.json({
      success: true,
      currentAdminId: admin.id,
      users,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách người dùng:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách thành viên." },
      { status: 500 }
    );
  }
}

// PATCH: Cập nhật quyền (có bảo vệ Owner + Passcode cho thao tác đụng vào ADMIN)
export async function PATCH(req: Request) {
  try {
    const admin = await requireRole(["ADMIN"]);
    if (!admin) {
      return NextResponse.json(
        { error: "Chỉ quản trị viên (ADMIN) mới được phân quyền." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const targetUserId = String(body.userId || "").trim();
    const nextRole = String(body.role || "").toUpperCase() as AllowedRole;
    const passcode = String(body.passcode || "").trim();

    if (!targetUserId || !ALLOWED_ROLES.includes(nextRole)) {
      return NextResponse.json(
        { error: "Dữ liệu phân quyền không hợp lệ." },
        { status: 400 }
      );
    }

    if (targetUserId === admin.id && nextRole !== "ADMIN") {
      return NextResponse.json(
        { error: "Bạn không thể tự hạ quyền tài khoản Admin đang đăng nhập." },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, email: true, role: true },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "Không tìm thấy tài khoản cần phân quyền." },
        { status: 404 }
      );
    }

    // LỚP 1: Khóa cứng tài khoản Chủ sở hữu gốc (SUPER_ADMIN_EMAIL)
    const superAdminEmail = (process.env.SUPER_ADMIN_EMAIL || "")
      .trim()
      .toLowerCase();
    if (
      superAdminEmail &&
      existingUser.email.trim().toLowerCase() === superAdminEmail &&
      nextRole !== "ADMIN"
    ) {
      return NextResponse.json(
        { error: "Không thể hạ quyền tài khoản Chủ sở hữu hệ thống." },
        { status: 403 }
      );
    }

    // LỚP 2: Bắt buộc nhập Passcode nếu hạ quyền ADMIN hoặc nâng ai đó lên ADMIN
    const touchesAdminRole =
      existingUser.role === "ADMIN" || nextRole === "ADMIN";

    if (touchesAdminRole && existingUser.role !== nextRole) {
      const configuredPasscode = (process.env.ADMIN_PASSCODE || "").trim();
      if (!configuredPasscode) {
        return NextResponse.json(
          {
            error:
              "Hệ thống chưa cấu hình ADMIN_PASSCODE trong .env nên đã khóa thay đổi quyền Admin.",
          },
          { status: 500 }
        );
      }

      // Kiểm tra trạng thái tạm khóa do nhập sai nhiều lần
      const now = Date.now();
      const attempt = passcodeAttempts.get(admin.id);
      if (attempt && attempt.lockedUntil > now) {
        const remainMin = Math.ceil((attempt.lockedUntil - now) / 60000);
        return NextResponse.json(
          {
            error: `Bạn đã nhập sai mã bảo mật quá nhiều lần. Vui lòng thử lại sau ${remainMin} phút.`,
          },
          { status: 429 }
        );
      }

      if (!passcode || !isValidPasscode(passcode, configuredPasscode)) {
        const nextCount = (attempt?.count || 0) + 1;
        const lockedUntil =
          nextCount >= MAX_FAILED_ATTEMPTS ? now + LOCK_DURATION_MS : 0;
        passcodeAttempts.set(admin.id, { count: nextCount, lockedUntil });

        const remaining = Math.max(0, MAX_FAILED_ATTEMPTS - nextCount);
        return NextResponse.json(
          {
            error:
              remaining > 0
                ? `Mã Passcode không chính xác (còn ${remaining} lần thử).`
                : "Nhập sai quá 5 lần. Chức năng phân quyền Admin tạm khóa 15 phút.",
            requirePasscode: true,
          },
          { status: 401 }
        );
      }

      // Nhập đúng -> Xóa bộ đếm lỗi
      passcodeAttempts.delete(admin.id);
    }

    const updatedUser = await prisma.user.update({
      where: { id: targetUserId },
      data: { role: nextRole },
      select: {
        id: true,
        name: true,
        displayName: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
      },
    });

    if (existingUser.role !== nextRole) {
      await logActivity({
        actor: admin,
        action: "USER_ROLE",
        targetId: targetUserId,
        detail: `Đổi quyền tài khoản ${updatedUser.email}: ${existingUser.role} → ${nextRole}`,
      });
    }

    return NextResponse.json({
      success: true,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Lỗi cập nhật phân quyền:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật quyền thành viên lúc này." },
      { status: 500 }
    );
  }
}