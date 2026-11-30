"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CelestialPageHeader from "@/components/ui/CelestialPageHeader";

const ORDER_STATUS_META: Record<
  string,
  { label: string; bg: string; border: string; color: string }
> = {
  PENDING: {
    label: "Chờ xác nhận",
    bg: "rgba(245, 158, 11, 0.14)",
    border: "rgba(245, 158, 11, 0.45)",
    color: "#FBBF24",
  },
  PAID: {
    label: "Đã thanh toán",
    bg: "rgba(56, 189, 248, 0.14)",
    border: "rgba(56, 189, 248, 0.45)",
    color: "#38BDF8",
  },
  SHIPPING: {
    label: "Đang giao hàng",
    bg: "rgba(56, 189, 248, 0.14)",
    border: "rgba(56, 189, 248, 0.45)",
    color: "#38BDF8",
  },
  SHIPPED: {
    label: "Đã giao hàng",
    bg: "rgba(16, 185, 129, 0.14)",
    border: "rgba(16, 185, 129, 0.45)",
    color: "#34D399",
  },
  COMPLETED: {
    label: "Hoàn thành",
    bg: "rgba(16, 185, 129, 0.14)",
    border: "rgba(16, 185, 129, 0.45)",
    color: "#34D399",
  },
  CANCELLED: {
    label: "Đã hủy",
    bg: "rgba(244, 63, 94, 0.14)",
    border: "rgba(244, 63, 94, 0.45)",
    color: "#FB7185",
  },
};

export default function OrdersHistoryPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch("/api/user/orders");
        if (res.status === 401) {
          router.push("/login?redirect=/orders");
          return;
        }
        const data = await res.json();
        if (data.success) {
          setOrders(data.orders);
        }
      } catch {
        console.error("Lỗi tải lịch sử đơn hàng");
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, [router]);

  const renderStatusBadge = (status: string) => {
    const meta = ORDER_STATUS_META[status] || {
      label: status,
      bg: "var(--accent-soft)",
      border: "var(--border-hairline)",
      color: "var(--text-secondary)",
    };

    return (
      <span
        className="inline-flex items-center rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider"
        style={{
          background: meta.bg,
          border: `1px solid ${meta.border}`,
          color: meta.color,
        }}
      >
        {meta.label}
      </span>
    );
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center pt-28">
        <span
          className="font-serif text-lg italic"
          style={{ color: "var(--accent-ink)" }}
        >
          ✦ Đang tải lịch sử đơn hàng...
        </span>
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-28">
      <CelestialPageHeader
        eyebrow="Hành Trình Tủ Sách"
        title="Lịch Sử"
        highlight="Đơn Hàng"
        description="Theo dõi trạng thái đối soát, vận chuyển và chi tiết các ấn phẩm bạn đã đặt tại Cosmic Cat."
      />

      <section className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
        {orders.length === 0 ? (
          <div className="celestial-card rounded-[2.25rem] p-12 text-center">
            <h2
              className="mb-2 font-serif text-3xl font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Bạn chưa có đơn hàng nào
            </h2>
            <p
              className="mb-7 font-sans text-sm font-light"
              style={{ color: "var(--text-secondary)" }}
            >
              Hãy dạo quanh Tủ sách và chọn cho mình những ấn phẩm ưng ý nhé.
            </p>
            <Link
              href="/tu-sach"
              className="btn-gold inline-block rounded-full px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em]"
            >
              ✦ Khám phá Tủ sách
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {orders.map((order) => {
              const shortId = order.id.slice(0, 8).toUpperCase();
              const isPendingQR =
                order.status === "PENDING" && order.paymentMethod === "QR";

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-[2rem] backdrop-blur-xl transition-all"
                  style={{
                    background: "var(--surface-glass-strong)",
                    border: "1px solid var(--border-hairline)",
                    boxShadow: "var(--shadow-elevated)",
                  }}
                >
                  {/* Đầu thẻ đơn hàng */}
                  <div
                    className="flex flex-col items-start justify-between gap-4 border-b p-6 sm:flex-row sm:items-center"
                    style={{
                      borderColor: "var(--border-hairline)",
                      background: "var(--surface-card)",
                    }}
                  >
                    <div>
                      <span
                        className="text-[10px] font-semibold uppercase tracking-[0.2em]"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Mã đơn hàng
                      </span>
                      <p
                        className="mt-0.5 font-mono text-lg font-bold"
                        style={{ color: "var(--accent-ink)" }}
                      >
                        #{shortId}
                      </p>
                      <p
                        className="mt-1 font-sans text-xs font-light"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        Đặt lúc:{" "}
                        {new Date(order.createdAt).toLocaleString("vi-VN", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-2 sm:items-end">
                      {renderStatusBadge(order.status)}
                      <span
                        className="font-sans text-xs"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Thanh toán:{" "}
                        <strong style={{ color: "var(--text-secondary)" }}>
                          {order.paymentMethod === "QR"
                            ? "Chuyển khoản VietQR"
                            : "Tiền mặt (COD)"}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* Danh sách sản phẩm */}
                  <div className="space-y-4 p-6">
                    {order.orderItems.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 border-b pb-4 last:border-0 last:pb-0"
                        style={{ borderColor: "var(--border-hairline)" }}
                      >
                        <div
                          className="h-16 w-12 shrink-0 overflow-hidden rounded-xl"
                          style={{
                            background: "var(--surface-card)",
                            border: "1px solid var(--border-hairline)",
                          }}
                        >
                          {item.product?.coverImage ? (
                            <img
                              src={item.product.coverImage}
                              alt={item.product.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] opacity-50">
                              Sách
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className="line-clamp-1 font-serif text-base font-semibold"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {item.product?.title || "Ấn phẩm Cosmic Cat"}
                          </p>
                          <p
                            className="mt-1 font-sans text-xs"
                            style={{ color: "var(--text-muted)" }}
                          >
                            Số lượng: ×{item.quantity}
                          </p>
                        </div>

                        <div className="text-right">
                          <p
                            className="font-serif text-base font-bold"
                            style={{ color: "var(--accent-ink)" }}
                          >
                            {Math.round(
                              item.price * item.quantity
                            ).toLocaleString("vi-VN")}
                            đ
                          </p>
                        </div>
                      </div>
                    ))}

                    {order.address && (
                      <div
                        className="rounded-2xl p-3.5 font-sans text-xs leading-relaxed"
                        style={{
                          background: "var(--surface-card)",
                          border: "1px solid var(--border-hairline)",
                          color: "var(--text-secondary)",
                        }}
                      >
                        <span
                          className="font-semibold"
                          style={{ color: "var(--accent-ink)" }}
                        >
                          Địa chỉ nhận hàng:{" "}
                        </span>
                        {order.address}
                      </div>
                    )}
                  </div>

                  {/* Chân thẻ đơn hàng */}
                  <div
                    className="flex flex-wrap items-center justify-between gap-4 border-t px-6 py-5"
                    style={{
                      borderColor: "var(--border-hairline)",
                      background: "var(--accent-soft)",
                    }}
                  >
                    <div>
                      {isPendingQR ? (
                        <Link
                          href={`/checkout/success/${order.id}`}
                          className="btn-gold inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[11px] font-semibold uppercase tracking-wider"
                        >
                          Mở lại mã VietQR →
                        </Link>
                      ) : (
                        <span
                          className="font-sans text-xs"
                          style={{ color: "var(--text-muted)" }}
                        >
                          Phí ship:{" "}
                          {Math.round(order.shippingFee || 0).toLocaleString(
                            "vi-VN"
                          )}
                          đ
                          {order.discount > 0 &&
                            ` • Giảm: -${Math.round(
                              order.discount
                            ).toLocaleString("vi-VN")}đ`}
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-3">
                      <span
                        className="font-sans text-xs uppercase tracking-wider"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        Tổng thanh toán
                      </span>
                      <span className="font-serif text-2xl font-bold gold-shimmer-text">
                        {Math.round(order.totalAmount).toLocaleString("vi-VN")}đ
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}