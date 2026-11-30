import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/mail";
import { generateOrderConfirmationEmail } from "@/lib/emailTemplates";
import { evaluateVoucher, type VoucherCartItem } from "@/lib/voucher";

interface CheckoutItemPayload {
  productId: string;
  quantity: number;
  price?: number;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerEmail,
      customerPhone,
      address,
      city,
      note,
      items,
      voucherCode,
      paymentMethod,
    } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Giỏ hàng trống, không thể tạo đơn hàng." },
        { status: 400 }
      );
    }

    // Tính phí vận chuyển (Chống can thiệp từ Client)
    const isHCM = String(city || "").includes("Hồ Chí Minh");
    const shippingFee = isHCM ? 20000 : 35000;
    const normalizedVoucherCode = String(voucherCode || "").trim().toUpperCase();

    // ==========================================
    // TRANSACTION: KIỂM KHO, XÁC THỰC VOUCHER, TẠO ĐƠN & TRỪ KHO
    // ==========================================
    const newOrder = await prisma.$transaction(async (tx) => {
      const verifiedItems: {
        productId: string;
        quantity: number;
        price: number;
      }[] = [];
      const cartItemsWithSku: VoucherCartItem[] = [];
      let subTotal = 0;

      // 1. Kiểm tra tồn kho, lấy đơn giá thật từ DB & gom SKU cho Voucher
      for (const rawItem of items as CheckoutItemPayload[]) {
        const quantity = parseInt(String(rawItem.quantity), 10);
        if (!rawItem.productId || !Number.isInteger(quantity) || quantity <= 0) {
          throw new Error("Số lượng sản phẩm không hợp lệ.");
        }

        const product = await tx.product.findUnique({
          where: { id: rawItem.productId },
        });
        if (!product) {
          throw new Error("Không tìm thấy sản phẩm trong hệ thống.");
        }
        if (product.inStock < quantity) {
          throw new Error(
            `Sách "${product.title}" chỉ còn ${product.inStock} cuốn trong kho.`
          );
        }

        const unitPrice = Math.round(
          product.price * (1 - (product.discount || 0) / 100)
        );

        subTotal += unitPrice * quantity;
        verifiedItems.push({
          productId: product.id,
          quantity,
          price: unitPrice,
        });
        cartItemsWithSku.push({
          sku: product.sku,
          price: unitPrice,
          quantity,
        });
      }

      // 2. Xác thực Voucher từ DB (có kiểm tra SKU áp dụng) & tăng lượt đã dùng
      let discount = 0;
      if (normalizedVoucherCode) {
        const voucher = await tx.voucher.findUnique({
          where: { code: normalizedVoucherCode },
        });

        const check = evaluateVoucher(voucher, subTotal, cartItemsWithSku);
        if (!check.valid) {
          throw new Error(check.error);
        }

        discount = check.discountAmount;

        await tx.voucher.update({
          where: { id: voucher!.id },
          data: { usedCount: { increment: 1 } },
        });
      }

      const totalAmount = Math.max(0, subTotal + shippingFee - discount);

      // 3. Tạo đơn hàng kèm thông tin sách
      const order = await tx.order.create({
        data: {
          customerName,
          customerEmail,
          customerPhone,
          address,
          note: note || null,
          subTotal,
          shippingFee,
          discount,
          totalAmount,
          paymentMethod: paymentMethod || "QR",
          status: "PENDING",
          orderItems: {
            create: verifiedItems,
          },
        },
        include: {
          orderItems: {
            include: { product: true },
          },
        },
      });

      // 4. Trừ số lượng tồn kho
      for (const item of verifiedItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { inStock: { decrement: item.quantity } },
        });
      }

      return order;
    });

    const shortOrderId = newOrder.id.slice(0, 8).toUpperCase();

    // Tạo HTML email từ số liệu đã chốt trong DB
    const emailHtml = generateOrderConfirmationEmail({
      shortOrderId,
      customerName,
      customerPhone,
      address,
      note,
      items: newOrder.orderItems,
      subTotal: newOrder.subTotal,
      shippingFee: newOrder.shippingFee,
      discount: newOrder.discount,
      totalAmount: newOrder.totalAmount,
    });

    // ==========================================
    // GỬI EMAIL AN TOÀN
    // ==========================================
    try {
      await sendEmail(
        customerEmail,
        `[Cosmic Cat] Xác nhận đơn hàng #${shortOrderId}`,
        emailHtml
      );
    } catch (mailErr) {
      console.error("⚠️ LỖI GỬI EMAIL NHƯNG ĐƠN HÀNG ĐÃ LƯU:", mailErr);
    }

    return NextResponse.json({ success: true, orderId: newOrder.id });
  } catch (error: any) {
    console.error("❌ LỖI SẬP API CHECKOUT:", error);
    return NextResponse.json(
      {
        error:
          error.message || "Lỗi hệ thống máy chủ, vui lòng thử lại sau.",
      },
      { status: 400 }
    );
  }
}