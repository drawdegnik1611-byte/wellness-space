import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { sendEmail } from "@/lib/mail";
import { generateOrderStatusEmail } from "@/lib/emailTemplates";

const VALID_STATUSES = ["PENDING", "PAID", "SHIPPED", "CANCELLED"] as const;
type OrderStatus = (typeof VALID_STATUSES)[number];

// Luồng chuyển trạng thái 1 chiều dành cho EDITOR (chống sửa/hủy đơn đã thu tiền hoặc đã giao)
const EDITOR_ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["PAID", "SHIPPED", "CANCELLED"],
  PAID: ["SHIPPED"],
  SHIPPED: [],
  CANCELLED: [],
};

export async function GET() {
  try {
    const actor = await requireRole(["ADMIN", "EDITOR"]);
    if (!actor) {
      return NextResponse.json(
        { error: "Bạn không có quyền truy cập danh sách đơn hàng." },
        { status: 403 }
      );
    }

    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        orderItems: {
          include: {
            product: {
              select: { title: true, coverImage: true, sku: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error("Lỗi lấy đơn hàng:", error);
    return NextResponse.json({ error: "Lỗi hệ thống" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const actor = await requireRole(["ADMIN", "EDITOR"]);
    if (!actor) {
      return NextResponse.json(
        { error: "Bạn không có quyền cập nhật đơn hàng." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const orderId = String(body.orderId || "").trim();
    const status = String(body.status || "").toUpperCase() as OrderStatus;

    if (!orderId || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Trạng thái đơn hàng không hợp lệ." },
        { status: 400 }
      );
    }

    const { updatedOrder, previousStatus } = await prisma.$transaction(
      async (tx) => {
        const currentOrder = await tx.order.findUnique({
          where: { id: orderId },
          include: {
            orderItems: {
              include: {
                product: { select: { title: true } },
              },
            },
          },
        });

        if (!currentOrder) {
          throw new Error("Không tìm thấy đơn hàng.");
        }

        const currentStatus = currentOrder.status as OrderStatus;
        if (currentStatus === status) {
          return { updatedOrder: currentOrder, previousStatus: currentStatus };
        }

        // Kiểm soát chống gian lận cho EDITOR ở tầng Backend
        if (actor.role === "EDITOR") {
          const allowedNext = EDITOR_ALLOWED_TRANSITIONS[currentStatus] || [];
          if (!allowedNext.includes(status)) {
            throw new Error(
              "Biên tập viên không thể đảo ngược trạng thái hoặc chỉnh sửa đơn đã hoàn tất/đã hủy. Vui lòng báo Admin."
            );
          }
        }

        // LOGIC 1: Chuyển sang HỦY -> Hoàn lại tồn kho
        if (status === "CANCELLED" && currentStatus !== "CANCELLED") {
          for (const item of currentOrder.orderItems) {
            await tx.product.update({
              where: { id: item.productId },
              data: { inStock: { increment: item.quantity } },
            });
          }
        }

        // LOGIC 2: Khôi phục từ HỦY (chỉ ADMIN mới qua được bước kiểm tra trên) -> Trừ lại kho
        if (currentStatus === "CANCELLED" && status !== "CANCELLED") {
          for (const item of currentOrder.orderItems) {
            const product = await tx.product.findUnique({
              where: { id: item.productId },
            });
            if (!product || product.inStock < item.quantity) {
              throw new Error(
                `Sản phẩm "${product?.title || ""}" không đủ tồn kho để khôi phục đơn.`
              );
            }

            await tx.product.update({
              where: { id: item.productId },
              data: { inStock: { decrement: item.quantity } },
            });
          }
        }

        // Chỉ cập nhật duy nhất trường status (bảo toàn thông tin khách & số tiền)
        const order = await tx.order.update({
          where: { id: orderId },
          data: { status },
          include: {
            orderItems: {
              include: {
                product: { select: { title: true } },
              },
            },
          },
        });

        return { updatedOrder: order, previousStatus: currentStatus };
      }
    );

    let emailSent = false;

    if (previousStatus !== status) {
      // 1. Ghi nhật ký kiểm toán
      await logActivity({
        actor,
        action: "ORDER_STATUS",
        targetId: orderId,
        detail: `Đổi trạng thái đơn #${orderId.slice(0, 8).toUpperCase()}: ${previousStatus} → ${status}`,
      });

      // 2. Tự động gửi email thông báo cho khách khi chuyển sang PAID / SHIPPED / CANCELLED
      if (
        (status === "PAID" || status === "SHIPPED" || status === "CANCELLED") &&
        updatedOrder.customerEmail
      ) {
        try {
          const { subject, html } = generateOrderStatusEmail({
            shortOrderId: updatedOrder.id.slice(0, 8).toUpperCase(),
            customerName: updatedOrder.customerName || "Quý khách",
            status,
            totalAmount: updatedOrder.totalAmount,
            paymentMethod: updatedOrder.paymentMethod || "QR",
            address: updatedOrder.address || "",
            items: updatedOrder.orderItems,
          });
          await sendEmail(updatedOrder.customerEmail, subject, html);
          emailSent = true;
        } catch (mailErr) {
          console.error(
            "⚠️ Đổi trạng thái thành công nhưng gửi email thất bại:",
            mailErr
          );
        }
      }
    }

    return NextResponse.json({ success: true, order: updatedOrder, emailSent });
  } catch (error: any) {
    console.error("Lỗi cập nhật đơn hàng:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi hệ thống" },
      { status: 400 }
    );
  }
}