"use client";

import VoucherBox from "@/components/shop/VoucherBox";

interface CartItemView {
  id: string;
  title: string;
  price: number;
  discount: number;
  quantity: number;
  coverImage?: string;
}

interface CheckoutSummaryProps {
  items: CartItemView[];
  totalPrice: number;
  shippingFee: number;
  shippingTime: string;
  discountAmount: number;
  finalTotal: number;
  isLoading: boolean;
}

export default function CheckoutSummary({
  items,
  totalPrice,
  shippingFee,
  shippingTime,
  discountAmount,
  finalTotal,
  isLoading,
}: CheckoutSummaryProps) {
  return (
    <aside className="w-full lg:w-[410px]">
      <div
        className="sticky top-28 rounded-[2.25rem] p-7 backdrop-blur-xl sm:p-8"
        style={{
          background: "var(--surface-glass-strong)",
          border: "1px solid var(--border-strong)",
          boxShadow: "var(--shadow-elevated)",
        }}
      >
        <span
          className="text-[11px] uppercase tracking-[0.22em]"
          style={{ color: "var(--accent-ink)" }}
        >
          ✦ Đơn Hàng ({items.length} SP) ✦
        </span>
        <h2
          className="mt-1 mb-6 font-serif text-2xl font-semibold"
          style={{ color: "var(--text-primary)" }}
        >
          Tóm tắt thanh toán
        </h2>

        {/* Danh sách sản phẩm */}
        <div
          className="mb-6 flex max-h-[260px] flex-col gap-4 overflow-y-auto border-b pb-6 pr-1"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          {items.map((item) => {
            const unitPrice = Math.round(
              item.price * (1 - (item.discount || 0) / 100)
            );
            return (
              <div key={item.id} className="flex items-center gap-3.5">
                <div
                  className="relative h-16 w-12 shrink-0 overflow-hidden rounded-xl"
                  style={{
                    background: "var(--surface-card)",
                    border: "1px solid var(--border-hairline)",
                  }}
                >
                  {item.coverImage && (
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span
                    className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold"
                    style={{
                      background: "var(--gold-primary)",
                      color: "#131F3A",
                    }}
                  >
                    {item.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className="line-clamp-1 font-serif text-base font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {item.title}
                  </p>
                  <p
                    className="mt-0.5 font-sans text-xs font-medium"
                    style={{ color: "var(--accent-ink)" }}
                  >
                    {unitPrice.toLocaleString("vi-VN")}đ × {item.quantity}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mã giảm giá dùng chung với trang Giỏ hàng */}
        <div
          className="mb-6 border-b pb-6"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <VoucherBox />
        </div>

        {/* Bảng tính tiền */}
        <div className="space-y-3 font-sans text-sm">
          <div className="flex justify-between">
            <span style={{ color: "var(--text-secondary)" }}>Tạm tính</span>
            <span
              className="font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              {totalPrice.toLocaleString("vi-VN")}đ
            </span>
          </div>

          <div
            className="flex flex-col gap-1 border-b border-dashed pb-3"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <div className="flex justify-between">
              <span style={{ color: "var(--text-secondary)" }}>
                Phí vận chuyển
              </span>
              <span
                className="font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                {shippingFee === 0
                  ? "Chưa tính"
                  : `${shippingFee.toLocaleString("vi-VN")}đ`}
              </span>
            </div>
            {shippingTime && (
              <span className="text-xs italic text-emerald-400">
                Dự kiến giao: {shippingTime}
              </span>
            )}
          </div>

          <div className="flex justify-between">
            <span style={{ color: "var(--text-secondary)" }}>Giảm giá</span>
            <span className="font-medium text-emerald-400">
              -{discountAmount.toLocaleString("vi-VN")}đ
            </span>
          </div>
        </div>

        <div className="mt-5 mb-7 flex items-baseline justify-between">
          <span
            className="font-serif text-lg font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Tổng thanh toán
          </span>
          <span className="font-serif text-3xl font-bold gold-shimmer-text">
            {finalTotal.toLocaleString("vi-VN")}đ
          </span>
        </div>

        <button
          type="submit"
          form="checkout-form"
          disabled={isLoading}
          className="btn-gold flex h-13 w-full cursor-pointer items-center justify-center rounded-full px-6 font-sans text-xs font-semibold uppercase tracking-[0.2em] disabled:pointer-events-none disabled:opacity-65"
        >
          {isLoading ? "Đang xử lý..." : "✦ Xác nhận Đặt hàng"}
        </button>
      </div>
    </aside>
  );
}