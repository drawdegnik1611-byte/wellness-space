export function escapeHtml(str: string | null | undefined): string {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  
  interface CelestialEmailLayoutOptions {
    preheader: string;
    eyebrow: string;
    title: string;
    bodyHtml: string;
    ctaLabel?: string;
    ctaUrl?: string;
  }
  
  export function renderCelestialEmailLayout({
    preheader,
    eyebrow,
    title,
    bodyHtml,
    ctaLabel,
    ctaUrl,
  }: CelestialEmailLayoutOptions): string {
    const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  
    return `<!DOCTYPE html>
  <html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0; padding:0; background-color:#070C1C; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#F6EFE2;">
    <!-- Đoạn xem trước ẩn trong hộp thư -->
    <div style="display:none; max-height:0; overflow:hidden; opacity:0; color:transparent;">
      ${escapeHtml(preheader)}
    </div>
  
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#070C1C; padding:32px 14px;">
      <tr>
        <td align="center">
          <!-- Khung chính -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px; background-color:#111B38; border:1px solid #3A3548; border-radius:24px; overflow:hidden;">
            
            <!-- Thanh nhũ vàng mảnh trên đỉnh -->
            <tr>
              <td height="4" style="background:linear-gradient(90deg, #111B38 0%, #E8C36A 50%, #111B38 100%); font-size:0; line-height:0;">&nbsp;</td>
            </tr>
  
            <!-- Header thương hiệu -->
            <tr>
              <td align="center" style="padding:36px 32px 24px 32px; background-color:#0D1530; border-bottom:1px solid #242E52;">
                <div style="font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#E8C36A; font-weight:600; margin-bottom:10px;">
                  &#10022; ${escapeHtml(eyebrow)} &#10022;
                </div>
                <div style="font-family:Georgia, 'Times New Roman', serif; font-size:30px; font-weight:700; letter-spacing:2px; color:#FDF0C4; margin:0;">
                  COSMIC CAT
                </div>
                <h1 style="font-family:Georgia, 'Times New Roman', serif; font-size:22px; font-weight:600; color:#F6EFE2; margin:14px 0 0 0; line-height:1.35;">
                  ${escapeHtml(title)}
                </h1>
              </td>
            </tr>
  
            <!-- Nội dung chính -->
            <tr>
              <td style="padding:32px; color:#D9E2F5; font-size:15px; line-height:1.75;">
                ${bodyHtml}
  
                ${
                  ctaLabel && ctaUrl
                    ? `
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;">
                  <tr>
                    <td align="center">
                      <a href="${ctaUrl}" target="_blank" style="display:inline-block; background-color:#E8C36A; color:#111B38; font-size:12px; font-weight:700; letter-spacing:2px; text-transform:uppercase; text-decoration:none; padding:14px 30px; border-radius:999px;">
                        &#10022; ${escapeHtml(ctaLabel)}
                      </a>
                    </td>
                  </tr>
                </table>`
                    : ""
                }
              </td>
            </tr>
  
            <!-- Chân trang -->
            <tr>
              <td align="center" style="padding:24px 32px 30px 32px; background-color:#0B1228; border-top:1px solid #242E52; font-size:12px; line-height:1.6; color:#8A99BE;">
                <div style="color:#E8C36A; margin-bottom:6px;">&#10022; &mdash; &#9790; &mdash; &#10022;</div>
                <div>Góc nhỏ bình yên dưới ánh sao — <a href="${siteUrl}" style="color:#FDF0C4; text-decoration:none;">Cosmic Cat</a></div>
                <div style="margin-top:4px; font-size:11px; color:#6D7CA1;">
                  Email này được gửi tự động từ hệ thống. Bạn có thể phản hồi trực tiếp nếu cần hỗ trợ.
                </div>
              </td>
            </tr>
  
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>`;
  }