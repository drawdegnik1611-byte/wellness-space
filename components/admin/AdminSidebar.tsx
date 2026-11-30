"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCelestial } from "@/components/providers/CelestialProvider";
import { useAdminRole } from "@/components/admin/AdminRoleProvider";

interface NavItem {
  name: string;
  href: string;
  icon: string;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    name: "Tổng quan",
    href: "/admin",
    icon: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
  },
  {
    name: "Quản lý Bài viết",
    href: "/admin/posts",
    icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
  },
  {
    name: "Quản lý Tủ sách",
    href: "/admin/products",
    icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
  },
  {
    name: "Đơn đặt hàng",
    href: "/admin/orders",
    icon: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z",
  },
  {
    name: "Quản lý Thành viên",
    href: "/admin/users",
    icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
    adminOnly: true,
  },
  {
    name: "Mã giảm giá",
    href: "/admin/vouchers",
    icon: "M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z",
    adminOnly: true,
  },
  {
    name: "Nhật ký hoạt động",
    href: "/admin/logs",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01",
    adminOnly: true,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { theme, toggleTheme, playChime } = useCelestial();
  const { isAdmin } = useAdminRole();
  const isParchment = theme === "parchment";

  // Chỉ giữ lại các mục mà vai trò hiện tại được phép thấy
  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || isAdmin
  );

  const activeIndex = visibleNavItems.findIndex((item) =>
    item.href === "/admin"
      ? pathname === "/admin"
      : pathname?.startsWith(item.href)
  );

  // Tự đóng Drawer khi chuyển trang
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Khóa cuộn trang & đóng bằng Escape khi mở Drawer trên điện thoại
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  };

  return (
    <>
      {/* THANH HEADER CỐ ĐỊNH TRÊN ĐIỆN THOẠI (không che mất nút phía dưới màn hình) */}
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-4 sm:pt-4 md:hidden">
        <div
          className="flex items-center justify-between rounded-2xl px-3.5 py-2.5 backdrop-blur-xl"
          style={{
            background: "var(--surface-glass-strong)",
            border: "1px solid var(--border-hairline)",
            boxShadow: "var(--shadow-elevated)",
          }}
        >
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Mở menu quản trị"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl active:scale-95"
            style={{
              background: "var(--accent-soft)",
              border: "1px solid var(--border-strong)",
              color: "var(--accent-ink)",
            }}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          <Link href="/admin" className="min-w-0 text-center">
            <span
              className="block truncate font-serif text-base font-bold tracking-[0.12em] leading-none"
              style={{ color: "var(--text-primary)" }}
            >
              COSMIC CAT
            </span>
            <span
              className="mt-1 block font-sans text-[10px] font-medium uppercase tracking-[0.2em]"
              style={{ color: "var(--accent-ink)" }}
            >
              {isAdmin ? "✦ Quản trị viên" : "✦ Biên tập viên"}
            </span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Đổi chế độ màu"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl active:scale-95"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border-hairline)",
              color: "var(--accent-ink)",
            }}
          >
            {isParchment ? (
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Nền mờ đóng Drawer trên điện thoại */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs md:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR / DRAWER */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-[calc(100dvh-1.5rem)] w-72 max-w-[calc(100vw-1.5rem)] flex-col rounded-[2rem] p-5 backdrop-blur-xl transition-transform duration-300 ease-in-out md:sticky md:top-6 md:z-10 md:m-6 md:h-[calc(100dvh-3rem)] md:shrink-0 md:p-6 ${
          isOpen ? "m-3 translate-x-0" : "-translate-x-[120%] md:translate-x-0"
        }`}
        style={{
          background: "var(--surface-glass-strong)",
          border: "1px solid var(--border-hairline)",
          boxShadow: "var(--shadow-elevated)",
        }}
      >
        {/* Header Sidebar */}
        <div className="mb-6 mt-1 flex shrink-0 items-center justify-between px-1 md:mb-8">
          <Link href="/admin" className="flex items-center gap-3">
            <svg className="h-8 w-8 shrink-0" viewBox="0 0 64 64" fill="none">
              <defs>
                <linearGradient
                  id="sbCatGold"
                  x1="12"
                  y1="8"
                  x2="52"
                  y2="56"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#FFF2B8" />
                  <stop offset="50%" stopColor="#E8C36A" />
                  <stop offset="100%" stopColor="#C28A26" />
                </linearGradient>
              </defs>
              <rect
                width="64"
                height="64"
                rx="16"
                fill="#0D1530"
                stroke="#E8C36A"
                strokeOpacity="0.45"
                strokeWidth="2"
              />
              <path
                d="M12 10L25 21Q32 18 39 21L52 10L53 34C54 47 45 55 32 55C19 55 10 47 11 34Z"
                fill="url(#sbCatGold)"
              />
              <path
                d="M40 26.5A12 12 0 1 0 40 47.5A11 11 0 0 1 40 26.5Z"
                fill="#0D1530"
              />
            </svg>
            <div>
              <h1
                className="font-serif text-lg font-bold tracking-[0.12em] leading-none"
                style={{ color: "var(--text-primary)" }}
              >
                COSMIC CAT
              </h1>
              <span
                className="mt-1 block font-sans text-[10px] font-medium uppercase tracking-[0.22em]"
                style={{ color: "var(--accent-ink)" }}
              >
                {isAdmin ? "✦ Quản trị viên" : "✦ Biên tập viên"}
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Đóng menu"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl md:hidden"
            style={{
              background: "var(--accent-soft)",
              color: "var(--text-secondary)",
            }}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Navigation có cuộn dọc riêng cho màn hình thấp */}
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <nav className="relative flex flex-col gap-2">
            {activeIndex !== -1 && (
              <div
                className="pointer-events-none absolute left-0 h-[48px] w-full rounded-2xl transition-transform duration-500 ease-out"
                style={{
                  transform: `translateY(${activeIndex * 56}px)`,
                  background: "var(--accent-soft)",
                  border: "1px solid var(--border-strong)",
                }}
              />
            )}

            {visibleNavItems.map((item, index) => {
              const isActive = index === activeIndex;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => {
                    playChime(1);
                    setIsOpen(false);
                  }}
                  className={`relative z-10 flex h-[48px] shrink-0 items-center gap-3 rounded-2xl px-4 text-sm transition-colors duration-300 ${
                    isActive
                      ? "font-semibold"
                      : "font-normal opacity-85 hover:opacity-100"
                  }`}
                  style={{
                    color: isActive
                      ? "var(--accent-ink)"
                      : "var(--text-secondary)",
                  }}
                >
                  <svg
                    className="h-5 w-5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={isActive ? "2.1" : "1.7"}
                      d={item.icon}
                    />
                  </svg>
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Tiện ích chân Sidebar */}
        <div
          className="mt-4 flex shrink-0 flex-col gap-1 border-t pt-4"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-[44px] w-full cursor-pointer items-center gap-3 rounded-2xl px-4 text-sm font-medium transition-colors hover:bg-amber-400/10"
            style={{ color: "var(--text-primary)" }}
          >
            {isParchment ? (
              <svg
                className="h-4 w-4 shrink-0"
                style={{ color: "var(--accent-ink)" }}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg
                className="h-4 w-4 shrink-0"
                style={{ color: "var(--accent-ink)" }}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            )}
            <span>{isParchment ? "Đêm Thiên Thể" : "Giấy Màu Nước"}</span>
          </button>

          <Link
            href="/"
            className="flex h-[44px] w-full items-center gap-3 rounded-2xl px-4 text-sm font-medium transition-colors hover:bg-amber-400/10"
            style={{ color: "var(--text-secondary)" }}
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
                strokeWidth="1.8"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Xem trang chủ
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex h-[44px] w-full cursor-pointer items-center gap-3 rounded-2xl px-4 text-sm font-medium text-rose-400 transition-colors hover:bg-rose-500/10"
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
                strokeWidth="1.8"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            Đăng xuất
          </button>
        </div>
      </aside>
    </>
  );
}