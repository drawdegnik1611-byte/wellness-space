import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { logActivity } from "@/lib/audit";

export async function GET() {
  try {
    const admin = await requireRole(["ADMIN"]);
    if (!admin) {
      return NextResponse.json(
        { error: "Chỉ Quản trị viên mới được xem danh sách voucher." },
        { status: 403 }
      );
    }

    const vouchers = await prisma.voucher.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, vouchers });
  } catch (error) {
    console.error("Lỗi tải voucher:", error);
    return NextResponse.json({ error: "Lỗi hệ thống." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireRole(["ADMIN"]);
    if (!admin) {
      return NextResponse.json(
        { error: "Chỉ Quản trị viên mới được tạo voucher." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const code = String(body.code || "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");
    const discountType = body.discountType === "PERCENT" ? "PERCENT" : "FIXED";
    const discountValue = parseInt(body.discountValue, 10) || 0;
    const minOrderValue = Math.max(0, parseInt(body.minOrderValue, 10) || 0);
    const maxDiscount =
      body.maxDiscount !== "" && body.maxDiscount != null
        ? Math.max(0, parseInt(body.maxDiscount, 10) || 0)
        : null;
    const usageLimit =
      body.usageLimit !== "" && body.usageLimit != null
        ? Math.max(1, parseInt(body.usageLimit, 10) || 1)
        : null;
    const expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

    const normalizedSkus = Array.from(
      new Set(
        String(body.applicableSkus || "")
          .split(";")
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      )
    );
    const applicableSkus =
      normalizedSkus.length > 0 ? normalizedSkus.join(";") : null;

    if (code.length < 3 || code.length > 24) {
      return NextResponse.json(
        { error: "Mã voucher cần dài từ 3 đến 24 ký tự (không dấu cách)." },
        { status: 400 }
      );
    }

    if (discountValue <= 0) {
      return NextResponse.json(
        { error: "Mức giảm giá phải lớn hơn 0." },
        { status: 400 }
      );
    }

    if (discountType === "PERCENT" && discountValue > 100) {
      return NextResponse.json(
        { error: "Mức giảm phần trăm không được vượt quá 100%." },
        { status: 400 }
      );
    }

    const existing = await prisma.voucher.findUnique({ where: { code } });
    if (existing) {
      return NextResponse.json(
        { error: `Mã "${code}" đã tồn tại.` },
        { status: 400 }
      );
    }

    const voucher = await prisma.voucher.create({
      data: {
        code,
        discountType,
        discountValue,
        minOrderValue,
        maxDiscount: discountType === "PERCENT" ? maxDiscount : null,
        usageLimit,
        applicableSkus,
        expiresAt,
        isActive: true,
      },
    });

    const discountDesc =
      voucher.discountType === "PERCENT"
        ? `${voucher.discountValue}%`
        : `${voucher.discountValue.toLocaleString("vi-VN")}đ`;
    const scopeDesc = voucher.applicableSkus
      ? `SKU: ${voucher.applicableSkus.split(";").join(", ")}`
      : "toàn bộ sản phẩm";

    await logActivity({
      actor: admin,
      action: "VOUCHER_MANAGE",
      targetId: voucher.id,
      detail: `Tạo voucher ${voucher.code} (-${discountDesc}, áp dụng: ${scopeDesc})`,
    });

    return NextResponse.json({ success: true, voucher });
  } catch (error) {
    console.error("Lỗi tạo voucher:", error);
    return NextResponse.json(
      { error: "Không thể tạo voucher lúc này." },
      { status: 500 }
    );
  }
}

// Bật / Tắt trạng thái kích hoạt voucher
export async function PATCH(req: Request) {
  try {
    const admin = await requireRole(["ADMIN"]);
    if (!admin) {
      return NextResponse.json(
        { error: "Chỉ Quản trị viên mới được chỉnh sửa voucher." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const id = String(body.id || "").trim();
    const isActive = Boolean(body.isActive);

    if (!id) {
      return NextResponse.json({ error: "Thiếu ID voucher." }, { status: 400 });
    }

    const voucher = await prisma.voucher.update({
      where: { id },
      data: { isActive },
    });

    await logActivity({
      actor: admin,
      action: "VOUCHER_MANAGE",
      targetId: voucher.id,
      detail: `${isActive ? "Kích hoạt" : "Tạm tắt"} voucher ${voucher.code}`,
    });

    return NextResponse.json({ success: true, voucher });
  } catch (error) {
    console.error("Lỗi cập nhật voucher:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật voucher." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await requireRole(["ADMIN"]);
    if (!admin) {
      return NextResponse.json(
        { error: "Chỉ Quản trị viên mới được xóa voucher." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Thiếu ID voucher." }, { status: 400 });
    }

    const deletedVoucher = await prisma.voucher.delete({ where: { id } });

    await logActivity({
      actor: admin,
      action: "VOUCHER_MANAGE",
      targetId: id,
      detail: `Xóa voucher ${deletedVoucher.code}`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Lỗi xóa voucher:", error);
    return NextResponse.json(
      { error: "Không thể xóa voucher." },
      { status: 500 }
    );
  }
}