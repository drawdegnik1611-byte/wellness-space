"use client";

import { useState } from "react";
import { useCelestial } from "@/components/providers/CelestialProvider";

export interface AdminVoucherItem {
  id: string;
  code: string;
  discountType: string;
  discountValue: number;
  minOrderValue: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  applicableSkus: string | null;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function VoucherManager({
  initialVouchers,
}: {
  initialVouchers: AdminVoucherItem[];
}) {
  const { playChime } = useCelestial();

  const [vouchers, setVouchers] = useState<AdminVoucherItem[]>(initialVouchers);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [form, setForm] = useState({
    code: "",
    discountType: "FIXED",
    discountValue: "20000",
    minOrderValue: "0",
    maxDiscount: "",
    usageLimit: "",
    applyScope: "ALL" as "ALL" | "SPECIFIC",
    applicableSkus: "",
    expiresAt: "",
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (form.applyScope === "SPECIFIC" && !form.applicableSkus.trim()) {
      setNotice({
        type: "error",
        text: "Vui lòng nhập ít nhất 1 mã sản phẩm (ngăn cách bằng dấu ;).",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/vouchers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          applicableSkus:
            form.applyScope === "SPECIFIC" ? form.applicableSkus : "",
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setNotice({
          type: "error",
          text: data.error || "Không thể tạo mã giảm giá.",
        });
        return;
      }

      playChime(4);
      setVouchers((prev) => [data.voucher, ...prev]);
      setForm({
        code: "",
        discountType: "FIXED",
        discountValue: "20000",
        minOrderValue: "0",
        maxDiscount: "",
        usageLimit: "",
        applyScope: "ALL",
        applicableSkus: "",
        expiresAt: "",
      });
      setNotice({
        type: "success",
        text: `✦ Đã tạo voucher "${data.voucher.code}" thành công.`,
      });
    } catch {
      setNotice({ type: "error", text: "Lỗi kết nối máy chủ." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (voucher: AdminVoucherItem) => {
    setBusyId(voucher.id);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/vouchers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: voucher.id, isActive: !voucher.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        playChime(2);
        setVouchers((prev) =>
          prev.map((v) =>
            v.id === voucher.id ? { ...v, isActive: !v.isActive } : v
          )
        );
      } else {
        setNotice({ type: "error", text: data.error || "Cập nhật thất bại." });
      }
    } catch {
      setNotice({ type: "error", text: "Lỗi kết nối." });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (voucher: AdminVoucherItem) => {
    if (!confirm(`Xóa vĩnh viễn mã giảm giá "${voucher.code}"?`)) return;
    setBusyId(voucher.id);
    setNotice(null);

    try {
      const res = await fetch(`/api/admin/vouchers?id=${voucher.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        playChime(1);
        setVouchers((prev) => prev.filter((v) => v.id !== voucher.id));
        setNotice({
          type: "success",
          text: `✦ Đã xóa voucher "${voucher.code}".`,
        });
      } else {
        setNotice({ type: "error", text: data.error || "Không thể xóa." });
      }
    } catch {
      setNotice({ type: "error", text: "Lỗi kết nối." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Form tạo voucher mới */}
      <form
        onSubmit={handleCreate}
        className="rounded-3xl p-6 sm:p-8"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        <h2
          className="mb-5 font-serif text-xl font-semibold"
          style={{ color: "var(--text-primary)" }}
        >
          ✦ Tạo mã giảm giá mới
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Mã Voucher */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
              Mã Voucher
            </label>
            <input
              type="text"
              required
              placeholder="VD: COSMIC20"
              value={form.code}
              onChange={(e) =>
                setForm({ ...form, code: e.target.value.toUpperCase() })
              }
              className="w-full rounded-2xl px-4 py-2.5 font-mono text-sm uppercase outline-none"
            />
          </div>

          {/* Loại giảm giá (Custom Chevron cách lề phải gọn gàng) */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
              Loại giảm giá
            </label>
            <div className="relative">
              <select
                value={form.discountType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    discountType: e.target.value,
                    discountValue: e.target.value === "PERCENT" ? "10" : "20000",
                  })
                }
                className="w-full cursor-pointer appearance-none rounded-2xl py-2.5 pl-4 pr-10 text-sm outline-none"
              >
                <option value="FIXED">Giảm tiền (VNĐ)</option>
                <option value="PERCENT">Giảm phần trăm (%)</option>
              </select>
              <svg
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: "var(--accent-ink)" }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>

          {/* Mức giảm */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
              {form.discountType === "PERCENT"
                ? "Mức giảm (%)"
                : "Số tiền giảm (đ)"}
            </label>
            <input
              type="number"
              required
              min={1}
              max={form.discountType === "PERCENT" ? 100 : undefined}
              value={form.discountValue}
              onChange={(e) =>
                setForm({ ...form, discountValue: e.target.value })
              }
              className="w-full rounded-2xl px-4 py-2.5 text-sm outline-none"
            />
          </div>

          {/* Đơn tối thiểu */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
              Đơn tối thiểu (đ)
            </label>
            <input
              type="number"
              min={0}
              value={form.minOrderValue}
              onChange={(e) =>
                setForm({ ...form, minOrderValue: e.target.value })
              }
              className="w-full rounded-2xl px-4 py-2.5 text-sm outline-none"
            />
          </div>

          {/* Giảm tối đa (khi chọn %) */}
          {form.discountType === "PERCENT" && (
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
                Giảm tối đa (đ)
              </label>
              <input
                type="number"
                min={0}
                placeholder="Không giới hạn"
                value={form.maxDiscount}
                onChange={(e) =>
                  setForm({ ...form, maxDiscount: e.target.value })
                }
                className="w-full rounded-2xl px-4 py-2.5 text-sm outline-none"
              />
            </div>
          )}

          {/* Giới hạn lượt dùng */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
              Giới hạn lượt dùng
            </label>
            <input
              type="number"
              min={1}
              placeholder="Không giới hạn"
              value={form.usageLimit}
              onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
              className="w-full rounded-2xl px-4 py-2.5 text-sm outline-none"
            />
          </div>

          {/* Ngày hết hạn */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
              Ngày hết hạn
            </label>
            <input
              type="datetime-local"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className="w-full rounded-2xl px-4 py-2.5 text-sm outline-none"
            />
          </div>

          {/* Phạm vi áp dụng */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
              Sản phẩm áp dụng
            </label>
            <div className="relative">
              <select
                value={form.applyScope}
                onChange={(e) =>
                  setForm({
                    ...form,
                    applyScope: e.target.value as "ALL" | "SPECIFIC",
                  })
                }
                className="w-full cursor-pointer appearance-none rounded-2xl py-2.5 pl-4 pr-10 text-sm outline-none"
              >
                <option value="ALL">Toàn bộ sản phẩm</option>
                <option value="SPECIFIC">Theo mã sản phẩm (SKU)</option>
              </select>
              <svg
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: "var(--accent-ink)" }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>

          {/* Ô nhập mã SKU (hiện khi chọn Theo mã sản phẩm) */}
          {form.applyScope === "SPECIFIC" && (
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
                Danh sách mã sản phẩm (ngăn cách bằng dấu ;)
              </label>
              <input
                type="text"
                required
                placeholder="VD: XMD5UT; BK002; BK003"
                value={form.applicableSkus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    applicableSkus: e.target.value.toUpperCase(),
                  })
                }
                className="w-full rounded-2xl px-4 py-2.5 font-mono text-sm uppercase outline-none"
              />
            </div>
          )}

          {/* Nút thêm */}
          <div className="flex items-end lg:col-start-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-gold h-[42px] w-full cursor-pointer rounded-2xl px-6 text-xs font-semibold uppercase tracking-[0.16em] disabled:opacity-50"
            >
              {isSubmitting ? "Đang tạo..." : "+ Thêm Voucher"}
            </button>
          </div>
        </div>
      </form>

      {/* Thông báo */}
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

      {/* Bảng danh sách voucher */}
      <div
        className="overflow-hidden rounded-3xl"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b text-[11px] font-semibold uppercase tracking-[0.18em]">
                <th className="px-6 py-4">Mã</th>
                <th className="px-6 py-4">Ưu đãi</th>
                <th className="px-6 py-4">Điều kiện & Phạm vi</th>
                <th className="px-6 py-4 text-center">Đã dùng</th>
                <th className="px-6 py-4 text-center">Trạng thái</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {vouchers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center font-serif italic"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Chưa có mã giảm giá nào. Hãy tạo mã đầu tiên ở khung phía trên.
                  </td>
                </tr>
              ) : (
                vouchers.map((v) => {
                  const isExpired =
                    v.expiresAt !== null &&
                    new Date(v.expiresAt).getTime() < Date.now();

                  const skuList = v.applicableSkus
                    ? v.applicableSkus
                        .split(";")
                        .map((s) => s.trim())
                        .filter(Boolean)
                    : [];

                  return (
                    <tr key={v.id} className="border-b last:border-0">
                      <td
                        className="px-6 py-4 font-mono text-sm font-bold"
                        style={{ color: "var(--accent-ink)" }}
                      >
                        {v.code}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="font-serif text-base font-bold"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {v.discountType === "PERCENT"
                            ? `-${v.discountValue}%`
                            : `-${v.discountValue.toLocaleString("vi-VN")}đ`}
                        </span>
                        {v.discountType === "PERCENT" && v.maxDiscount && (
                          <span
                            className="block text-xs"
                            style={{ color: "var(--text-muted)" }}
                          >
                            Tối đa {v.maxDiscount.toLocaleString("vi-VN")}đ
                          </span>
                        )}
                      </td>
                      <td
                        className="px-6 py-4 text-xs leading-relaxed"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        <div>
                          Đơn từ:{" "}
                          <strong>
                            {v.minOrderValue.toLocaleString("vi-VN")}đ
                          </strong>
                        </div>
                        <div>
                          Áp dụng:{" "}
                          {skuList.length > 0 ? (
                            <span
                              className="font-mono font-semibold"
                              style={{ color: "var(--accent-ink)" }}
                            >
                              {skuList.join(", ")}
                            </span>
                          ) : (
                            <span>Toàn bộ sản phẩm</span>
                          )}
                        </div>
                        <div style={{ color: "var(--text-muted)" }}>
                          HSD:{" "}
                          {v.expiresAt
                            ? new Date(v.expiresAt).toLocaleDateString("vi-VN")
                            : "Không giới hạn"}
                        </div>
                      </td>
                      <td
                        className="px-6 py-4 text-center font-mono text-xs"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {v.usedCount} / {v.usageLimit ?? "∞"}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {isExpired ? (
                          <span
                            className="rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
                            style={{
                              background: "rgba(148, 163, 184, 0.14)",
                              border: "1px solid rgba(148, 163, 184, 0.35)",
                              color: "var(--text-muted)",
                            }}
                          >
                            Hết hạn
                          </span>
                        ) : v.isActive ? (
                          <span
                            className="rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
                            style={{
                              background: "rgba(16, 185, 129, 0.14)",
                              border: "1px solid rgba(16, 185, 129, 0.45)",
                              color: "#34D399",
                            }}
                          >
                            Đang bật
                          </span>
                        ) : (
                          <span
                            className="rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
                            style={{
                              background: "rgba(245, 158, 11, 0.14)",
                              border: "1px solid rgba(245, 158, 11, 0.45)",
                              color: "#FBBF24",
                            }}
                          >
                            Tạm tắt
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={busyId === v.id}
                            onClick={() => handleToggleActive(v)}
                            className="h-8 cursor-pointer rounded-xl px-3 text-[11px] font-semibold uppercase tracking-wider disabled:opacity-50"
                            style={{
                              background: "var(--accent-soft)",
                              border: "1px solid var(--border-strong)",
                              color: "var(--accent-ink)",
                            }}
                          >
                            {v.isActive ? "Tắt" : "Bật"}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === v.id}
                            onClick={() => handleDelete(v)}
                            className="h-8 cursor-pointer rounded-xl px-3 text-[11px] font-semibold uppercase tracking-wider text-rose-400 hover:bg-rose-500/20 disabled:opacity-50"
                            style={{
                              background: "rgba(244, 63, 94, 0.12)",
                              border: "1px solid rgba(244, 63, 94, 0.35)",
                            }}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}