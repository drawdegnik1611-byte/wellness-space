import prisma from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import CelestialDecorations from "@/components/ui/CelestialDecorations";

export default async function CheckoutSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id } });

  if (!order) return notFound();

  const shortOrderId = order.id.slice(0, 8).toUpperCase();
  const isCOD = order.paymentMethod === "COD";

  // Nội dung chuyển khoản không dấu: "Thanh toan [Mã đơn]"
  const transferContent = `Thanh toan ${shortOrderId}`;
  const accountName = "DO CHAU CUC PHUONG";
  const qrUrl = `https://img.vietqr.io/image/TIMO-9017041010513-compact2.png?amount=${order.totalAmount}&addInfo=${encodeURIComponent(
    transferContent
  )}&accountName=${encodeURIComponent(accountName)}`;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 pt-28 pb-24">
      {/* Họa tiết trăng sao treo nhẹ */}
      <CelestialDecorations
        showAstrolabe={true}
        showHangingCharms={true}
        showConstellations={false}
      />

      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl opacity-80"
        style={{ background: "var(--hero-glow)" }}
      />

      <div
        className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[2.25rem] p-7 text-center backdrop-blur-xl sm:p-12"
        style={{
          background: "var(--surface-glass-strong)",
          border: "1px solid var(--border-strong)",
          boxShadow: "var(--shadow-elevated)",
        }}
      >
        {/* Viền ánh kim mảnh trên đỉnh */}
        <div
          className="pointer-events-none absolute left-[18%] right-[18%] top-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent, var(--gold-primary), transparent)",
          }}
        />

        {/* Biểu tượng hoàn tất */}
        <div
          className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full"
          style={{
            background: "rgba(16, 185, 129, 0.14)",
            border: "1px solid rgba(16, 185, 129, 0.45)",
            color: "#34D399",
          }}
        >
          <svg
            className="h-10 w-10"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <span
          className="text-[11px] font-medium uppercase tracking-[0.24em]"
          style={{ color: "var(--accent-ink)" }}
        >
          ✦ Mã đơn hàng #{shortOrderId} ✦
        </span>

        <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
          Đặt Hàng <span className="gold-shimmer-text">Thành Công</span>
        </h1>

        <p
          className="mx-auto mt-3 mb-8 max-w-md font-sans text-sm font-light leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          {isCOD
            ? "Đơn sách của bạn đã được ghi nhận và sẽ sớm được gửi đến tận tay bạn."
            : "Vui lòng quét mã VietQR bên dưới để hoàn tất thanh toán chuyển khoản."}
        </p>

        {/* Mã VietQR (Giữ nền trắng để app ngân hàng quét chuẩn trong Dark Mode) */}
        {!isCOD && (
          <div className="mx-auto mb-8 max-w-[310px]">
            <div
              className="overflow-hidden rounded-3xl bg-white p-3 shadow-2xl"
              style={{ border: "2px solid var(--gold-primary)" }}
            >
              <img
                src={qrUrl}
                alt="Mã thanh toán VietQR"
                className="h-auto w-full rounded-2xl"
              />
            </div>

            <div
              className="mt-4 rounded-2xl px-4 py-3 font-sans text-xs"
              style={{
                background: "var(--surface-card)",
                border: "1px solid var(--border-hairline)",
                color: "var(--text-secondary)",
              }}
            >
              Nội dung chuyển khoản:{" "}
              <strong
                className="font-mono font-semibold"
                style={{ color: "var(--accent-ink)" }}
              >
                {transferContent}
              </strong>
            </div>
          </div>
        )}

        {/* Hộp lưu ý */}
        <div
          className="mb-8 flex flex-col gap-2 rounded-2xl p-5 font-sans text-xs sm:text-sm font-light leading-relaxed"
          style={{
            background: "var(--accent-soft)",
            border: "1px solid var(--border-hairline)",
            color: "var(--text-secondary)",
          }}
        >
          {isCOD ? (
            <p>
              <strong style={{ color: "var(--accent-ink)" }}>Lưu ý:</strong> Vui
              lòng chuẩn bị số tiền{" "}
              <strong style={{ color: "var(--text-primary)" }}>
                {Math.round(order.totalAmount).toLocaleString("vi-VN")}đ
              </strong>{" "}
              để thanh toán cho bưu tá khi nhận hàng.
            </p>
          ) : (
            <p>
              <strong style={{ color: "var(--accent-ink)" }}>Lưu ý:</strong> Đơn
              hàng sẽ tự động hủy nếu không nhận được thanh toán trong vòng 24
              giờ. Vui lòng giữ nguyên nội dung chuyển khoản để hệ thống đối
              soát nhanh chóng.
            </p>
          )}
          <p>
            Email xác nhận đã được gửi đến{" "}
            <strong style={{ color: "var(--text-primary)" }}>
              {order.customerEmail}
            </strong>
            .
          </p>
        </div>

        {/* Cụm nút điều hướng */}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="btn-gold inline-flex h-12 items-center justify-center rounded-full px-8 font-sans text-xs font-semibold uppercase tracking-[0.18em]"
          >
            {isCOD ? "✦ Hoàn tất đặt hàng" : "✦ Tôi đã hoàn tất thanh toán"}
          </Link>

          <Link
            href="/orders"
            className="celestial-card inline-flex h-12 items-center justify-center rounded-full px-7 font-sans text-xs font-medium uppercase tracking-[0.16em]"
            style={{ color: "var(--text-primary)" }}
          >
            Xem đơn hàng của tôi
          </Link>
        </div>
      </div>
    </main>
  );
}