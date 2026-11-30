"use client";

import { useState } from "react";
import { useCelestial } from "@/components/providers/CelestialProvider";

type FontSizeKey = "sm" | "md" | "lg";

const FONT_SIZE_MAP: Record<FontSizeKey, string> = {
  sm: "text-[15px] sm:text-base",
  md: "text-base sm:text-[18px]",
  lg: "text-lg sm:text-[20px]",
};

interface ArticleReaderProps {
  htmlContent: string;
}

export default function ArticleReader({ htmlContent }: ArticleReaderProps) {
  const { theme, toggleTheme, playChime } = useCelestial();
  const [fontSize, setFontSize] = useState<FontSizeKey>("md");
  const [copied, setCopied] = useState(false);

  const isParchment = theme === "parchment";

  // Đổi toàn bộ &nbsp; thành dấu cách thường để trình duyệt tự xuống dòng, giữ lại đoạn trống
  const cleanedHtml = (htmlContent || "")
    .replace(/<p[^>]*>(?:&nbsp;|\u00A0|\s)*<\/p>/gi, "<p><br /></p>")
    .replace(/&nbsp;|\u00A0/g, " ");

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      playChime(5);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
  };

  return (
    <div
      className="overflow-hidden rounded-[2rem] px-6 py-8 sm:px-10 sm:py-12 md:px-14 md:py-14 backdrop-blur-xl transition-colors duration-500"
      style={{
        background: "var(--surface-glass-strong)",
        border: "1px solid var(--border-hairline)",
        boxShadow: "var(--shadow-elevated)",
      }}
    >
      {/* Thanh tiện ích đọc gọn gàng ngay đầu bài */}
      <div
        className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b pb-5"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        {/* Nhóm chỉnh cỡ chữ */}
        <div className="flex items-center gap-1.5">
          <span
            className="mr-1.5 text-[11px] uppercase tracking-[0.18em]"
            style={{ color: "var(--text-muted)" }}
          >
            Cỡ chữ
          </span>
          {(
            [
              { key: "sm", label: "A-" },
              { key: "md", label: "A" },
              { key: "lg", label: "A+" },
            ] as const
          ).map((opt) => {
            const active = fontSize === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  setFontSize(opt.key);
                  playChime(1);
                }}
                className="flex h-8 min-w-8 items-center justify-center rounded-full px-2.5 text-xs font-medium transition-all cursor-pointer"
                style={{
                  background: active ? "var(--accent-soft)" : "transparent",
                  border: `1px solid ${
                    active ? "var(--gold-primary)" : "var(--border-hairline)"
                  }`,
                  color: active ? "var(--accent-ink)" : "var(--text-secondary)",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Đổi nền đọc nhanh & Chia sẻ */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition-all hover:opacity-90 cursor-pointer"
            style={{
              background: "var(--accent-soft)",
              border: "1px solid var(--border-hairline)",
              color: "var(--accent-ink)",
            }}
          >
            <span>{isParchment ? "☾ Đọc nền đêm" : "☀ Đọc nền giấy"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition-all hover:opacity-90 cursor-pointer"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border-hairline)",
              color: copied ? "var(--accent-ink)" : "var(--text-secondary)",
            }}
          >
            <span>{copied ? "✦ Đã chép link" : "Chia sẻ"}</span>
          </button>
        </div>
      </div>

      {/* Nội dung chính từ Quill / Word */}
      <div
        className={`celestial-prose w-full min-w-0 break-words font-sans ${FONT_SIZE_MAP[fontSize]}`}
        dangerouslySetInnerHTML={{ __html: cleanedHtml }}
      />

      {/* Dấu kết bài viết */}
      <div
        className="mt-12 border-t pt-8 text-center"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="celestial-divider !mt-0 mb-5" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#E8C36A">
            <path d="M12 2L14 9L21 11L14 13L12 20L10 13L3 11L10 9L12 2Z" />
          </svg>
        </div>
        <p
          className="font-serif italic text-base"
          style={{ color: "var(--text-secondary)" }}
        >
          Cảm ơn bạn đã dừng lại và đọc chậm cùng những con chữ này.
        </p>
        <p className="mt-2 font-script text-3xl gold-shimmer-text leading-normal">
          Cosmic Cat
        </p>
      </div>
    </div>
  );
}