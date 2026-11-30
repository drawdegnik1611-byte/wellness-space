"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdminOnly } from "@/components/admin/AdminRoleProvider";
import { useCelestial } from "@/components/providers/CelestialProvider";

type AdminProduct = {
  id: string;
  title: string;
  price: number;
  discount: number | null;
  inStock: number;
  coverImage: string | null;
};

export default function ProductTable({
  products: initialProducts,
}: {
  products: AdminProduct[];
}) {
  const router = useRouter();
  const { playChime } = useCelestial();

  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [restockId, setRestockId] = useState<string | null>(null);
  const [restockQty, setRestockQty] = useState<string>("10");
  const [isRestocking, setIsRestocking] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn sách "${title}"?`)) return;
    setIsDeleting(id);
    setNotice(null);

    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        playChime(2);
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setNotice({ type: "success", text: `✦ Đã xóa sách "${title}".` });
        router.refresh();
      } else {
        setNotice({
          type: "error",
          text: data.error || "Bạn không có quyền xóa sản phẩm này.",
        });
      }
    } catch {
      setNotice({ type: "error", text: "Lỗi kết nối đến máy chủ." });
    } finally {
      setIsDeleting(null);
    }
  };

  const handleRestockSubmit = async (product: AdminProduct) => {
    const qty = parseInt(restockQty, 10);
    if (!Number.isInteger(qty) || qty <= 0) {
      setNotice({
        type: "error",
        text: "Số lượng nhập kho phải là số nguyên lớn hơn 0.",
      });
      return;
    }

    setIsRestocking(true);
    setNotice(null);

    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addStock: qty }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        playChime(4);
        setProducts((prev) =>
          prev.map((p) =>
            p.id === product.id ? { ...p, inStock: data.product.inStock } : p
          )
        );
        setNotice({
          type: "success",
          text: `✦ Đã nhập thêm ${qty} cuốn "${product.title}" (Tồn kho mới: ${data.product.inStock}).`,
        });
        setRestockId(null);
        setRestockQty("10");
        router.refresh();
      } else {
        setNotice({
          type: "error",
          text: data.error || "Không thể nhập kho lúc này.",
        });
      }
    } catch {
      setNotice({ type: "error", text: "Lỗi kết nối khi nhập kho." });
    } finally {
      setIsRestocking(false);
    }
  };

  return (
    <div className="space-y-4">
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
          <table className="w-full min-w-[680px] border-collapse text-left font-sans text-sm">
            <thead>
              <tr className="border-b text-[11px] font-semibold uppercase tracking-[0.18em]">
                <th className="px-6 py-4">Sách</th>
                <th className="px-6 py-4">Giá bán</th>
                <th className="px-6 py-4">Kho hàng</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-12 text-center font-serif italic"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Chưa có cuốn sách nào trong tủ sách.
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const discount = product.discount || 0;
                  const finalPrice = Math.round(
                    product.price * (1 - discount / 100)
                  );
                  const isLowStock =
                    product.inStock > 0 && product.inStock <= 5;
                  const isOutOfStock = product.inStock === 0;
                  const isRestockOpen = restockId === product.id;

                  return (
                    <tr key={product.id} className="border-b last:border-0">
                      {/* Cột Tên & Ảnh */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          <div
                            className="h-12 w-9 shrink-0 overflow-hidden rounded-lg"
                            style={{
                              background: "var(--accent-soft)",
                              border: "1px solid var(--border-hairline)",
                            }}
                          >
                            {product.coverImage && (
                              <img
                                src={product.coverImage}
                                className="h-full w-full object-cover"
                                alt={product.title}
                              />
                            )}
                          </div>
                          <span
                            className="font-serif text-base font-semibold"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {product.title}
                          </span>
                        </div>
                      </td>

                      {/* Cột Giá & Chiết khấu */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span
                            className="font-serif text-base font-bold"
                            style={{ color: "var(--accent-ink)" }}
                          >
                            {finalPrice.toLocaleString("vi-VN")}đ
                          </span>
                          {discount > 0 && (
                            <div className="flex items-center gap-2 text-xs">
                              <span
                                className="line-through"
                                style={{ color: "var(--text-muted)" }}
                              >
                                {product.price.toLocaleString("vi-VN")}đ
                              </span>
                              <span className="font-semibold text-rose-400">
                                -{discount}%
                              </span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Cột Tồn kho */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="font-mono text-sm font-bold"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {product.inStock}
                          </span>
                          {isOutOfStock ? (
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                              style={{
                                background: "rgba(244, 63, 94, 0.14)",
                                border: "1px solid rgba(244, 63, 94, 0.45)",
                                color: "#FB7185",
                              }}
                            >
                              Hết hàng
                            </span>
                          ) : isLowStock ? (
                            <span
                              className="animate-pulse rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                              style={{
                                background: "rgba(245, 158, 11, 0.14)",
                                border: "1px solid rgba(245, 158, 11, 0.45)",
                                color: "#FBBF24",
                              }}
                            >
                              Sắp hết
                            </span>
                          ) : (
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                              style={{
                                background: "rgba(16, 185, 129, 0.14)",
                                border: "1px solid rgba(16, 185, 129, 0.45)",
                                color: "#34D399",
                              }}
                            >
                              Còn hàng
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Cột Thao tác */}
                      <td className="px-6 py-4 text-right">
                        {isRestockOpen ? (
                          <div className="flex items-center justify-end gap-2">
                            <input
                              type="number"
                              min={1}
                              max={9999}
                              value={restockQty}
                              onChange={(e) => setRestockQty(e.target.value)}
                              className="w-20 rounded-xl px-2.5 py-1.5 text-center text-xs font-semibold outline-none"
                              aria-label="Số lượng nhập thêm"
                            />
                            <button
                              type="button"
                              disabled={isRestocking}
                              onClick={() => handleRestockSubmit(product)}
                              className="btn-gold h-8 cursor-pointer rounded-xl px-3 text-[11px] font-semibold uppercase tracking-wider disabled:opacity-50"
                            >
                              {isRestocking ? "..." : "Lưu"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setRestockId(null)}
                              className="h-8 cursor-pointer rounded-xl px-2.5 text-[11px] font-medium"
                              style={{
                                background: "var(--accent-soft)",
                                color: "var(--text-secondary)",
                              }}
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            {/* Cả ADMIN và EDITOR đều được nhập thêm kho */}
                            <button
                              type="button"
                              onClick={() => {
                                setRestockId(product.id);
                                setRestockQty("10");
                                setNotice(null);
                              }}
                              className="inline-flex h-8 cursor-pointer items-center justify-center rounded-xl px-3 text-[11px] font-semibold uppercase tracking-wider transition-colors hover:bg-emerald-500/20"
                              style={{
                                background: "rgba(16, 185, 129, 0.14)",
                                border: "1px solid rgba(16, 185, 129, 0.4)",
                                color: "#34D399",
                              }}
                            >
                              + Nhập kho
                            </button>

                            {/* Ẩn hoàn toàn SỬA & XÓA đối với EDITOR */}
                            <AdminOnly>
                              <Link
                                href={`/admin/products/edit/${product.id}`}
                                className="inline-flex h-8 items-center justify-center rounded-xl px-3 text-[11px] font-semibold uppercase tracking-wider transition-colors hover:opacity-85"
                                style={{
                                  background: "var(--accent-soft)",
                                  border: "1px solid var(--border-strong)",
                                  color: "var(--accent-ink)",
                                }}
                              >
                                Sửa
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDelete(product.id, product.title)
                                }
                                disabled={isDeleting === product.id}
                                className="inline-flex h-8 cursor-pointer items-center justify-center rounded-xl px-3 text-[11px] font-semibold uppercase tracking-wider text-rose-400 transition-colors hover:bg-rose-500/20 disabled:opacity-50"
                                style={{
                                  background: "rgba(244, 63, 94, 0.12)",
                                  border: "1px solid rgba(244, 63, 94, 0.35)",
                                }}
                              >
                                {isDeleting === product.id ? "..." : "Xóa"}
                              </button>
                            </AdminOnly>
                          </div>
                        )}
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