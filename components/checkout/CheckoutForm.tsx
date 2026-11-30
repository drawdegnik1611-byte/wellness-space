"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CheckoutFormData, LocationOption } from "./types";

interface CheckoutFormProps {
  formData: CheckoutFormData;
  setFormData: React.Dispatch<React.SetStateAction<CheckoutFormData>>;
  isLoggedIn: boolean;
  error: string;
  provinces: LocationOption[];
  districts: LocationOption[];
  wards: LocationOption[];
  onCityChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onDistrictChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onWardChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function CheckoutForm({
  formData,
  setFormData,
  isLoggedIn,
  error,
  provinces,
  districts,
  wards,
  onCityChange,
  onDistrictChange,
  onWardChange,
  onSubmit,
}: CheckoutFormProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestionBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionBoxRef.current &&
        !suggestionBoxRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, []);

  const handleStreetInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, street: value }));

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (value.trim().length < 2) {
      setShowSuggestions(false);
      setSuggestions([]);
      return;
    }

    const areaSuffix = [formData.ward, formData.district, formData.city]
      .filter(Boolean)
      .join(", ");
    const quickSuggestions = areaSuffix
      ? [`${value.trim()} (${areaSuffix})`, `Số ${value.trim()}, ${areaSuffix}`]
      : [`${value.trim()}, TP. Hồ Chí Minh`, `${value.trim()}, Hà Nội`];

    setSuggestions(quickSuggestions);
    setShowSuggestions(true);

    searchTimeoutRef.current = setTimeout(async () => {
      try {
        setIsSearchingAddress(true);
        const query = areaSuffix
          ? `${value.trim()}, ${formData.city || "Việt Nam"}`
          : value.trim();
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&countrycodes=vn&addressdetails=1&limit=5&q=${encodeURIComponent(
            query
          )}`,
          { headers: { "Accept-Language": "vi" } }
        );
        const data = await res.json();

        if (Array.isArray(data) && data.length > 0) {
          const mapResults = data.map((item: { display_name: string }) => {
            const parts = item.display_name
              .split(",")
              .map((s) => s.trim());
            return parts.slice(0, 3).join(", ");
          });
          setSuggestions(
            Array.from(new Set([...mapResults, ...quickSuggestions])).slice(0, 5)
          );
        }
      } catch {
      } finally {
        setIsSearchingAddress(false);
      }
    }, 350);
  };

  const inputStyle = {
    background: "var(--surface-input)",
    border: "1px solid var(--border-hairline)",
    color: "var(--text-primary)",
  };

  return (
    <div
      className="rounded-[2.25rem] p-6 backdrop-blur-xl sm:p-8 md:p-10"
      style={{
        background: "var(--surface-glass-strong)",
        border: "1px solid var(--border-hairline)",
        boxShadow: "var(--shadow-elevated)",
      }}
    >
      <div
        className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-5"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <h2
          className="font-serif text-2xl font-semibold"
          style={{ color: "var(--text-primary)" }}
        >
          Thông tin nhận hàng
        </h2>
        {!isLoggedIn && (
          <Link
            href="/login?redirect=/checkout"
            className="font-sans text-xs font-medium underline-offset-4 hover:underline"
            style={{ color: "var(--accent-ink)" }}
          >
            Đã có tài khoản? Đăng nhập →
          </Link>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-2xl px-4 py-3 font-sans text-xs font-medium"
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
        id="checkout-form"
        onSubmit={onSubmit}
        className="flex flex-col gap-6"
      >
        {/* Họ tên, Email, SĐT */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label
              className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: "var(--accent-ink)" }}
            >
              Họ và tên
            </label>
            <input
              type="text"
              required
              placeholder="Nhập họ và tên người nhận"
              value={formData.customerName}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  customerName: e.target.value,
                }))
              }
              style={inputStyle}
              className="w-full rounded-2xl px-4 py-3 font-sans text-sm outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--gold-primary)]"
            />
          </div>

          <div>
            <label
              className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: "var(--accent-ink)" }}
            >
              Email
            </label>
            <input
              type="email"
              required
              placeholder="Nhập email nhận thông báo đơn"
              value={formData.customerEmail}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  customerEmail: e.target.value,
                }))
              }
              readOnly={isLoggedIn}
              style={
                isLoggedIn
                  ? {
                      background: "var(--surface-card)",
                      border: "1px solid var(--border-hairline)",
                      color: "var(--text-muted)",
                    }
                  : inputStyle
              }
              className={`w-full rounded-2xl px-4 py-3 font-sans text-sm outline-none transition-colors placeholder:text-[var(--text-muted)] ${
                isLoggedIn
                  ? "cursor-not-allowed opacity-75"
                  : "focus:border-[var(--gold-primary)]"
              }`}
            />
          </div>

          <div>
            <label
              className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: "var(--accent-ink)" }}
            >
              Số điện thoại
            </label>
            <input
              type="tel"
              required
              placeholder="Nhập số điện thoại liên hệ"
              value={formData.customerPhone}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  customerPhone: e.target.value,
                }))
              }
              style={inputStyle}
              className="w-full rounded-2xl px-4 py-3 font-sans text-sm outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--gold-primary)]"
            />
          </div>
        </div>

        <hr style={{ borderColor: "var(--border-hairline)" }} />

        {/* Loại địa chỉ */}
        <div>
          <label
            className="mb-3 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: "var(--accent-ink)" }}
          >
            Loại địa chỉ
          </label>
          <div className="grid grid-cols-2 gap-4">
            {(
              [
                { value: "HOME", label: "🏠 Nhà riêng" },
                { value: "COMPANY", label: "🏢 Công ty" },
              ] as const
            ).map((opt) => {
              const active = formData.addressType === opt.value;
              return (
                <label
                  key={opt.value}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-3 font-sans text-sm font-medium transition-all"
                  style={{
                    background: active
                      ? "var(--accent-soft)"
                      : "var(--surface-card)",
                    border: `1px solid ${
                      active ? "var(--gold-primary)" : "var(--border-hairline)"
                    }`,
                    color: active
                      ? "var(--accent-ink)"
                      : "var(--text-secondary)",
                  }}
                >
                  <input
                    type="radio"
                    name="addressType"
                    value={opt.value}
                    className="hidden"
                    checked={active}
                    onChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        addressType: opt.value,
                      }))
                    }
                  />
                  {opt.label}
                </label>
              );
            })}
          </div>
        </div>

        {/* Tỉnh / Quận / Phường */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label
              className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: "var(--accent-ink)" }}
            >
              Tỉnh / Thành phố
            </label>
            <select
              required
              value={formData.cityCode}
              onChange={onCityChange}
              style={inputStyle}
              className="w-full cursor-pointer truncate rounded-2xl px-4 py-3 font-sans text-sm outline-none focus:border-[var(--gold-primary)]"
            >
              <option value="">Chọn Tỉnh/Thành</option>
              {provinces.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: "var(--accent-ink)" }}
            >
              Quận / Huyện
            </label>
            <select
              required
              value={formData.districtCode}
              onChange={onDistrictChange}
              disabled={districts.length === 0}
              style={inputStyle}
              className="w-full cursor-pointer truncate rounded-2xl px-4 py-3 font-sans text-sm outline-none focus:border-[var(--gold-primary)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <option value="">Chọn Quận/Huyện</option>
              {districts.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: "var(--accent-ink)" }}
            >
              Phường / Xã
            </label>
            <select
              required
              value={formData.wardCode}
              onChange={onWardChange}
              disabled={wards.length === 0}
              style={inputStyle}
              className="w-full cursor-pointer truncate rounded-2xl px-4 py-3 font-sans text-sm outline-none focus:border-[var(--gold-primary)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <option value="">Chọn Phường/Xã</option>
              {wards.map((w) => (
                <option key={w.code} value={w.code}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Số nhà, Tên đường + Gợi ý */}
        <div className="relative" ref={suggestionBoxRef}>
          <label
            className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: "var(--accent-ink)" }}
          >
            Số nhà, Tên đường
          </label>
          <input
            type="text"
            required
            autoComplete="off"
            placeholder="VD: 123 Trần Não..."
            value={formData.street}
            onFocus={() => {
              if (suggestions.length > 0) setShowSuggestions(true);
            }}
            onChange={handleStreetInput}
            style={inputStyle}
            className="w-full rounded-2xl px-4 py-3 font-sans text-sm outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--gold-primary)]"
          />

          {showSuggestions && suggestions.length > 0 && (
            <div
              className="absolute left-0 top-[106%] z-30 w-full overflow-hidden rounded-2xl backdrop-blur-xl"
              style={{
                background: "var(--surface-glass-strong)",
                border: "1px solid var(--border-strong)",
                boxShadow: "var(--shadow-elevated)",
              }}
            >
              {isSearchingAddress && (
                <div
                  className="border-b px-4 py-2 text-[11px] font-medium"
                  style={{
                    borderColor: "var(--border-hairline)",
                    color: "var(--accent-ink)",
                  }}
                >
                  ✦ Đang tìm địa chỉ phù hợp...
                </div>
              )}
              {suggestions.map((sug, i) => (
                <div
                  key={i}
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, street: sug }));
                    setShowSuggestions(false);
                  }}
                  className="flex cursor-pointer items-center gap-2.5 border-b px-4 py-3 font-sans text-sm transition-colors last:border-0 hover:bg-amber-400/10"
                  style={{
                    borderColor: "var(--border-hairline)",
                    color: "var(--text-primary)",
                  }}
                >
                  <svg
                    className="h-4 w-4 shrink-0"
                    style={{ color: "var(--accent-ink)" }}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <span className="line-clamp-1">{sug}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ghi chú */}
        <div>
          <label
            className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: "var(--accent-ink)" }}
          >
            Ghi chú giao hàng
          </label>
          <textarea
            rows={2}
            placeholder="Ghi chú thêm cho người giao hàng (tùy chọn)..."
            value={formData.note}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, note: e.target.value }))
            }
            style={inputStyle}
            className="w-full resize-none rounded-2xl px-4 py-3 font-sans text-sm outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--gold-primary)]"
          />
        </div>

        <hr style={{ borderColor: "var(--border-hairline)" }} />

        {/* Hình thức thanh toán */}
        <div>
          <label
            className="mb-3 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: "var(--accent-ink)" }}
          >
            Hình thức thanh toán
          </label>
          <div className="flex flex-col gap-3">
            {(
              [
                {
                  value: "QR",
                  title: "Chuyển khoản qua mã QR (Khuyên dùng)",
                  desc: "Xác nhận nhanh chóng, không cần chuẩn bị tiền mặt.",
                },
                {
                  value: "COD",
                  title: "Thanh toán tiền mặt khi nhận hàng (COD)",
                  desc: "Thanh toán trực tiếp cho bưu tá khi giao sách.",
                },
              ] as const
            ).map((opt) => {
              const active = formData.paymentMethod === opt.value;
              return (
                <label
                  key={opt.value}
                  className="flex cursor-pointer items-center gap-4 rounded-2xl px-4 py-4 transition-all"
                  style={{
                    background: active
                      ? "var(--accent-soft)"
                      : "var(--surface-card)",
                    border: `1px solid ${
                      active ? "var(--gold-primary)" : "var(--border-hairline)"
                    }`,
                  }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={opt.value}
                    className="hidden"
                    checked={active}
                    onChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        paymentMethod: opt.value,
                      }))
                    }
                  />
                  <div
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2"
                    style={{
                      borderColor: active
                        ? "var(--gold-primary)"
                        : "var(--border-strong)",
                    }}
                  >
                    {active && (
                      <div
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: "var(--gold-primary)" }}
                      />
                    )}
                  </div>
                  <div>
                    <p
                      className="font-sans text-sm font-semibold"
                      style={{
                        color: active
                          ? "var(--accent-ink)"
                          : "var(--text-primary)",
                      }}
                    >
                      {opt.title}
                    </p>
                    <p
                      className="mt-0.5 font-sans text-xs font-light"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {opt.desc}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </form>
    </div>
  );
}