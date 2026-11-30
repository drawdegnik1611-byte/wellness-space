import { escapeHtml, renderCelestialEmailLayout } from "./layout";

interface WelcomeEmailProps {
  name: string;
}

export function generateWelcomeEmail({ name }: WelcomeEmailProps): string {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const safeName = escapeHtml(name || "người bạn mới");

  const bodyHtml = `
    <p style="margin:0 0 16px 0; color:#F6EFE2;">
      Xin chào <strong style="color:#FDF0C4;">${safeName}</strong>,
    </p>
    <p style="margin:0 0 16px 0;">
      Cánh cửa nhỏ của <strong style="color:#E8C36A;">Cosmic Cat</strong> đã mở ra chào đón bạn. Những vì sao mất hàng triệu năm để mang ánh sáng đến thế giới này — tại đây, bạn cũng luôn có quyền thả chậm nhịp thở của mình.
    </p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0; background-color:#172347; border:1px solid #2C3A66; border-radius:16px;">
      <tr>
        <td style="padding:20px 22px;">
          <div style="font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#E8C36A; font-weight:600; margin-bottom:10px;">
            &#10022; Bạn có thể bắt đầu từ đây
          </div>
          <p style="margin:0 0 8px 0; font-size:14px; color:#E6EDF9;">
            &bull; Ghé <a href="${siteUrl}/tan-van" style="color:#FDF0C4; text-decoration:underline;">Góc Tản Văn</a> để đọc chậm những trang viết dịu dàng.
          </p>
          <p style="margin:0 0 8px 0; font-size:14px; color:#E6EDF9;">
            &bull; Khám phá <a href="${siteUrl}/tu-sach" style="color:#FDF0C4; text-decoration:underline;">Tủ Sách Chọn Lọc</a> với những ấn phẩm nuôi dưỡng tâm trí.
          </p>
          <p style="margin:0; font-size:14px; color:#E6EDF9;">
            &bull; Tùy chỉnh ảnh đại diện và bút danh trong <a href="${siteUrl}/profile" style="color:#FDF0C4; text-decoration:underline;">Hồ Sơ Cá Nhân</a>.
          </p>
        </td>
      </tr>
    </table>

    <p style="margin:0; font-style:italic; font-family:Georgia, 'Times New Roman', serif; color:#B8C5E0;">
      Chúc bạn luôn tìm thấy những phút giây thật an yên tại góc nhỏ này.
    </p>
  `;

  return renderCelestialEmailLayout({
    preheader: `Chào mừng ${name} gia nhập không gian bình yên của Cosmic Cat.`,
    eyebrow: "Chào Mừng Thành Viên Mới",
    title: "Cánh Cửa Ngân Hà Đã Mở",
    bodyHtml,
    ctaLabel: "Ghé thăm Cosmic Cat",
    ctaUrl: siteUrl,
  });
}