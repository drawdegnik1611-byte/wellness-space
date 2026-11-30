"use client";

import { useEffect, useRef, useState } from "react";
import { useCartStore } from "@/store/useCartStore";
import { useCelestial } from "@/components/providers/CelestialProvider";

export default function VoucherBox() {
  const { playChime } = useCelestial();
  const {
    items,
    getTotalPrice,
    appliedVoucher,
    discountAmount,
    setVoucher,
    clearVoucher,
  } = useCartStore();

  const [voucherInput, setVoucherInput] = useState(appliedVoucher || "");
  const [isApplying, setIsApplying] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(
    appliedVoucher && discountAmount > 0
      ? {
          type: "success",
          text: `✦ Đã áp dụng mã ${appliedVoucher} (-${Math.round(
            discountAmount
          ).toLocaleString("vi-VN")}đ)`,
        }
      : null
  );

  // Chữ ký giỏ hàng để tự kiểm tra lại voucher khi khách đổi số lượng / xóa sách
  const itemsSignature = items.map((i) => `${i.id}:${i.quantity}`).join("|");
  const prevSigRef = useRef(itemsSignature);

  useEffect(() => {
    setVoucherInput(appliedVoucher || "");
  }, [appliedVoucher]);

  useEffect(() => {
    if (prevSigRef.current === itemsSignature) return;
    prevSigRef.current = itemsSignature;

    if (!appliedVoucher) return;
    if (items.length === 0) {
      clearVoucher();
      setNotice(null);
      return;
    }

    // Tự động kiểm tra lại điều kiện đơn tối thiểu / SKU / % giảm khi giỏ hàng thay đổi
    const revalidate = async () => {
      try {
        const res = await fetch("/api/vouchers/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: appliedVoucher,
            subTotal: Math.round(getTotalPrice()),
            items: items.map((item) => ({
              productId: item.id,
              quantity: item.quantity,
              price: Math.round(item.price * (1 - (item.discount || 0) / 100)),
            })),
          }),
        });
        const data = await res.json();

        if (res.ok && data.success) {
          setVoucher(data.code, data.discountAmount);
          setNotice({
            type: "success",
            text: `✦ Đã cập nhật ưu đãi mã ${data.code} (-${Math.round(
              data.discountAmount
            ).toLocaleString("vi-VN")}đ)`,
          });
        } else {
          clearVoucher();
          setNotice({
            type: "error",
            text:
              data.error ||
              "Mã giảm giá không còn thỏa điều kiện với giỏ hàng hiện tại.",
          });
        }
      } catch {
        // Giữ nguyên nếu mạng tạm gián đoạn
      }
    };

    revalidate();
  }, [itemsSignature, appliedVoucher, items, getTotalPrice, setVoucher, clearVoucher]);

  const handleApply = async () => {
    const code = voucherInput.trim().toUpperCase();
    if (!code) {
      setNotice({ type: "error", text: "Vui lòng nhập mã giảm giá." });
      return;
    }

    setIsApplying(true);
    setNotice(null);

    try {
      const res = await fetch("/api/vouchers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          subTotal: Math.round(getTotalPrice()),
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
            price: Math.round(item.price * (1 - (item.discount || 0) / 100)),
          })),
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        playChime(4);
        setVoucher(data.code, data.discountAmount);
        setVoucherInput(data.code);
        setNotice({
          type: "success",
          text: `✦ Đã áp dụng mã ${data.code} (-${Math.round(
            data.discountAmount
          ).toLocaleString("vi-VN")}đ)`,
        });
      } else {
        clearVoucher();
        setNotice({
          type: "error",
          text: data.error || "Mã giảm giá không hợp lệ.",
        });
      }
    } catch {
      setNotice({
        type: "error",
        text: "Không thể kiểm tra mã giảm giá lúc này.",
      });
    } finally {
      setIsApplying(false);
    }
  };

  const handleRemove = () => {
    clearVoucher();
    setVoucherInput("");
    setNotice(null);
  };

  return (
    <div>
      <label
        className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
        style={{ color: "var(--accent-ink)" }}
      >
        Mã giảm giá
      </label>

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Nhập mã giảm giá..."
          value={voucherInput}
          onChange={(e) => {
            setVoucherInput(e.target.value);
            if (notice?.type === "error") setNotice(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !appliedVoucher && !isApplying) {
              e.preventDefault();
              handleApply();
            }
          }}
          disabled={appliedVoucher !== "" || isApplying}
          style={{
            background: "var(--surface-input)",
            border: "1px solid var(--border-hairline)",
            color: "var(--text-primary)",
          }}
          className="flex-1 rounded-2xl px-4 py-2.5 font-sans text-sm uppercase outline-none placeholder:normal-case placeholder:text-[var(--text-muted)] focus:border-[var(--gold-primary)] disabled:opacity-50"
        />

        {appliedVoucher ? (
          <button
            type="button"
            onClick={handleRemove}
            className="cursor-pointer rounded-2xl px-4 text-xs font-semibold uppercase tracking-wider text-rose-400 transition-colors hover:bg-rose-500/10"
            style={{ border: "1px solid rgba(244, 63, 94, 0.4)" }}
          >
            Hủy
          </button>
        ) : (
          <button
            type="button"
            onClick={handleApply}
            disabled={isApplying}
            className="btn-gold cursor-pointer rounded-2xl px-5 text-xs font-semibold uppercase tracking-wider disabled:opacity-60"
          >
            {isApplying ? "..." : "Áp dụng"}
          </button>
        )}
      </div>

      {notice && (
        <div
          role="status"
          className="mt-3 rounded-xl px-3.5 py-2 font-sans text-xs font-medium"
          style={
            notice.type === "success"
              ? {
                  background: "var(--accent-soft)",
                  border: "1px solid var(--border-strong)",
                  color: "var(--accent-ink)",
                }
              : {
                  background: "rgba(244, 63, 94, 0.12)",
                  border: "1px solid rgba(244, 63, 94, 0.35)",
                  color: "#F43F5E",
                }
          }
        >
          {notice.text}
        </div>
      )}
    </div>
  );
}