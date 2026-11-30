import { escapeHtml, renderCelestialEmailLayout } from "./layout";

interface OrderEmailItem {
  quantity: number;
  price: number;
  product?: {
    title?: string | null;
  } | null;
}

export interface OrderConfirmationEmailProps {
  shortOrderId: string;
  customerName: string;
  customerPhone: string;
  address: string;
  note?: string | null;
  items: OrderEmailItem[];
  subTotal: number;
  shippingFee: number;
  discount: number;
  totalAmount: number;
}

export function generateOrderConfirmationEmail(
  data: OrderConfirmationEmailProps
): string {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const orderItemsHtml = data.items
    .map((item) => {
      const title = escapeHtml(item.product?.title || "Ấn phẩm Cosmic Cat");
      const lineTotal = Math.round(item.price * item.quantity);
      return `
        <tr>
          <td style="padding:12px 8px 12px 0; border-bottom:1px dashed #2A365E; color:#F6EFE2; font-size:14px;">
            <strong style="font-weight:600;">${title}</strong>
          </td>
          <td align="center" style="padding:12px 8px; border-bottom:1px dashed #2A365E; color:#96A6CC; font-size:13px; white-space:nowrap;">
            x${item.quantity}
          </td>
          <td align="right" style="padding:12px 0 12px 8px; border-bottom:1px dashed #2A365E; color:#FDF0C4; font-size:14px; font-weight:700; white-space:nowrap;">
            ${lineTotal.toLocaleString("vi-VN")}đ
          </td>
        </tr>`;
    })
    .join("");

  const shippingLabel =
    data.shippingFee === 0
      ? '<span style="color:#34D399; font-weight:600;">Miễn phí</span>'
      : `${Math.round(data.shippingFee).toLocaleString("vi-VN")}đ`;

  const bodyHtml = `
    <p style="margin:0 0 14px 0; color:#F6EFE2; font-size:16px;">
      Chào <strong style="color:#FDF0C4;">${escapeHtml(data.customerName)}</strong>,
    </p>
    <p style="margin:0 0 20px 0;">
      Cảm ơn bạn đã tin tưởng và đặt sách tại <strong style="color:#E8C36A;">Cosmic Cat</strong>. Đơn hàng <strong style="color:#FDF0C4;">#${escapeHtml(data.shortOrderId)}</strong> của bạn đã được hệ thống ghi nhận thành công.
    </p>

    <!-- Lưu ý quá trình kiểm duyệt thanh toán từ Admin -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px; background-color:#1F2138; border-left:4px solid #E8C36A; border-radius:0 12px 12px 0;">
      <tr>
        <td style="padding:14px 18px; font-size:13px; line-height:1.65; color:#F5E5B8;">
          <strong style="color:#FDF0C4;">&#9201; Quá trình kiểm duyệt:</strong> Đội ngũ quản trị sẽ cần một chút thời gian để đối soát tình trạng thanh toán và xác nhận đơn hàng trước khi tiến hành đóng gói. Chúng tôi sẽ gửi sách đến tay bạn trong thời gian sớm nhất!
        </td>
      </tr>
    </table>

    <!-- Thông tin nhận hàng -->
    <div style="font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#E8C36A; font-weight:600; margin-bottom:10px;">
      &#10022; Thông tin nhận hàng
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px; background-color:#172347; border:1px solid #2C3A66; border-radius:16px;">
      <tr>
        <td style="padding:18px 20px; font-size:14px; line-height:1.75; color:#D9E2F5;">
          <div><strong style="color:#F6EFE2;">Người nhận:</strong> ${escapeHtml(data.customerName)}</div>
          <div><strong style="color:#F6EFE2;">Điện thoại:</strong> ${escapeHtml(data.customerPhone)}</div>
          <div><strong style="color:#F6EFE2;">Địa chỉ:</strong> ${escapeHtml(data.address)}</div>
          ${
            data.note
              ? `<div><strong style="color:#F6EFE2;">Ghi chú:</strong> <span style="color:#F3D583;">${escapeHtml(data.note)}</span></div>`
              : ""
          }
        </td>
      </tr>
    </table>

    <!-- Chi tiết đơn hàng -->
    <div style="font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#E8C36A; font-weight:600; margin-bottom:8px;">
      &#10022; Chi tiết đơn hàng
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:20px;">
      ${orderItemsHtml}
    </table>

    <!-- Tổng thanh toán -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:26px; background-color:#0D1530; border:1px solid #2C3A66; border-radius:16px;">
      <tr>
        <td style="padding:18px 20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:14px;">
            <tr>
              <td style="padding:4px 0; color:#96A6CC;">Tạm tính</td>
              <td align="right" style="padding:4px 0; color:#F6EFE2; font-weight:600;">${Math.round(data.subTotal).toLocaleString("vi-VN")}đ</td>
            </tr>
            <tr>
              <td style="padding:4px 0; color:#96A6CC;">Phí vận chuyển</td>
              <td align="right" style="padding:4px 0; color:#F6EFE2;">${shippingLabel}</td>
            </tr>
            <tr>
              <td style="padding:4px 0; color:#96A6CC;">Giảm giá Voucher</td>
              <td align="right" style="padding:4px 0; color:#34D399; font-weight:600;">-${Math.round(data.discount).toLocaleString("vi-VN")}đ</td>
            </tr>
            <tr>
              <td colspan="2" style="padding:12px 0 8px 0;">
                <div style="height:1px; background-color:#242E52;"></div>
              </td>
            </tr>
            <tr>
              <td style="padding:4px 0; font-family:Georgia, 'Times New Roman', serif; font-size:16px; font-weight:700; color:#F6EFE2;">Tổng thanh toán</td>
              <td align="right" style="padding:4px 0; font-family:Georgia, 'Times New Roman', serif; font-size:21px; font-weight:700; color:#E8C36A;">
                ${Math.round(data.totalAmount).toLocaleString("vi-VN")}đ
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <p style="margin:0; text-align:center; font-size:13px; color:#96A6CC;">
      Nếu bạn cần thay đổi thông tin hoặc muốn <strong style="color:#F6EFE2;">hủy đơn hàng</strong>, vui lòng nhấp vào nút bên dưới:
    </p>
  `;

  return renderCelestialEmailLayout({
    preheader: `Đơn hàng #${data.shortOrderId} của bạn tại Cosmic Cat đã được ghi nhận.`,
    eyebrow: `Mã đơn hàng #${data.shortOrderId}`,
    title: "Xác Nhận Đơn Hàng",
    bodyHtml,
    ctaLabel: "Tra cứu / Hủy đơn hàng",
    ctaUrl: `${appUrl}/orders`,
  });
}