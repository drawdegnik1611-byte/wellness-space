"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCelestial } from "@/components/providers/CelestialProvider";
import CelestialDecorations from "@/components/ui/CelestialDecorations";

export default function LoginPage() {
  const router = useRouter();
  const { playChime } = useCelestial();

  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleToggleMode = () => {
    setIsLoginMode((prev) => !prev);
    setError("");
    setSuccessMsg("");
    playChime(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccessMsg("");

    const url = isLoginMode ? "/api/auth/login" : "/api/auth/register";

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Thông tin chưa chính xác, vui lòng thử lại.");
        setIsLoading(false);
        return;
      }

      if (!isLoginMode) {
        playChime(4);
        setSuccessMsg("✦ Đăng ký thành công! Bạn có thể đăng nhập ngay bây giờ.");
        setIsLoginMode(true);
        setFormData((prev) => ({ ...prev, password: "" }));
        setIsLoading(false);
      } else {
        playChime(3);
        const params = new URLSearchParams(window.location.search);
        const redirectUrl = params.get("redirect");

        if (redirectUrl) {
          router.push(redirectUrl);
        } else if (data.role === "ADMIN" || data.role === "EDITOR") {
          router.push("/admin");
        } else {
          router.push("/");
        }

        router.refresh();
      }
    } catch {
      setError("Lỗi kết nối đến máy chủ. Vui lòng thử lại sau.");
      setIsLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 pt-28 pb-16">
      {/* Họa tiết trăng sao treo nhẹ ở hai góc */}
      <CelestialDecorations
        showAstrolabe={true}
        showHangingCharms={true}
        showConstellations={false}
      />

      {/* Quầng sáng nền phía sau khung đăng nhập */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl opacity-80"
        style={{ background: "var(--hero-glow)" }}
      />

      {/* Khung Form kính mờ viền ánh kim */}
      <div
        className="relative z-10 w-full max-w-md overflow-hidden rounded-[2.25rem] p-8 backdrop-blur-xl transition-colors duration-500 sm:p-10"
        style={{
          background: "var(--surface-glass-strong)",
          border: "1px solid var(--border-strong)",
          boxShadow: "var(--shadow-elevated)",
        }}
      >
        {/* Đường sáng mảnh ở đỉnh card */}
        <div
          className="pointer-events-none absolute left-[18%] right-[18%] top-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent, var(--gold-primary), transparent)",
          }}
        />

        {/* Header form */}
        <div className="mb-8 text-center">
          <Link
            href="/"
            onClick={() => playChime(0)}
            className="mb-2 inline-block font-script text-5xl leading-[1.2] gold-shimmer-text"
          >
            Cosmic Cat
          </Link>

          <h1
            className="mt-1 font-serif text-2xl font-semibold sm:text-3xl"
            style={{ color: "var(--text-primary)" }}
          >
            {isLoginMode ? "Chào mừng trở lại" : "Mở cánh cửa ngân hà"}
          </h1>

          <p
            className="mt-2 font-sans text-sm font-light"
            style={{ color: "var(--text-secondary)" }}
          >
            {isLoginMode
              ? "Đăng nhập để lưu bài viết và theo dõi tủ sách của bạn."
              : "Tạo một góc nhỏ cho riêng mình tại Cosmic Cat."}
          </p>
        </div>

        {/* Thông báo lỗi */}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-2xl px-4 py-3 text-center font-sans text-xs font-medium"
            style={{
              background: "rgba(244, 63, 94, 0.14)",
              border: "1px solid rgba(244, 63, 94, 0.4)",
              color: "#FB7185",
            }}
          >
            {error}
          </div>
        )}

        {/* Thông báo đăng ký thành công */}
        {successMsg && (
          <div
            role="status"
            className="mb-5 rounded-2xl px-4 py-3 text-center font-sans text-xs font-medium"
            style={{
              background: "var(--accent-soft)",
              border: "1px solid var(--border-strong)",
              color: "var(--accent-ink)",
            }}
          >
            {successMsg}
          </div>
        )}

        {/* Form nhập liệu */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {!isLoginMode && (
            <div>
              <label
                htmlFor="name"
                className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--accent-ink)" }}
              >
                Họ và tên
              </label>
              <input
                id="name"
                type="text"
                required
                placeholder="Tên hiển thị của bạn..."
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full rounded-2xl px-4 py-3 font-sans text-sm outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--gold-primary)]"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--text-primary)",
                }}
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: "var(--accent-ink)" }}
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="ban@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full rounded-2xl px-4 py-3 font-sans text-sm outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--gold-primary)]"
              style={{
                background: "var(--surface-card)",
                border: "1px solid var(--border-hairline)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: "var(--accent-ink)" }}
            >
              Mật khẩu
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete={isLoginMode ? "current-password" : "new-password"}
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full rounded-2xl py-3 pl-4 pr-12 font-sans text-sm outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--gold-primary)]"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--text-primary)",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer p-1 opacity-75 transition-opacity hover:opacity-100"
                style={{ color: "var(--text-secondary)" }}
              >
                {showPassword ? (
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            disabled={isLoading}
            type="submit"
            className="btn-gold mt-3 flex h-12 w-full cursor-pointer items-center justify-center rounded-full px-6 font-sans text-xs font-semibold uppercase tracking-[0.2em] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isLoading
              ? "Đang xử lý..."
              : isLoginMode
                ? "✦ Đăng nhập"
                : "✦ Tạo tài khoản"}
          </button>
        </form>

        {/* Chuyển đổi chế độ Đăng nhập / Đăng ký */}
        <div
          className="mt-8 border-t pt-6 text-center"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <p
            className="font-sans text-sm font-light"
            style={{ color: "var(--text-secondary)" }}
          >
            {isLoginMode ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
            <button
              type="button"
              onClick={handleToggleMode}
              className="cursor-pointer font-semibold underline-offset-4 transition-opacity hover:underline hover:opacity-85"
              style={{ color: "var(--accent-ink)" }}
            >
              {isLoginMode ? "Đăng ký ngay" : "Đăng nhập"}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}