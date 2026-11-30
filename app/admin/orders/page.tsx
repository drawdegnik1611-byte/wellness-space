"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAdminRole } from "@/components/admin/AdminRoleProvider";
import { useCelestial } from "@/components/providers/CelestialProvider";

type OrderStatus = "PENDING" | "PAID" | "SHIPPED" | "CANCELLED";

const STATUS_META: Record<
  OrderStatus,
  { label: string; bg: string; border: string; color: string }
> = {
  PENDING: {
    label: "Chờ xử lý",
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
  SHIPPED: {
    label: "Đã giao",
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

const ALL_STATUSES: OrderStatus[] = ["PENDING", "PAID", "SHIPPED", "CANCELLED"];

function getAllowedStatusOptions(
  currentStatus: OrderStatus,
  isAdmin: boolean
): OrderStatus[] {
  if (isAdmin) return ALL_STATUSES;
  if (currentStatus === "PENDING") {
    return ["PENDING", "PAID", "SHIPPED", "CANCELLED"];
  }
  if (currentStatus === "PAID") {
    return ["PAID", "SHIPPED"];
  }
  return [];
}

export default function AdminOrdersPage() {
  const { isAdmin } = useAdminRole();
  const { playChime } = useCelestial();

  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/admin/orders");
      const data = await res.json();
      if (res.ok && data.success) {
        setOrders(data.orders);
      } else {
        setNotice({
          type: "error",
          text: data.error || "Không thể tải danh sách đơn hàng.",
        });
      }
    } catch {
      setNotice({
        type: "error",
        text: "Lỗi kết nối máy chủ khi tải đơn hàng.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchStatus =
        statusFilter === "ALL" || order.status === statusFilter;
      const shortId = order.id.slice(0, 8).toLowerCase();
      const matchSearch =
        !keyword ||
        shortId.includes(keyword) ||
        String(order.customerName || "").toLowerCase().includes(keyword) ||
        String(order.customerPhone || "").toLowerCase().includes(keyword);
      return matchStatus && matchSearch;
    });
  }, [orders, statusFilter, search]);

  const handleStatusChange = async (
    orderId: string,
    currentStatus: OrderStatus,
    newStatus: OrderStatus
  ) => {
    if (currentStatus === newStatus) return;

    if (!isAdmin && (newStatus === "SHIPPED" || newStatus === "CANCELLED")) {
      const actionText =
        newStatus === "CANCELLED"
          ? "HỦY đơn hàng này (sẽ hoàn kho và khóa chỉnh sửa)"
          : "xác nhận ĐÃ GIAO đơn hàng này (sẽ khóa chỉnh sửa)";
      if (!window.confirm(`Bạn chắc chắn muốn ${actionText}?`)) {
        return;
      }
    }

    setUpdatingId(orderId);
    setNotice(null);

    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        playChime(4);
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, status: newStatus } : o
          )
        );
        setNotice({
          type: "success",
          text: `✦ Đã cập nhật đơn #${orderId.slice(0, 8).toUpperCase()} sang "${STATUS_META[newStatus].label}".`,
        });
      } else {
        setNotice({
          type: "error",
          text: data.error || "Không thể cập nhật trạng thái đơn hàng.",
        });
      }
    } catch {
      setNotice({
        type: "error",
        text: "Lỗi kết nối khi cập nhật trạng thái đơn hàng.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const renderStatusBadge = (status: string) => {
    const meta = STATUS_META[status as OrderStatus];
    if (!meta) return null;
    return (
      <span
        className="inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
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
      <div className="py-20 text-center">
        <span
          className="font-serif text-lg italic"
          style={{ color: "var(--accent-ink)" }}
        >
          ✦ Đang tải dữ liệu đơn hàng...
        </span>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 font-sans">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span
            className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.24em]"
            style={{ color: "var(--accent-ink)" }}
          >
            ✦ Vận hành & Đối soát
          </span>
          <h1
            className="font-serif text-3xl font-semibold sm:text-4xl"
            style={{ color: "var(--text-primary)" }}
          >
            Quản Lý <span className="gold-shimmer-text">Đơn Hàng</span>
          </h1>
          <p
            className="mt-1.5 text-sm font-light"
            style={{ color: "var(--text-secondary)" }}
          >
            Tổng cộng {orders.length} đơn hàng trên hệ thống.
          </p>
        </div>

        <Link
          href="/admin"
          className="inline-flex w-fit items-center gap-2 rounded-full px-5 py-2 text-xs font-medium uppercase tracking-wider transition-opacity hover:opacity-85"
          style={{
            background: "var(--surface-card)",
            border: "1px solid var(--border-hairline)",
            color: "var(--accent-ink)",
          }}
        >
          ← Về Dashboard
        </Link>
      </header>

      <div
        className="flex flex-col justify-between gap-4 rounded-3xl p-4 lg:flex-row lg:items-center"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", ...ALL_STATUSES] as const).map((tab) => {
            const active = statusFilter === tab;
            const count =
              tab === "ALL"
                ? orders.length
                : orders.filter((o) => o.status === tab).length;
            const label = tab === "ALL" ? "Tất cả" : STATUS_META[tab].label;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active ? "btn-gold font-semibold" : "hover:opacity-90"
                }`}
                style={
                  active
                    ? undefined
                    : {
                        background: "var(--accent-soft)",
                        border: "1px solid var(--border-hairline)",
                        color: "var(--text-secondary)",
                      }
                }
              >
                {label} ({count})
              </button>
            );
          })}
        </div>

        <div className="w-full lg:w-64">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm mã đơn, tên, SĐT..."
            className="w-full rounded-full px-4 py-2 text-sm outline-none"
          />
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-2xl px-4 py-3 text-xs font-medium"
          style={
            notice.type === "success"
              ? {
                  background: "var(--accent-soft)",
                  border: "1px solid var(--border-strong)",
                  color: "var(--accent-ink)",
                }
              : {
                  background: "rgba(244, 63, 94, 0.14)",
                  border: "1px solid rgba(244, 63, 94, 0.4)",
                  color: "#FB7185",
                }
          }
        >
          {notice.text}
        </div>
      )}

      <div
        className="overflow-hidden rounded-3xl"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] table-auto border-collapse text-left text-sm">
            <thead>
              <tr className="border-b text-[10px] font-semibold uppercase tracking-[0.18em]">
                <th className="w-[1%] whitespace-nowrap px-4 py-4">Mã Đơn</th>
                <th className="px-4 py-4">Khách Hàng</th>
                <th className="w-[1%] whitespace-nowrap px-4 py-4 text-center">
                  Ngày Đặt
                </th>
                <th className="w-[1%] whitespace-nowrap px-4 py-4 text-right">
                  Tổng Tiền
                </th>
                <th className="w-[1%] whitespace-nowrap px-4 py-4 text-center">
                  Hình Thức
                </th>
                <th className="w-[1%] whitespace-nowrap px-4 py-4 text-center">
                  Trạng Thái
                </th>
                <th className="w-[1%] whitespace-nowrap px-4 py-4 pr-6 text-right">
                  Thao Tác
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => {
                const shortId = order.id.slice(0, 8).toUpperCase();
                const isExpanded = expandedOrderId === order.id;
                const currentStatus = order.status as OrderStatus;
                const allowedOptions = getAllowedStatusOptions(
                  currentStatus,
                  isAdmin
                );

                const formattedDate = new Date(
                  order.createdAt
                ).toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "2-digit",
                });

                return (
                  <React.Fragment key={order.id}>
                    <tr className="border-b last:border-0">
                      <td
                        className="w-[1%] whitespace-nowrap px-4 py-3.5 font-mono text-xs font-bold"
                        style={{ color: "var(--accent-ink)" }}
                      >
                        #{shortId}
                      </td>

                      <td className="px-4 py-3.5">
                        <p
                          className="line-clamp-1 font-semibold"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {order.customerName}
                        </p>
                        <p
                          className="text-[11px]"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {order.customerPhone}
                        </p>
                      </td>

                      <td
                        className="w-[1%] whitespace-nowrap px-4 py-3.5 text-center text-xs"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {formattedDate}
                      </td>

                      <td
                        className="w-[1%] whitespace-nowrap px-4 py-3.5 text-right font-serif text-base font-bold"
                        style={{ color: "var(--accent-ink)" }}
                      >
                        {Math.round(order.totalAmount).toLocaleString("vi-VN")}đ
                      </td>

                      <td
                        className="w-[1%] whitespace-nowrap px-4 py-3.5 text-center text-xs font-medium"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {order.paymentMethod === "QR" ? "VietQR" : "COD"}
                      </td>

                      <td className="w-[1%] whitespace-nowrap px-4 py-3.5 text-center">
                        {renderStatusBadge(order.status)}
                      </td>

                      <td className="w-[1%] whitespace-nowrap px-4 py-3.5 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {allowedOptions.length > 0 && (
                            <select
                              aria-label={`Cập nhật trạng thái đơn #${shortId}`}
                              value={currentStatus}
                              disabled={updatingId === order.id}
                              onChange={(e) =>
                                handleStatusChange(
                                  order.id,
                                  currentStatus,
                                  e.target.value as OrderStatus
                                )
                              }
                              className="w-[126px] cursor-pointer rounded-xl px-2.5 py-1.5 text-[11px] font-semibold outline-none disabled:opacity-50"
                            >
                              {allowedOptions.map((st) => (
                                <option key={st} value={st}>
                                  {STATUS_META[st].label}
                                </option>
                              ))}
                            </select>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedOrderId(isExpanded ? null : order.id)
                            }
                            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors hover:bg-amber-400/15"
                            style={{
                              background: "var(--accent-soft)",
                              border: "1px solid var(--border-hairline)",
                              color: "var(--accent-ink)",
                            }}
                            title="Xem chi tiết"
                          >
                            <svg
                              className={`h-4 w-4 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2.2"
                                d="M19 9l-7 7-7-7"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="border-b">
                        <td
                          colSpan={7}
                          className="px-4 py-5 sm:px-6"
                          style={{ background: "var(--accent-soft)" }}
                        >
                          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5 md:grid-cols-2">
                            <div
                              className="rounded-2xl p-5"
                              style={{
                                background: "var(--surface-glass-strong)",
                                border: "1px solid var(--border-hairline)",
                              }}
                            >
                              <h3
                                className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em]"
                                style={{ color: "var(--accent-ink)" }}
                              >
                                ✦ Thông tin giao hàng
                              </h3>
                              <div className="space-y-2 text-sm">
                                <p className="flex justify-between gap-2">
                                  <span style={{ color: "var(--text-muted)" }}>
                                    Email:
                                  </span>
                                  <strong style={{ color: "var(--text-primary)" }}>
                                    {order.customerEmail}
                                  </strong>
                                </p>
                                <p className="flex justify-between gap-2">
                                  <span style={{ color: "var(--text-muted)" }}>
                                    SĐT:
                                  </span>
                                  <strong style={{ color: "var(--text-primary)" }}>
                                    {order.customerPhone}
                                  </strong>
                                </p>
                                <div
                                  className="mt-3 rounded-xl p-3 text-xs leading-relaxed"
                                  style={{
                                    background: "var(--surface-card)",
                                    border: "1px solid var(--border-hairline)",
                                    color: "var(--text-secondary)",
                                  }}
                                >
                                  <span
                                    className="mb-1 block font-semibold"
                                    style={{ color: "var(--accent-ink)" }}
                                  >
                                    Địa chỉ:
                                  </span>
                                  {order.address}
                                </div>
                                {order.note && (
                                  <div
                                    className="mt-2 rounded-xl p-3 text-xs"
                                    style={{
                                      background: "rgba(245, 158, 11, 0.12)",
                                      border:
                                        "1px solid rgba(245, 158, 11, 0.35)",
                                      color: "#FCD34D",
                                    }}
                                  >
                                    <span className="mb-1 block font-semibold">
                                      Ghi chú từ khách:
                                    </span>
                                    {order.note}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div
                              className="rounded-2xl p-5"
                              style={{
                                background: "var(--surface-glass-strong)",
                                border: "1px solid var(--border-hairline)",
                              }}
                            >
                              <h3
                                className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em]"
                                style={{ color: "var(--accent-ink)" }}
                              >
                                ✦ Sản phẩm đặt mua
                              </h3>
                              <div className="space-y-3">
                                {order.orderItems.map((item: any) => (
                                  <div
                                    key={item.id}
                                    className="flex items-center gap-3 border-b pb-3 last:border-0 last:pb-0"
                                    style={{
                                      borderColor: "var(--border-hairline)",
                                    }}
                                  >
                                    <div
                                      className="h-12 w-9 shrink-0 overflow-hidden rounded-lg"
                                      style={{
                                        background: "var(--surface-card)",
                                        border:
                                          "1px solid var(--border-hairline)",
                                      }}
                                    >
                                      {item.product?.coverImage && (
                                        <img
                                          src={item.product.coverImage}
                                          alt={item.product.title}
                                          className="h-full w-full object-cover"
                                        />
                                      )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <p
                                        className="line-clamp-1 font-serif text-base font-semibold"
                                        style={{ color: "var(--text-primary)" }}
                                      >
                                        {item.product?.title || "Ấn phẩm"}
                                      </p>
                                      <p
                                        className="font-mono text-[11px]"
                                        style={{ color: "var(--text-muted)" }}
                                      >
                                        SKU: {item.product?.sku || "—"}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p
                                        className="text-xs font-medium"
                                        style={{ color: "var(--text-muted)" }}
                                      >
                                        ×{item.quantity}
                                      </p>
                                      <p
                                        className="text-sm font-semibold"
                                        style={{ color: "var(--accent-ink)" }}
                                      >
                                        {Math.round(item.price).toLocaleString(
                                          "vi-VN"
                                        )}
                                        đ
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div
                                className="mt-4 space-y-1.5 border-t border-dashed pt-3 text-xs"
                                style={{
                                  borderColor: "var(--border-hairline)",
                                }}
                              >
                                <div className="flex justify-between">
                                  <span style={{ color: "var(--text-muted)" }}>
                                    Phí vận chuyển:
                                  </span>
                                  <span style={{ color: "var(--text-secondary)" }}>
                                    {Math.round(
                                      order.shippingFee || 0
                                    ).toLocaleString("vi-VN")}
                                    đ
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span style={{ color: "var(--text-muted)" }}>
                                    Voucher giảm:
                                  </span>
                                  <span className="font-semibold text-emerald-400">
                                    -
                                    {Math.round(
                                      order.discount || 0
                                    ).toLocaleString("vi-VN")}
                                    đ
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <div
              className="p-12 text-center font-serif text-base italic"
              style={{ color: "var(--text-muted)" }}
            >
              Chưa có đơn hàng nào khớp bộ lọc hiện tại.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}