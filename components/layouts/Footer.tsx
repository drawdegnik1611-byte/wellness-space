"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCelestial } from "@/components/providers/CelestialProvider";

export default function Footer() {
  const pathname = usePathname();
  const { playChime } = useCelestial();

  if (pathname?.startsWith("/admin")) return null;

  const scrollToTop = () => {
    playChime(5);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative z-10 py-14 text-center px-6">
      <div className="mx-auto max-w-4xl">
        {/* Đường kẻ trăng khuyết ánh kim */}
        <div className="mb-8 flex items-center justify-center gap-5" aria-hidden="true">
          <span
            className="h-px flex-1 max-w-[220px]"
            style={{
              background: "linear-gradient(90deg, transparent, var(--border-strong), transparent)",
            }}
          />
          <svg width="56" height="22" viewBox="0 0 56 22" fill="none">
            <path d="M10 11L12 14L15 15L12 16L10 19L8 16L5 15L8 14L10 11Z" fill="#E8C36A" opacity="0.7" />
            <path
              d="M31 3C26.5 3.6 23.4 7.8 24 12.3C24.5 16.3 28 19.3 32 19.3C33.1 19.3 34.2 19 35.1 18.5C33.2 20.8 30.3 22 27.1 21.8C21.6 21.4 17.3 16.7 17.6 11.2C18 5.8 22.5 1.6 27.9 1.7C29 1.7 30 1.9 31 2.3V3Z"
              fill="#E8C36A"
            />
            <path d="M46 11L48 14L51 15L48 16L46 19L44 16L41 15L44 14L46 11Z" fill="#E8C36A" opacity="0.7" />
          </svg>
          <span
            className="h-px flex-1 max-w-[220px]"
            style={{
              background: "linear-gradient(90deg, transparent, var(--border-strong), transparent)",
            }}
          />
        </div>

        <p
          className="font-serif italic text-xl sm:text-2xl max-w-xl mx-auto mb-5"
          style={{ color: "var(--text-primary)" }}
        >
          “Giữa nền trời loang màu đêm và ánh nhũ vàng mong manh, mỗi trang viết đều giữ cho riêng mình một khoảng lặng dịu dàng.”
        </p>

        <div
          className="mb-6 flex flex-wrap justify-center gap-6 text-xs uppercase tracking-widest"
          style={{ color: "var(--text-secondary)" }}
        >
          <Link href="/" className="hover:opacity-75 transition-opacity">Trang chủ</Link>
          <Link href="/tan-van" className="hover:opacity-75 transition-opacity">Tản văn</Link>
          <Link href="/tu-sach" className="hover:opacity-75 transition-opacity">Tủ sách</Link>
          <Link href="/gio-hang" className="hover:opacity-75 transition-opacity">Giỏ hàng</Link>
        </div>

        <p className="text-xs mb-7" style={{ color: "var(--text-muted)" }}>
          © {new Date().getFullYear()} COSMIC CAT • The Mysterious Cat &amp; Puss in Boots
        </p>

        <button
          type="button"
          onClick={scrollToTop}
          className="celestial-card inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs tracking-wider cursor-pointer"
          style={{ color: "var(--accent-ink)", borderColor: "var(--border-strong)" }}
        >
          <span>✦ Trở Về Bầu Trời Sao ↑</span>
        </button>
      </div>
    </footer>
  );
}