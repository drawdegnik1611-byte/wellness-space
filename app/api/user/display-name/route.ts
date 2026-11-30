import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import * as jose from "jose";
import prisma from "@/lib/prisma";

const COOLDOWN_DAYS = 30;
const COOLDOWN_MS = COOLDOWN_DAYS * 24 * 60 * 60 * 1000;

export async function PATCH(req: Request) {
  try {
    // 1. Xác thực người dùng bằng jose (khớp với avatar/route.ts)
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Chưa đăng nhập." },
        { status: 401 }
      );
    }

    let userId: string;
    try {
      const secret = new TextEncoder().encode(
        process.env.JWT_SECRET || "fallback_secret"
      );
      const { payload } = await jose.jwtVerify(token, secret);
      userId = (payload.id || payload.userId) as string;
    } catch {
      return NextResponse.json(
        { success: false, error: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại." },
        { status: 401 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Phiên đăng nhập không hợp lệ." },
        { status: 401 }
      );
    }

    // 2. Kiểm tra tên hiển thị đầu vào
    const body = await req.json();
    const displayName = String(body.displayName || "").trim();

    if (displayName.length < 2 || displayName.length > 40) {
      return NextResponse.json(
        { success: false, error: "Tên hiển thị cần có từ 2 đến 40 ký tự." },
        { status: 400 }
      );
    }

    // 3. Kiểm tra giới hạn 30 ngày / 1 lần
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        displayName: true,
        displayNameUpdatedAt: true,
      },
    });

    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy tài khoản." },
        { status: 404 }
      );
    }

    if (currentUser.displayName === displayName) {
      return NextResponse.json(
        { success: false, error: "Tên hiển thị mới đang trùng với tên hiện tại." },
        { status: 400 }
      );
    }

    if (currentUser.displayNameUpdatedAt) {
      const elapsed =
        Date.now() - new Date(currentUser.displayNameUpdatedAt).getTime();
      if (elapsed < COOLDOWN_MS) {
        const remainingDays = Math.ceil(
          (COOLDOWN_MS - elapsed) / (24 * 60 * 60 * 1000)
        );
        const nextDate = new Date(
          new Date(currentUser.displayNameUpdatedAt).getTime() + COOLDOWN_MS
        ).toLocaleDateString("vi-VN");

        return NextResponse.json(
          {
            success: false,
            error: `Bạn chỉ có thể đổi tên hiển thị mỗi 30 ngày một lần. Vui lòng thử lại sau ${remainingDays} ngày (từ ${nextDate}).`,
          },
          { status: 429 }
        );
      }
    }

    // 4. Lưu tên hiển thị & mốc thời gian mới
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        displayName,
        displayNameUpdatedAt: new Date(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        displayName: true,
        displayNameUpdatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      user: updatedUser,
      message: "Đã cập nhật tên hiển thị thành công!",
    });
  } catch (error) {
    console.error("Lỗi cập nhật tên hiển thị:", error);
    return NextResponse.json(
      { success: false, error: "Không thể cập nhật tên hiển thị lúc này." },
      { status: 500 }
    );
  }
}