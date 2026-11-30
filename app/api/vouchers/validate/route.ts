import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { evaluateVoucher, type VoucherCartItem } from "@/lib/voucher";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    const subTotal = Number(body.subTotal) || 0;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!code) {
      return NextResponse.json(
        { success: false, error: "Vui lòng nhập mã giảm giá." },
        { status: 400 }
      );
    }

    const voucher = await prisma.voucher.findUnique({ where: { code } });

    let cartItemsWithSku: VoucherCartItem[] | undefined;
    if (voucher?.applicableSkus && rawItems.length > 0) {
      const productIds = rawItems
        .map((it: { productId?: string }) => it.productId)
        .filter(Boolean) as string[];

      const products = await prisma.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, sku: true, price: true, discount: true },
      });

      const productMap = new Map(products.map((p) => [p.id, p]));
      cartItemsWithSku = rawItems.map(
        (it: { productId: string; quantity: number; price: number }) => {
          const prod = productMap.get(it.productId);
          const serverUnitPrice = prod
            ? Math.round(prod.price * (1 - (prod.discount || 0) / 100))
            : Number(it.price) || 0;

          return {
            sku: prod?.sku || null,
            price: serverUnitPrice,
            quantity: Number(it.quantity) || 1,
          };
        }
      );
    }

    const result = evaluateVoucher(voucher, subTotal, cartItemsWithSku);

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