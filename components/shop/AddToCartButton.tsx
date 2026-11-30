"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useCartStore } from "@/store/useCartStore";
import { useCelestial } from "@/components/providers/CelestialProvider";

type AddToCartProps = {
  product: {
    id: string;
    title: string;
    price: number;
    discount: number;
    coverImage: string;
    inStock: number;
  };
};

type FeedbackState = {
  type: "success" | "warning";
  message: string;
} | null;

export default function AddToCartButton({ product }: AddToCartProps) {
  const addItem = useCartStore((state) => state.addItem);
  const { playChime } = useCelestial();

  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stockLimit = Math.max(0, Math.floor(product.inStock));
  const isOutOfStock = stockLimit <= 0;
  const isLowStock = stockLimit > 0 && stockLimit < 5;

  const safeQuantity = isOutOfStock ? 0 : Math.min(quantity, stockLimit);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const showFeedback = (next: FeedbackState) => {
    setFeedback(next);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setFeedback(null), 2800);
  };

  const handleDecrease = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setQuantity((current) => Math.max(1, current - 1));
  };

  const handleIncrease = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setQuantity((current) => Math.min(stockLimit, current + 1));
  };

  const handleAddToCart = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) return;

    const addedQuantity = addItem(product, safeQuantity);

    if (addedQuantity === 0) {
      showFeedback({
        type: "warning",
        message: "Đã đạt giới hạn tồn kho trong giỏ hàng.",
      });
      return;
    }

    playChime(3);

    if (addedQuantity < safeQuantity) {
      showFeedback({
        type: "warning",
        message: `Kho chỉ còn bổ sung được ${addedQuantity} cuốn. Đã thêm vào giỏ.`,
      });
      return;
    }

    showFeedback({
      type: "success",
      message: `✦ Đã thêm ${addedQuantity} cuốn vào giỏ hàng`,
    });
  };

  return (
    <div className="mt-3 w-full space-y-3">
      {/* BỘ CHỌN SỐ LƯỢNG */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col">
          <span
            className="font-sans text-xs font-medium uppercase tracking-[0.16em]"
            style={{ color: "var(--text-secondary)" }}
          >
            Số lượng
          </span>
          {isLowStock && (
            <span className="mt-0.5 font-sans text-[11px] font-medium text-amber-400">
              Sắp hết ({stockLimit} cuốn)
            </span>
          )}
        </div>

        <div
          className={`inline-flex h-10 items-center overflow-hidden rounded-full transition-opacity ${
            isOutOfStock ? "opacity-45" : ""
          }`}
          style={{
            background: "var(--surface-glass-strong)",
            border: "1px solid var(--border-hairline)",
          }}
        >
          <button
            type="button"
            onClick={handleDecrease}
            disabled={isOutOfStock || safeQuantity <= 1}
            aria-label="Giảm số lượng"
            className="flex h-full w-10 cursor-pointer items-center justify-center text-base font-medium transition-colors hover:bg-amber-400/10 disabled:cursor-not-allowed disabled:opacity-35"
            style={{ color: "var(--text-primary)" }}
          >
            −
          </button>

          <span
            aria-live="polite"
            className="flex h-full min-w-10 items-center justify-center border-x px-2 font-sans text-sm font-semibold"
            style={{
              borderColor: "var(--border-hairline)",
              color: "var(--accent-ink)",
            }}
          >
            {safeQuantity}
          </span>

          <button
            type="button"
            onClick={handleIncrease}
            disabled={isOutOfStock || safeQuantity >= stockLimit}
            aria-label="Tăng số lượng"
            className="flex h-full w-10 cursor-pointer items-center justify-center text-base font-medium transition-colors hover:bg-amber-400/10 disabled:cursor-not-allowed disabled:opacity-35"
            style={{ color: "var(--text-primary)" }}
          >
            +
          </button>
        </div>
      </div>

      {/* NÚT THÊM VÀO GIỎ */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isOutOfStock}
        className={`flex w-full items-center justify-center gap-2 rounded-full py-3 font-sans text-xs font-semibold uppercase tracking-[0.16em] transition-all ${
          isOutOfStock ? "cursor-not-allowed opacity-55" : "btn-gold cursor-pointer"
        }`}
        style={
          isOutOfStock
            ? {
                background: "var(--surface-card)",
                border: "1px solid var(--border-hairline)",
                color: "var(--text-muted)",
              }
            : undefined
        }
      >
        <svg
          className="h-4 w-4 shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
          />
        </svg>
        <span>{isOutOfStock ? "Hết hàng" : "Thêm vào giỏ"}</span>
      </button>

      {/* THÔNG BÁO PHẢN HỒI MƯỢT (THAY ALERT) */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl px-3.5 py-2 text-center font-sans text-xs font-medium"
          style={
            feedback.type === "success"
              ? {
                  background: "var(--accent-soft)",
                  border: "1px solid var(--border-strong)",
                  color: "var(--accent-ink)",
                }
              : {
                  background: "rgba(245, 158, 11, 0.14)",
                  border: "1px solid rgba(245, 158, 11, 0.4)",
                  color: "#FBBF24",
                }
          }
        >
          {feedback.message}
        </div>
      )}
    </div>
  );
}