export interface OrderStatusEmailItem {
    quantity: number;
    price: number;
    product?: {
      title: string;
    } | null;
  }
  
  export interface OrderStatusEmailProps {
    shortOrderId: string;
    customerName: string;
    status: "PAID" | "SHIPPED" | "CANCELLED";
    totalAmount: number;
    paymentMethod: string;
    address: string;
    items: OrderStatusEmailItem[];
  }
  
  export function generateOrderStatusEmail({
    shortOrderId,
    customerName,
    status,
    totalAmount,
    paymentMethod,
    address,
    items,
  }: OrderStatusEmailProps): { subject: string; html: string } {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  
    const statusConfig = {
      PAID: {
        subject: `[Cosmic Cat] Đã nhận thanh toán cho đơn hàng #${shortOrderId}`,
        eyebrow: "XÁC NHẬN THANH TOÁN",
        heading: "Chúng tôi đã nhận được khoản thanh toán",
        badgeColor: "#38BDF8",
        badgeBg: "rgba(56, 189, 248, 0.14)",
        badgeText: "ĐÃ THANH TOÁN",
        message:
          "Cảm ơn bạn đã hoàn tất chuyển khoản. Đội ngũ Cosmic Cat đang cẩn thận đóng gói các ấn phẩm và sẽ sớm bàn giao cho đơn vị vận chuyển.",
      },
      SHIPPED: {
        subject: `[Cosmic Cat] Đơn hàng #${shortOrderId} đã được giao hoàn tất`,
        eyebrow: "HOÀN TẤT ĐƠN HÀNG",
        heading: "Những trang sách đã đến tay bạn",
        badgeColor: "#34D399",
        badgeBg: "rgba(16, 185, 129, 0.14)",
        badgeText: "ĐÃ GIAO HÀNG",
        message:
          "Đơn hàng của bạn đã được giao thành công. Chúc bạn có những giờ phút đọc sách thật bình yên cùng Cosmic Cat. Nếu có bất kỳ vấn đề nào về chất lượng ấn phẩm, đừng ngại phản hồi ngay email này nhé.",
      },
      CANCELLED: {
        subject: `[Cosmic Cat] Thông báo hủy đơn hàng #${shortOrderId}`,
        eyebrow: "CẬP NHẬT ĐƠN HÀNG",
        heading: "Đơn hàng của bạn đã được hủy",
        badgeColor: "#FB7185",
        badgeBg: "rgba(244, 63, 94, 0.14)",
        badgeText: "ĐÃ HỦY ĐƠN",
        message:
          paymentMethod === "QR"
            ? "Đơn hàng của bạn đã được hủy trên hệ thống. Nếu bạn đã thực hiện chuyển khoản trước đó, vui lòng phản hồi trực tiếp email này kèm ảnh biên lai để Cosmic Cat hỗ trợ hoàn tiền nhanh nhất."
            : "Đơn hàng của bạn đã được hủy theo yêu cầu hoặc do quá thời hạn xác nhận. Rất mong sẽ được đón tiếp bạn tại Tủ sách Cosmic Cat trong một dịp gần nhất.",
      },
    }[status];
  
    const itemsHtml = items
      .map(
        (item) => `
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid rgba(232,195,106,0.14);color:#F3EDE2;font-size:14px;">
              ${item.product?.title || "Ấn phẩm Cosmic Cat"}
              <span style="color:#94A3B8;font-size:12px;"> × ${item.quantity}</span>
            </td>
            <td style="padding:10px 0;border-bottom:1px solid rgba(232,195,106,0.14);text-align:right;color:#E8C36A;font-size:14px;font-weight:600;white-space:nowrap;">
              ${Math.round(item.price * item.quantity).toLocaleString("vi-VN")}đ
            </td>
          </tr>
        `
      )
      .join("");
  
    const html = `
      <div style="margin:0;padding:32px 16px;background-color:#070B18;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#E2E8F0;">
        <div style="max-width:600px;margin:0 auto;background-color:#0F172A;border:1px solid rgba(232,195,106,0.35);border-radius:20px;overflow:hidden;">
          <div style="height:3px;background:linear-gradient(90deg,transparent,#E8C36A,transparent);"></div>
  
          <div style="padding:36px 32px 24px;text-align:center;border-bottom:1px solid rgba(232,195,106,0.15);">
            <p style="margin:0 0 10px;font-size:11px;letter-spacing:3px;color:#E8C36A;font-weight:600;">
              ✦ ${statusConfig.eyebrow} ✦
            </p>
            <h1 style="margin:0 0 8px;font-family:Georgia,serif;font-size:28px;color:#F8E4A8;letter-spacing:2px;">
              COSMIC CAT
            </h1>
            <p style="margin:0 0 18px;font-family:Georgia,serif;font-size:18px;color:#FFFFFF;">
              ${statusConfig.heading}
            </p>
            <span style="display:inline-block;padding:6px 16px;border-radius:999px;background-color:${statusConfig.badgeBg};border:1px solid ${statusConfig.badgeColor};color:${statusConfig.badgeColor};font-size:11px;font-weight:700;letter-spacing:1.5px;">
              ${statusConfig.badgeText} • #${shortOrderId}
            </span>
          </div>
  
          <div style="padding:28px 32px;">
            <p style="margin:0 0 14px;font-size:15px;color:#F8FAFC;">
              Xin chào <strong>${customerName}</strong>,
            </p>
            <p style="margin:0 0 24px;font-size:14px;line-height:1.7;color:#CBD5E1;">
              ${statusConfig.message}
            </p>
  
            <div style="background-color:#162038;border:1px solid rgba(232,195,106,0.2);border-radius:14px;padding:18px 20px;margin-bottom:24px;">
              <p style="margin:0 0 10px;font-size:11px;letter-spacing:2px;color:#E8C36A;font-weight:600;">
                CHI TIẾT ĐƠN HÀNG #${shortOrderId}
              </p>
              <table style="width:100%;border-collapse:collapse;">
                ${itemsHtml}
                <tr>
                  <td style="padding-top:14px;color:#CBD5E1;font-size:14px;font-weight:600;">
                    Tổng thanh toán (${paymentMethod === "QR" ? "VietQR" : "COD"})
                  </td>
                  <td style="padding-top:14px;text-align:right;color:#F8E4A8;font-size:18px;font-weight:700;">
                    ${Math.round(totalAmount).toLocaleString("vi-VN")}đ
                  </td>
                </tr>
              </table>
              <p style="margin:14px 0 0;padding-top:12px;border-top:1px dashed rgba(232,195,106,0.2);font-size:12px;color:#94A3B8;line-height:1.6;">
                <strong style="color:#E2E8F0;">Địa chỉ nhận hàng:</strong> ${address}
              </p>
            </div>
  
            <div style="text-align:center;margin-top:26px;">
              <a href="${appUrl}/orders" style="display:inline-block;padding:12px 28px;border-radius:999px;background:linear-gradient(135deg,#F5DC8E,#C8922A);color:#0D1530;font-size:12px;font-weight:700;text-decoration:none;letter-spacing:1.5px;text-transform:uppercase;">
                Theo dõi đơn hàng của tôi
              </a>
            </div>
          </div>
  
          <div style="padding:18px 32px;text-align:center;background-color:#0B1120;border-top:1px solid rgba(232,195,106,0.12);font-size:12px;color:#64748B;">
            Email này được gửi tự động từ Cosmic Cat • Cảm ơn bạn đã đồng hành cùng chúng tôi.
          </div>
        </div>
      </div>
    `;
  
    return { subject: statusConfig.subject, html };
  }