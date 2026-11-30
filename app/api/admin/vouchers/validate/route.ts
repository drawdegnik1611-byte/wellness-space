import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { evaluateVoucher } from "@/lib/voucher";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    const subTotal = Number(body.subTotal) || 0;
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

    if (!code) {
      return NextResponse.json(
        { success: false, error: "Vui lòng nhập mã giảm giá." },
        { status: 400 }
      );
    }

    const voucher = await prisma.voucher.findUnique({ where: { code } });
    const result = evaluateVoucher(voucher, subTotal);

    if (!result.valid) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      code: result.code,
      discountAmount: result.discountAmount,
    });
  } catch (error) {
    console.error("Lỗi kiểm tra voucher:", error);
    return NextResponse.json(
      { success: false, error: "Không thể kiểm tra mã giảm giá lúc này." },
      { status: 500 }
    );
  }
}