"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useCartStore } from "@/store/useCartStore";
import { useCelestial } from "@/components/providers/CelestialProvider";

export default function Navbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // 1. STATE THEME & ÂM THANH THIÊN THỂ
  const { theme, toggleTheme, soundEnabled, toggleSound, playChime } =
    useCelestial();
  const isParchment = theme === "parchment";

  // 2. STATE GIỎ HÀNG
  const [isMounted, setIsMounted] = useState(false);
  const totalItems = useCartStore((state) => state.getTotalItems());

  // 3. STATE AUTH, TÊN HIỂN THỊ & AVATAR
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [userAvatar, setUserAvatar] = useState<string | null>(null);

  useEffect(() => {
    setIsMounted(true);

    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/check");
        const data = await res.json();
        if (data.success && data.user) {
          setUserRole(String(data.user.role || "").toUpperCase());
          setUserName(data.user.displayName || data.user.name || null);
          setUserAvatar(data.user.avatar || null);
        } else {
          setUserRole(null);
          setUserName(null);
          setUserAvatar(null);
        }
      } catch {
        // Bỏ qua lỗi mạng khi kiểm tra đăng nhập
      }
    };

    checkAuth();
  }, [pathname]);

  // Tự đóng các menu khi chuyển trang
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [pathname]);

  // Đóng dropdown tài khoản khi bấm ra ngoài hoặc nhấn Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Khóa cuộn nền khi mở menu trên điện thoại
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileMenuOpen]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  };

  // Ẩn Navbar ở trang Admin
  if (pathname?.startsWith("/admin")) return null;

  const canAccessAdmin = userRole === "ADMIN" || userRole === "EDITOR";

  const navLinks = [
    { href: "/", label: "Trang chủ" },
    { href: "/tan-van", label: "Tản văn" },
    { href: "/tu-sach", label: "Tủ sách" },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <>
      {/* Nền mờ đóng menu khi chạm ra ngoài trên điện thoại */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-xs md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <header className="fixed left-1/2 top-3 z-50 w-[94%] max-w-6xl -translate-x-1/2 transition-all duration-300 md:top-5">
        <div
          className="flex items-center justify-between rounded-full px-4 py-2.5 backdrop-blur-xl transition-colors duration-500 sm:px-5 md:px-6 md:py-3"
          style={{
            background: "var(--nav-bg)",
            border: "1px solid var(--border-hairline)",
            boxShadow: "0 10px 32px rgba(5, 10, 24, 0.22)",
          }}
        >
          {/* LOGO TRĂNG KHUYẾT ÁNH KIM */}
          <Link
            href="/"
            onClick={() => playChime(0)}
            className="group flex min-w-0 items-center gap-2 whitespace-nowrap sm:gap-2.5"
          >
            <svg
              className="h-6 w-6 shrink-0 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110 sm:h-7 sm:w-7"
              style={{
                filter: "drop-shadow(0 0 8px rgba(232, 195, 106, 0.45))",
              }}
              viewBox="0 0 36 36"
              fill="none"
            >
              <defs>
                <linearGradient
                  id="navBrandGold"
                  x1="4"
                  y1="4"
                  x2="32"
                  y2="32"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#FDF0C4" />
                  <stop offset="50%" stopColor="#E8C36A" />
                  <stop offset="100%" stopColor="#B58225" />
                </linearGradient>
              </defs>
              <path
                d="M23.5 6.5C17.2 7.4 13 13 13.8 19.3C14.5 24.8 19.3 29 24.9 29C26.5 29 28 28.6 29.3 27.9C26.7 31 22.7 32.8 18.2 32.5C10.5 32 4.5 25.4 5 17.7C5.5 10.2 11.8 4.4 19.3 4.5C20.8 4.5 22.2 4.8 23.5 5.4V6.5Z"
                fill="url(#navBrandGold)"
              />
              <path
                d="M26 10L27 13L30 14L27 15L26 18L25 15L22 14L25 13L26 10Z"
                fill="#FDF0C4"
              />
              <circle cx="29.5" cy="20.5" r="1.2" fill="#E8C36A" />
            </svg>
            <span
              className="truncate font-serif text-base font-bold tracking-[0.1em] sm:text-xl sm:tracking-[0.14em]"
              style={{ color: "var(--text-primary)" }}
            >
              COSMIC CAT
            </span>
          </Link>

          {/* MAIN MENU (Desktop) */}
          <nav className="hidden items-center gap-8 md:flex">
            {navLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => playChime(1)}
                  className="relative py-1 font-sans text-sm font-medium tracking-wide transition-colors hover:opacity-100"
                  style={{
                    color: active
                      ? "var(--accent-ink)"
                      : "var(--text-secondary)",
                  }}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute bottom-0 left-0 h-px w-full"
                      style={{
                        background:
                          "linear-gradient(90deg, transparent, var(--gold-primary), transparent)",
                      }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* RIGHT ACTIONS (Desktop): SOUND, THEME, CART, USER */}
          <div className="hidden items-center gap-2.5 md:flex">
            {/* Nút Chuông gió */}
            <button
              type="button"
              onClick={toggleSound}
              title={
                soundEnabled
                  ? "Tắt chuông gió thiên thể"
                  : "Bật chuông gió thiên thể"
              }
              aria-label="Bật hoặc tắt chuông gió thiên thể"
              aria-pressed={soundEnabled}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-all hover:scale-105"
              style={{
                background: soundEnabled
                  ? "var(--accent-soft)"
                  : "var(--surface-card)",
                border: `1px solid ${
                  soundEnabled ? "var(--gold-primary)" : "var(--border-hairline)"
                }`,
                color: soundEnabled
                  ? "var(--accent-ink)"
                  : "var(--text-secondary)",
              }}
            >
              {soundEnabled ? (
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              ) : (
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              )}
            </button>

            {/* Nút Đổi Theme */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-all hover:scale-[1.02]"
              style={{
                background: "var(--surface-card)",
                border: "1px solid var(--border-hairline)",
                color: "var(--text-primary)",
              }}
            >
              {isParchment ? (
                <svg
                  className="h-3.5 w-3.5"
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
                  className="h-3.5 w-3.5"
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
              <span className="hidden lg:inline">
                {isParchment ? "Đêm Thiên Thể" : "Giấy Màu Nước"}
              </span>
            </button>

            {/* GIỎ HÀNG */}
            <Link
              href="/gio-hang"
              onClick={() => playChime(2)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full transition-colors"
              style={{ color: "var(--text-primary)" }}
              aria-label="Giỏ hàng"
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
                  strokeWidth="1.8"
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
              {isMounted && totalItems > 0 && (
                <span
                  className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full font-sans text-[9px] font-bold shadow-sm"
                  style={{ background: "var(--gold-primary)", color: "#131F3A" }}
                >
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </Link>

            <div
              className="mx-1 h-5 w-px"
              style={{ background: "var(--border-hairline)" }}
            />

            {/* USER MENU (Hỗ trợ cả bấm trên tablet lẫn hover trên desktop) */}
            {userRole ? (
              <div
                ref={userMenuRef}
                className="relative"
                onMouseEnter={() => setIsUserMenuOpen(true)}
                onMouseLeave={() => setIsUserMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen((prev) => !prev)}
                  aria-expanded={isUserMenuOpen}
                  aria-label="Menu tài khoản"
                  className="flex cursor-pointer items-center gap-2 rounded-full p-1 transition-opacity hover:opacity-90"
                >
                  <div
                    className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full text-xs font-bold"
                    style={{
                      background: "var(--accent-soft)",
                      border: "1px solid var(--border-strong)",
                      color: "var(--accent-ink)",
                    }}
                  >
                    {userAvatar ? (
                      <img
                        src={userAvatar}
                        alt={userName || "Avatar"}
                        className="h-full w-full object-cover"
                      />
                    ) : userName ? (
                      userName.charAt(0).toUpperCase()
                    ) : (
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.2"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                    )}
                  </div>
                </button>

                {/* Dropdown với cầu tàng hình pt-3 */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 top-full pt-3">
                    <div
                      className="flex w-56 flex-col overflow-hidden rounded-2xl backdrop-blur-xl"
                      style={{
                        background: "var(--surface-glass-strong)",
                        border: "1px solid var(--border-strong)",
                        boxShadow: "var(--shadow-elevated)",
                      }}
                    >
                      {userName && (
                        <div
                          className="border-b px-4 py-3"
                          style={{ borderColor: "var(--border-hairline)" }}
                        >
                          <p
                            className="truncate text-sm font-semibold"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {userName}
                          </p>
                          <span
                            className="text-[10px] font-semibold uppercase tracking-[0.18em]"
                            style={{ color: "var(--accent-ink)" }}
                          >
                            {userRole === "ADMIN"
                              ? "✦ Quản trị viên"
                              : userRole === "EDITOR"
                                ? "✦ Biên tập viên"
                                : "✦ Thành viên"}
                          </span>
                        </div>
                      )}

                      <Link
                        href="/profile"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors hover:bg-amber-400/10"
                        style={{ color: "var(--text-primary)" }}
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
                            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.8"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                        Hồ sơ của tôi
                      </Link>

                      <Link
                        href="/orders"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors hover:bg-amber-400/10"
                        style={{ color: "var(--text-primary)" }}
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
                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                          />
                        </svg>
                        Lịch sử đơn hàng
                      </Link>

                      <div
                        className="my-1 border-t"
                        style={{ borderColor: "var(--border-hairline)" }}
                      />

                      {canAccessAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 text-sm font-bold transition-colors hover:bg-amber-400/15"
                          style={{ color: "var(--accent-ink)" }}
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
                              d="M13 10V3L4 14h7v7l9-11h-7z"
                            />
                          </svg>
                          Trang Quản trị
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex cursor-pointer items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-rose-400 transition-colors hover:bg-rose-500/10"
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
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => playChime(3)}
                className="btn-gold rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider"
              >
                Đăng nhập
              </Link>
            )}
          </div>

          {/* MOBILE ACTION BUTTONS */}
          <div className="flex shrink-0 items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Đổi chế độ màu"
              className="flex h-10 w-10 items-center justify-center rounded-full active:scale-95"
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

            <Link
              href="/gio-hang"
              aria-label="Giỏ hàng"
              onClick={() => playChime(2)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full active:scale-95"
              style={{ color: "var(--text-primary)" }}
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
                  strokeWidth="1.8"
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
              {isMounted && totalItems > 0 && (
                <span
                  className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold"
                  style={{ background: "var(--gold-primary)", color: "#131F3A" }}
                >
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </Link>

            <button
              type="button"
              aria-label={isMobileMenuOpen ? "Đóng menu" : "Mở menu"}
              aria-expanded={isMobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full active:scale-95"
              style={{ color: "var(--text-primary)" }}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                    d="M4 6h16M4 12h16m-7 6h7"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* MOBILE MENU DROPDOWN (Có giới hạn chiều cao & vùng chạm chuẩn 44px) */}
        {isMobileMenuOpen && (
          <div
            className="mt-2.5 flex max-h-[calc(100dvh-5.5rem)] flex-col gap-4 overflow-y-auto rounded-3xl p-5 backdrop-blur-xl md:hidden"
            style={{
              background: "var(--surface-glass-strong)",
              border: "1px solid var(--border-strong)",
              boxShadow: "var(--shadow-elevated)",
            }}
          >
            {/* Thông tin người dùng (nếu đã đăng nhập) */}
            {userRole && userName && (
              <div
                className="flex items-center gap-3 rounded-2xl px-3.5 py-3"
                style={{
                  background: "var(--accent-soft)",
                  border: "1px solid var(--border-hairline)",
                }}
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-bold"
                  style={{
                    background: "var(--surface-card)",
                    border: "1px solid var(--border-strong)",
                    color: "var(--accent-ink)",
                  }}
                >
                  {userAvatar ? (
                    <img
                      src={userAvatar}
                      alt={userName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    userName.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-sm font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {userName}
                  </p>
                  <p
                    className="text-[10px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: "var(--accent-ink)" }}
                  >
                    {userRole === "ADMIN"
                      ? "✦ Quản trị viên"
                      : userRole === "EDITOR"
                        ? "✦ Biên tập viên"
                        : "✦ Thành viên"}
                  </p>
                </div>
              </div>
            )}

            {/* Điều hướng chính */}
            <nav
              className="flex flex-col gap-1 border-b pb-4"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              {navLinks.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      playChime(1);
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex min-h-[44px] items-center justify-center rounded-2xl px-4 text-sm font-medium tracking-wide transition-colors"
                    style={{
                      color: active
                        ? "var(--accent-ink)"
                        : "var(--text-primary)",
                      background: active ? "var(--accent-soft)" : "transparent",
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {/* Nút bật/tắt chuông gió */}
              <button
                type="button"
                onClick={toggleSound}
                className="mx-auto mt-2 inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium"
                style={{
                  background: "var(--accent-soft)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--accent-ink)",
                }}
              >
                {soundEnabled
                  ? "♪ Chuông gió: Đang bật"
                  : "✕ Chuông gió: Đang tắt"}
              </button>
            </nav>

            {/* Menu tài khoản */}
            <div className="flex flex-col gap-1">
              {userRole ? (
                <>
                  <Link
                    href="/profile"
                    className="flex min-h-[44px] items-center justify-center rounded-2xl px-4 text-sm font-medium"
                    style={{ color: "var(--text-primary)" }}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Hồ sơ của tôi
                  </Link>
                  <Link
                    href="/orders"
                    className="flex min-h-[44px] items-center justify-center rounded-2xl px-4 text-sm font-medium"
                    style={{ color: "var(--text-primary)" }}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Lịch sử đơn hàng
                  </Link>

                  {canAccessAdmin && (
                    <Link
                      href="/admin"
                      className="mt-1 flex min-h-[44px] items-center justify-center rounded-2xl px-4 text-sm font-bold"
                      style={{
                        background: "var(--accent-soft)",
                        border: "1px solid var(--border-strong)",
                        color: "var(--accent-ink)",
                      }}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      ✦ Trang Quản trị
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="mt-1 flex min-h-[44px] items-center justify-center rounded-2xl px-4 text-sm font-semibold text-rose-400 active:bg-rose-500/10"
                  >
                    Đăng xuất
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="btn-gold flex min-h-[46px] items-center justify-center rounded-full text-sm font-semibold uppercase tracking-wider"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Đăng nhập
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}