"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCelestial } from "@/components/providers/CelestialProvider";
import CelestialDecorations from "@/components/ui/CelestialDecorations";

const COOLDOWN_DAYS = 30;
const COOLDOWN_MS = COOLDOWN_DAYS * 24 * 60 * 60 * 1000;

interface UserProfile {
  id?: string;
  name: string;
  email: string;
  role: string;
  avatar?: string | null;
  displayName?: string | null;
  displayNameUpdatedAt?: string | null;
}

type NoticeState = {
  type: "success" | "error";
  text: string;
} | null;

export default function ProfilePage() {
  const router = useRouter();
  const { playChime } = useCelestial();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const [displayNameInput, setDisplayNameInput] = useState("");
  const [isSavingName, setIsSavingName] = useState(false);
  const [notice, setNotice] = useState<NoticeState>(null);

  useEffect(() => {
    fetch("/api/auth/check")
      .then((res) => res.json())
      .then((data) => {
        if (!data.success || !data.user) {
          router.push("/login?redirect=/profile");
        } else {
          setUser(data.user);
          setDisplayNameInput(data.user.displayName || data.user.name || "");
        }
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  }, [router]);

  // Tính trạng thái khóa 30 ngày đổi tên hiển thị
  const getCooldownInfo = () => {
    if (!user?.displayNameUpdatedAt) {
      return { isLocked: false, remainingDays: 0, nextDateStr: "" };
    }
    const lastUpdated = new Date(user.displayNameUpdatedAt).getTime();
    const elapsed = Date.now() - lastUpdated;
    if (elapsed >= COOLDOWN_MS) {
      return { isLocked: false, remainingDays: 0, nextDateStr: "" };
    }
    const remainingDays = Math.ceil((COOLDOWN_MS - elapsed) / (24 * 60 * 60 * 1000));
    const nextDateStr = new Date(lastUpdated + COOLDOWN_MS).toLocaleDateString("vi-VN");
    return { isLocked: true, remainingDays, nextDateStr };
  };

  const cooldown = getCooldownInfo();

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setNotice(null);

    if (!file.type.startsWith("image/")) {
      setNotice({ type: "error", text: "Chỉ chấp nhận tệp hình ảnh (JPG, PNG, WebP...)." });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setNotice({ type: "error", text: "Dung lượng ảnh đại diện phải nhỏ hơn 2MB." });
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const res = await fetch("/api/user/avatar", { method: "POST", body: formData });
      const rawText = await res.text();

      let data: { success?: boolean; avatar?: string; error?: string };
      try {
        data = JSON.parse(rawText);
      } catch {
        console.error("Lỗi HTML từ Server:", rawText);
        setNotice({
          type: "error",
          text: "Máy chủ gặp sự cố khi xử lý ảnh. Hãy kiểm tra log ở Terminal.",
        });
        setIsUploading(false);
        return;
      }

      if (res.ok && data.success) {
        playChime(4);
        setUser((prev) => (prev ? { ...prev, avatar: data.avatar } : prev));
        setNotice({ type: "success", text: "✦ Đã cập nhật ảnh đại diện mới!" });
        setTimeout(() => window.location.reload(), 700);
      } else {
        setNotice({ type: "error", text: data.error || "Có lỗi xảy ra khi lưu ảnh." });
      }
    } catch {
      setNotice({ type: "error", text: "Lỗi kết nối mạng, vui lòng thử lại." });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveDisplayName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || cooldown.isLocked) return;

    const trimmed = displayNameInput.trim();
    if (trimmed.length < 2 || trimmed.length > 40) {
      setNotice({ type: "error", text: "Tên hiển thị cần có từ 2 đến 40 ký tự." });
      return;
    }

    setIsSavingName(true);
    setNotice(null);

    try {
      const res = await fetch("/api/user/display-name", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: trimmed }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        playChime(5);
        setUser(data.user);
        setDisplayNameInput(data.user.displayName || trimmed);
        setNotice({
          type: "success",
          text: "✦ Đã lưu tên hiển thị mới. Bạn có thể đổi lại sau 30 ngày.",
        });
      } else {
        setNotice({
          type: "error",
          text: data.error || "Không thể cập nhật tên hiển thị.",
        });
      }
    } catch {
      setNotice({ type: "error", text: "Lỗi kết nối máy chủ, vui lòng thử lại." });
    } finally {
      setIsSavingName(false);
    }
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center pt-28">
        <span
          className="font-serif text-lg italic"
          style={{ color: "var(--accent-ink)" }}
        >
          ✦ Đang mở hồ sơ ngân hà...
        </span>
      </main>
    );
  }

  const currentShownName = user?.displayName || user?.name || "Thành viên";

  return (
    <main className="relative min-h-screen overflow-hidden px-4 pb-28 pt-28 sm:px-6 md:pt-36">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden">
        <CelestialDecorations
          showAstrolabe={false}
          showHangingCharms={true}
          showConstellations={false}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-2xl">
        {/* Khung chính */}
        <div
          className="relative overflow-hidden rounded-[2.25rem] p-6 backdrop-blur-xl transition-colors duration-500 sm:p-10 md:p-12"
          style={{
            background: "var(--surface-glass-strong)",
            border: "1px solid var(--border-strong)",
            boxShadow: "var(--shadow-elevated)",
          }}
        >
          <div
            className="pointer-events-none absolute left-[18%] right-[18%] top-0 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, var(--gold-primary), transparent)",
            }}
          />

          {/* Tiêu đề */}
          <div className="mb-8 text-center">
            <span
              className="text-[11px] font-medium uppercase tracking-[0.24em]"
              style={{ color: "var(--accent-ink)" }}
            >
              ✦ Tài Khoản ✦
            </span>
            <h1 className="mt-1 font-serif text-3xl font-semibold sm:text-4xl">
              Hồ Sơ <span className="gold-shimmer-text">Cá Nhân</span>
            </h1>
          </div>

          {/* Thông báo trạng thái */}
          {notice && (
            <div
              role="status"
              className="mb-6 rounded-2xl px-4 py-3 text-center font-sans text-xs font-medium"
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

          {/* Avatar & Tên hiện tại */}
          <div
            className="mb-8 flex flex-col items-center justify-center gap-4 border-b pb-8 text-center"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <div
              className="group relative cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <div
                className="h-28 w-28 overflow-hidden rounded-full p-1 transition-transform duration-300 group-hover:scale-105"
                style={{
                  background:
                    "linear-gradient(135deg, #FFF2B8 0%, #E8C36A 50%, #B58225 100%)",
                  boxShadow: "0 0 28px rgba(232, 195, 106, 0.3)",
                }}
              >
                <div
                  className="flex h-full w-full items-center justify-center overflow-hidden rounded-full"
                  style={{ background: "var(--bg-base)" }}
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      className="h-full w-full object-cover"
                      alt="Ảnh đại diện"
                    />
                  ) : (
                    <svg
                      className="h-12 w-12"
                      style={{ color: "var(--accent-ink)" }}
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  )}
                </div>
              </div>

              <div className="absolute inset-1 flex items-center justify-center rounded-full bg-black/55 opacity-0 backdrop-blur-[2px] transition-opacity group-hover:opacity-100">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#FDF0C4]">
                  {isUploading ? "Đang tải..." : "Đổi ảnh"}
                </span>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarChange}
                accept="image/*"
                className="hidden"
              />
            </div>

            <div>
              <h2
                className="font-serif text-2xl font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                {currentShownName}
              </h2>
              <span
                className="mt-1.5 inline-block rounded-full px-3.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.22em]"
                style={{
                  background: "var(--accent-soft)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--accent-ink)",
                }}
              >
                ✦ {user?.role}
              </span>
            </div>
          </div>

          {/* Form đổi Tên hiển thị (giới hạn 30 ngày / 1 lần) */}
          <form
            onSubmit={handleSaveDisplayName}
            className="mb-8 space-y-3 border-b pb-8"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="displayName"
                className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--accent-ink)" }}
              >
                Tên hiển thị trên web
              </label>
              <span
                className="font-sans text-[11px]"
                style={{ color: "var(--text-muted)" }}
              >
                {cooldown.isLocked
                  ? `Mở khóa lại vào ${cooldown.nextDateStr}`
                  : "Giới hạn đổi 1 lần / 30 ngày"}
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="displayName"
                type="text"
                minLength={2}
                maxLength={40}
                required
                disabled={cooldown.isLocked || isSavingName}
                value={displayNameInput}
                onChange={(e) => setDisplayNameInput(e.target.value)}
                placeholder="Nhập bút danh hoặc tên hiển thị..."
                className="flex-1 rounded-2xl px-4 py-3 font-sans text-sm outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--gold-primary)] disabled:cursor-not-allowed disabled:opacity-55"
                style={{
                  background: "var(--surface-input)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--text-primary)",
                }}
              />

              <button
                type="submit"
                disabled={
                  cooldown.isLocked ||
                  isSavingName ||
                  displayNameInput.trim() === (user?.displayName || "").trim()
                }
                className="btn-gold h-11 shrink-0 cursor-pointer rounded-2xl px-6 font-sans text-xs font-semibold uppercase tracking-[0.16em] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {isSavingName ? "Đang lưu..." : "Lưu tên mới"}
              </button>
            </div>

            {cooldown.isLocked ? (
              <p className="font-sans text-xs text-amber-400">
                ✦ Bạn đã đổi tên hiển thị gần đây. Có thể thay đổi lại sau{" "}
                <strong>{cooldown.remainingDays} ngày</strong> nữa (ngày{" "}
                {cooldown.nextDateStr}).
              </p>
            ) : (
              <p
                className="font-sans text-xs font-light"
                style={{ color: "var(--text-muted)" }}
              >
                Tên này sẽ hiển thị thay cho họ tên gốc trên trang cá nhân, bình luận hoặc bài viết của bạn.
              </p>
            )}
          </form>

          {/* Thông tin cố định */}
          <div className="space-y-5">
            <div>
              <label
                className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--text-muted)" }}
              >
                Họ và tên đăng ký
              </label>
              <input
                type="text"
                value={user?.name || ""}
                readOnly
                className="w-full cursor-not-allowed rounded-2xl px-4 py-3 font-sans text-sm opacity-75 outline-none"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--text-secondary)",
                }}
              />
            </div>

            <div>
              <label
                className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--text-muted)" }}
              >
                Email
              </label>
              <input
                type="text"
                value={user?.email || ""}
                readOnly
                className="w-full cursor-not-allowed rounded-2xl px-4 py-3 font-sans text-sm opacity-75 outline-none"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--text-secondary)",
                }}
              />
            </div>

            <div
              className="rounded-2xl p-4 font-sans text-xs font-light leading-relaxed"
              style={{
                background: "var(--accent-soft)",
                border: "1px solid var(--border-hairline)",
                color: "var(--text-secondary)",
              }}
            >
              ✦ Họ tên đăng ký và Email được giữ cố định để đảm bảo minh bạch cho lịch sử đơn hàng. Bạn có thể tùy chỉnh{" "}
              <strong style={{ color: "var(--accent-ink)" }}>Tên hiển thị</strong> ở phía trên.
            </div>
          </div>

          {/* Lối tắt nhanh */}
          <div
            className="mt-8 flex flex-wrap justify-center gap-3 border-t pt-6"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <Link
              href="/orders"
              className="celestial-card rounded-full px-5 py-2 text-xs font-medium uppercase tracking-wider"
              style={{ color: "var(--text-primary)" }}
            >
              Lịch sử đơn hàng
            </Link>
            <Link
              href="/saved-posts"
              className="celestial-card rounded-full px-5 py-2 text-xs font-medium uppercase tracking-wider"
              style={{ color: "var(--text-primary)" }}
            >
              Bài viết đã lưu
            </Link>
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="btn-gold rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider"
              >
                Trang Quản trị →
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}