"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/useCartStore";
import { useCelestial } from "@/components/providers/CelestialProvider";
import CelestialPageHeader from "@/components/ui/CelestialPageHeader";
import VoucherBox from "@/components/shop/VoucherBox";

export default function CartPage() {
  const [isMounted, setIsMounted] = useState(false);
  const {
    items,
    removeItem,
    updateQuantity,
    getTotalPrice,
    appliedVoucher,
    discountAmount,
  } = useCartStore();
  const { playChime } = useCelestial();

  // Chống lỗi Hydration của Next.js khi đọc localStorage
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Giữ nền trong suốt khi chờ mount để không bị chớp trắng ở chế độ Đêm
  if (!isMounted) return <main className="min-h-screen" />;

  const totalPrice = Math.round(getTotalPrice());
  const safeDiscount = Math.round(discountAmount || 0);
  const estimatedTotal = Math.max(0, totalPrice - safeDiscount);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="min-h-screen pb-28">
      <CelestialPageHeader
        eyebrow="Hành Trang Ngân Hà"
        title="Giỏ Hàng"
        highlight="Của Bạn"
        description="Những tựa sách bạn đã chọn để mang theo về góc nhỏ bình yên của riêng mình."
      />

      <section className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {items.length === 0 ? (
          <div className="celestial-card mx-auto max-w-xl rounded-[2.25rem] px-8 py-16 text-center">
            <div
              className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full"
              style={{
                background: "var(--accent-soft)",
                border: "1px solid var(--border-hairline)",
                color: "var(--accent-ink)",
              }}
            >
              <svg
                className="h-9 w-9"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.6"
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
            </div>
            <h2
              className="mb-2 font-serif text-3xl font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Giỏ hàng đang trống
            </h2>
            <p
              className="mb-8 font-sans text-sm font-light"
              style={{ color: "var(--text-secondary)" }}
            >
              Hãy ghé qua kệ sách và chọn cho mình một ấn phẩm thật dịu dàng nhé.
            </p>
            <Link
              href="/tu-sach"
              onClick={() => playChime(2)}
              className="btn-gold inline-block rounded-full px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em]"
            >
              ✦ Khám phá Tủ sách
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
            {/* CỘT TRÁI: DANH SÁCH ẤN PHẨM */}
            <div className="flex-1 space-y-4">
              {items.map((item) => {
                const unitPrice = Math.round(
                  item.price * (1 - (item.discount || 0) / 100)
                );
                const lineTotal = unitPrice * item.quantity;
                const isMaxStock = item.quantity >= item.inStock;

                return (
                  <article
                    key={item.id}
                    className="celestial-card flex flex-col gap-5 rounded-3xl p-4 sm:flex-row sm:items-center sm:p-5"
                  >
                    {/* Ảnh bìa */}
                    <div
                      className="h-28 w-20 shrink-0 overflow-hidden rounded-2xl"
                      style={{
                        background:
                          "radial-gradient(circle at 50% 35%, rgba(232,195,106,0.18), rgba(27,46,89,0.5) 75%)",
                        border: "1px solid var(--border-hairline)",
                      }}
                    >
                      {item.coverImage ? (
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <span
                            className="font-script text-lg"
                            style={{ color: "var(--accent-ink)" }}
                          >
                            Cosmic
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Thông tin & Giá */}
                    <div className="min-w-0 flex-1">
                      <h3
                        className="line-clamp-2 font-serif text-xl font-semibold leading-snug"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {item.title}
                      </h3>

                      <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                        <span
                          className="font-serif text-lg font-bold"
                          style={{ color: "var(--accent-ink)" }}
                        >
                          {unitPrice.toLocaleString("vi-VN")}đ
                        </span>
                        {item.discount > 0 && (
                          <span
                            className="font-sans text-xs font-light line-through"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {item.price.toLocaleString("vi-VN")}đ
                          </span>
                        )}
                      </div>

                      {isMaxStock && (
                        <p className="mt-1.5 font-sans text-[11px] font-medium uppercase tracking-wider text-amber-400">
                          ✦ Tối đa tồn kho ({item.inStock} cuốn)
                        </p>
                      )}
                    </div>

                    {/* Bộ tăng giảm, thành tiền & Xóa */}
                    <div
                      className="flex items-center justify-between gap-4 border-t pt-4 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:pt-0"
                      style={{ borderColor: "var(--border-hairline)" }}
                    >
                      <span
                        className="font-serif text-lg font-semibold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {lineTotal.toLocaleString("vi-VN")}đ
                      </span>

                      <div className="flex items-center gap-3">
                        <div
                          className="inline-flex h-9 items-center overflow-hidden rounded-full"
                          style={{
                            background: "var(--surface-glass-strong)",
                            border: "1px solid var(--border-hairline)",
                          }}
                        >
                          <button
                            type="button"
                            aria-label="Giảm số lượng"
                            onClick={() => {
                              updateQuantity(item.id, item.quantity - 1);
                              playChime(0);
                            }}
                            className="flex h-full w-9 cursor-pointer items-center justify-center transition-colors hover:bg-amber-400/10"
                            style={{ color: "var(--text-primary)" }}
                          >
                            −
                          </button>
                          <span
                            className="min-w-8 border-x px-2 text-center font-sans text-xs font-semibold"
                            style={{
                              borderColor: "var(--border-hairline)",
                              color: "var(--accent-ink)",
                            }}
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Tăng số lượng"
                            onClick={() => {
                              updateQuantity(item.id, item.quantity + 1);
                              playChime(1);
                            }}
                            disabled={isMaxStock}
                            className="flex h-full w-9 cursor-pointer items-center justify-center transition-colors hover:bg-amber-400/10 disabled:cursor-not-allowed disabled:opacity-35"
                            style={{ color: "var(--text-primary)" }}
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            removeItem(item.id);
                            playChime(0);
                          }}
                          className="cursor-pointer font-sans text-xs font-medium text-rose-400 transition-opacity hover:opacity-80 hover:underline"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* CỘT PHẢI: TÓM TẮT ĐƠN HÀNG & VOUCHER */}
            <aside className="w-full lg:w-[390px]">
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
                  ✦ Đơn Hàng ✦
                </span>
                <h2
                  className="mt-1 mb-6 font-serif text-2xl font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Tóm tắt giỏ hàng
                </h2>

                {/* Khung nhập mã giảm giá (tự động đồng bộ sang /checkout) */}
                <div
                  className="mb-6 border-b pb-6"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <VoucherBox />
                </div>

                <div
                  className="space-y-3.5 border-b pb-6 font-sans text-sm"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <div className="flex justify-between">
                    <span style={{ color: "var(--text-secondary)" }}>
                      Số lượng ấn phẩm
                    </span>
                    <span
                      className="font-medium"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {totalCount} cuốn
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span style={{ color: "var(--text-secondary)" }}>
                      Tạm tính
                    </span>
                    <span
                      className="font-medium"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {totalPrice.toLocaleString("vi-VN")}đ
                    </span>
                  </div>

                  {safeDiscount > 0 && (
                    <div className="flex justify-between">
                      <span style={{ color: "var(--text-secondary)" }}>
                        Giảm giá ({appliedVoucher})
                      </span>
                      <span className="font-medium text-emerald-400">
                        -{safeDiscount.toLocaleString("vi-VN")}đ
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span style={{ color: "var(--text-secondary)" }}>
                      Phí giao hàng
                    </span>
                    <span
                      className="text-xs italic"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Tính khi thanh toán
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex items-baseline justify-between">
                  <span
                    className="font-serif text-lg font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Tạm tính sau giảm
                  </span>
                  <span className="font-serif text-3xl font-bold gold-shimmer-text">
                    {estimatedTotal.toLocaleString("vi-VN")}đ
                  </span>
                </div>

                <Link
                  href="/checkout"
                  onClick={() => playChime(4)}
                  className="btn-gold mt-8 flex h-13 w-full items-center justify-center rounded-full px-6 font-sans text-xs font-semibold uppercase tracking-[0.2em]"
                >
                  ✦ Tiến hành thanh toán
                </Link>

                <div className="mt-5 text-center">
                  <Link
                    href="/tu-sach"
                    className="font-sans text-xs uppercase tracking-[0.16em] transition-opacity hover:opacity-80"
                    style={{ color: "var(--text-muted)" }}
                  >
                    ← Tiếp tục chọn sách
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}