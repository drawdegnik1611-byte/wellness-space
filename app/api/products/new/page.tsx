"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminOnly } from "@/components/admin/AdminRoleProvider";
import { useCelestial } from "@/components/providers/CelestialProvider";

const BOOK_CATEGORIES = [
  "Tủ sách",
  "Tản văn & Chữa lành",
  "Tâm lý & Đời sống",
  "Văn học",
  "Kỹ năng",
];

function generateRandomSku() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "CC";
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default function NewProductPage() {
  const router = useRouter();
  const { playChime } = useCelestial();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    sku: "",
    category: "Tủ sách",
    price: "",
    discount: "0",
    inStock: "10",
    coverImage: "",
    description: "",
  });

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    const autoSlug = title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    setFormData((prev) => ({ ...prev, title, slug: autoSlug }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          sku: formData.sku.trim().toUpperCase(),
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        playChime(4);
        router.push("/admin/products");
        router.refresh();
      } else {
        setError(data.error || "Không thể thêm sách mới.");
        setIsSubmitting(false);
      }
    } catch {
      setError("Lỗi kết nối máy chủ. Vui lòng thử lại.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/admin/products"
            className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition-opacity hover:opacity-80"
            style={{ color: "var(--accent-ink)" }}
          >
            ← Quay lại Tủ sách
          </Link>
          <h1
            className="font-serif text-3xl font-semibold sm:text-4xl"
            style={{ color: "var(--text-primary)" }}
          >
            Thêm <span className="gold-shimmer-text">Ấn Phẩm Mới</span>
          </h1>
        </div>

        <button
          type="submit"
          form="new-product-form"
          disabled={isSubmitting}
          className="btn-gold h-11 cursor-pointer rounded-full px-7 text-xs font-semibold uppercase tracking-[0.18em] disabled:opacity-50"
        >
          {isSubmitting ? "Đang lưu..." : "✦ Lưu Sản Phẩm"}
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-2xl px-4 py-3 text-xs font-medium"
          style={{
            background: "rgba(244, 63, 94, 0.14)",
            border: "1px solid rgba(244, 63, 94, 0.4)",
            color: "#FB7185",
          }}
        >
          {error}
        </div>
      )}

      <form
        id="new-product-form"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 rounded-3xl p-6 sm:p-8 lg:grid-cols-2"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        {/* CỘT TRÁI */}
        <div className="space-y-5">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
              Tên sách *
            </label>
            <input
              type="text"
              required
              placeholder="VD: Dưới Bầu Trời Đêm Thiên Thể"
              value={formData.title}
              onChange={handleTitleChange}
              className="w-full rounded-2xl px-4 py-2.5 text-sm outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
              Đường dẫn (Slug) *
            </label>
            <input
              type="text"
              required
              placeholder="duoi-bau-troi-dem-thien-the"
              value={formData.slug}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, slug: e.target.value }))
              }
              className="w-full rounded-2xl px-4 py-2.5 font-mono text-sm outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
                Mã sản phẩm (SKU) *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="VD: CC8K2M"
                  value={formData.sku}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      sku: e.target.value.toUpperCase(),
                    }))
                  }
                  className="w-full rounded-2xl px-4 py-2.5 font-mono text-sm uppercase outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, sku: generateRandomSku() }))
                  }
                  className="shrink-0 cursor-pointer rounded-2xl px-3 text-[11px] font-semibold uppercase tracking-wider"
                  style={{
                    background: "var(--accent-soft)",
                    border: "1px solid var(--border-strong)",
                    color: "var(--accent-ink)",
                  }}
                >
                  Tạo mã
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
                Chuyên mục
              </label>
              <div className="relative">
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                  className="w-full cursor-pointer appearance-none rounded-2xl py-2.5 pl-4 pr-10 text-sm outline-none"
                >
                  {BOOK_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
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
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
                Giá bán (VNĐ) *
              </label>
              <input
                type="number"
                required
                min={0}
                placeholder="120000"
                value={formData.price}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, price: e.target.value }))
                }
                className="w-full rounded-2xl px-4 py-2.5 text-sm outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
                Tồn kho ban đầu *
              </label>
              <input
                type="number"
                required
                min={0}
                value={formData.inStock}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, inStock: e.target.value }))
                }
                className="w-full rounded-2xl px-4 py-2.5 text-sm outline-none"
              />
            </div>

            {/* Ẩn hẳn ô Chiết khấu với EDITOR */}
            <AdminOnly>
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
                  Chiết khấu (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={formData.discount}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      discount: e.target.value,
                    }))
                  }
                  className="w-full rounded-2xl px-4 py-2.5 text-sm outline-none"
                />
              </div>
            </AdminOnly>
          </div>
        </div>

        {/* CỘT PHẢI */}
        <div className="space-y-5">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
              Link ảnh bìa sách
            </label>
            <input
              type="url"
              placeholder="https://..."
              value={formData.coverImage}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, coverImage: e.target.value }))
              }
              className="w-full rounded-2xl px-4 py-2.5 text-sm outline-none"
            />
            {formData.coverImage && (
              <div className="mt-3 flex items-center gap-3">
                <div
                  className="h-20 w-14 overflow-hidden rounded-xl"
                  style={{
                    background: "var(--accent-soft)",
                    border: "1px solid var(--border-hairline)",
                  }}
                >
                  <img
                    src={formData.coverImage}
                    alt="Xem trước bìa sách"
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Xem trước ảnh bìa
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em]">
              Mô tả sách
            </label>
            <textarea
              rows={6}
              placeholder="Giới thiệu nội dung, cảm nhận hoặc thông số ấn phẩm..."
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              className="w-full resize-none rounded-2xl px-4 py-3 text-sm leading-relaxed outline-none"
            />
          </div>
        </div>
      </form>
    </div>
  );
}