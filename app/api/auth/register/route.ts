import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sendEmail } from "@/lib/mail";
import { generateWelcomeEmail } from "@/lib/emailTemplates";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Vui lòng điền đầy đủ họ tên, email và mật khẩu." },
        { status: 400 }
      );
    }

    // Kiểm tra trùng email trước khi tạo
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { error: "Email này đã được đăng ký. Vui lòng đăng nhập." },
        { status: 400 }
      );
    }

    // Mã hóa mật khẩu
    const hashedPassword = await bcrypt.hash(password, 10);

    // Tài khoản đầu tiên nhận quyền ADMIN, các tài khoản sau là USER
    const userCount = await prisma.user.count();
    const assignedRole = userCount === 0 ? "ADMIN" : "USER";

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: assignedRole,
      },
    });

    // Chờ gửi xong Email chào mừng (bọc try/catch để không làm hỏng đăng ký nếu SMTP lỗi)
    try {
      const welcomeHtml = generateWelcomeEmail({ name: newUser.name || name });
      await sendEmail(
        newUser.email,
        "✦ Chào mừng bạn đến với Cosmic Cat!",
        welcomeHtml
      );
    } catch (mailErr) {
      console.error("⚠️ LỖI GỬI EMAIL CHÀO MỪNG:", mailErr);
    }

    return NextResponse.json({ success: true, role: assignedRole });
  } catch (error) {
    console.error("❌ LỖI ĐĂNG KÝ TÀI KHOẢN:", error);
    return NextResponse.json(
      { error: "Không thể tạo tài khoản lúc này, vui lòng thử lại sau." },
      { status: 500 }
    );
  }
}