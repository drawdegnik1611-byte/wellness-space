"use client";
import { AdminOnly } from "@/components/admin/AdminRoleProvider";
import Link from "next/link";
import { useCelestial } from "@/components/providers/CelestialProvider";

type ChartDataItem = {
  label: string;
  date?: string;
  value: number;
};

type AdminDashboardUIProps = {
  totalPosts: number;
  totalProducts: number;
  totalOrders: number;
  chartData: ChartDataItem[];
  maxChartValue: number;
};

export default function AdminDashboardUI({
  totalPosts,
  totalProducts,
  totalOrders,
  chartData,
  maxChartValue,
}: AdminDashboardUIProps) {
  const { playChime } = useCelestial();

  const stats = [
    {
      label: "Tổng bài viết",
      value: totalPosts,
      href: "/admin/posts",
      icon: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z",
    },
    {
      label: "Sách trong tủ",
      value: totalProducts,
      href: "/admin/products",
      icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
    },
    {
      label: "Đơn đặt hàng",
      value: totalOrders,
      href: "/admin/orders",
      icon: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z",
    },
  ];

  const weeklyTotal = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="space-y-8">
      {/* Tiêu đề trang */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span
            className="mb-1.5 block font-sans text-[11px] font-medium uppercase tracking-[0.24em]"
            style={{ color: "var(--accent-ink)" }}
          >
            ✦ Tổng quan hệ thống
          </span>
          <h1
            className="font-serif text-3xl font-semibold sm:text-4xl"
            style={{ color: "var(--text-primary)" }}
          >
            Bảng <span className="gold-shimmer-text">Điều Khiển</span>
          </h1>
        </div>

        <Link
          href="/admin/posts/new"
          onClick={() => playChime(2)}
          className="btn-gold inline-flex w-fit items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
        >
          <span>+ Viết bài mới</span>
        </Link>
      </header>

      {/* HÀNG 1: 3 THẺ THỐNG KÊ */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="celestial-card group relative flex items-center justify-between overflow-hidden rounded-3xl p-6"
          >
            <div
              className="pointer-events-none absolute left-[18%] right-[18%] top-0 h-px opacity-60"
              style={{
                background:
                  "linear-gradient(90deg, transparent, var(--gold-primary), transparent)",
              }}
            />

            <div>
              <p
                className="font-sans text-[11px] font-medium uppercase tracking-[0.2em]"
                style={{ color: "var(--text-muted)" }}
              >
                {stat.label}
              </p>
              <h3 className="mt-2 font-serif text-4xl font-bold gold-shimmer-text">
                {stat.value}
              </h3>
            </div>

            <div
              className="flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110"
              style={{
                background: "var(--accent-soft)",
                border: "1px solid var(--border-hairline)",
                color: "var(--accent-ink)",
              }}
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" d={stat.icon} />
              </svg>
            </div>
          </Link>
        ))}
      </div>

      {/* HÀNG 2: BIỂU ĐỒ & THAO TÁC NHANH */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Biểu đồ 7 ngày qua */}
        <div
          className="rounded-[2rem] p-6 sm:p-8 lg:col-span-2"
          style={{
            background: "var(--surface-card)",
            border: "1px solid var(--border-hairline)",
          }}
        >
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2
                className="font-serif text-2xl font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                Bài viết mới 7 ngày qua
              </h2>
              <p
                className="mt-1 font-sans text-xs font-light"
                style={{ color: "var(--text-muted)" }}
              >
                Tổng cộng {weeklyTotal} bài viết được xuất bản trong tuần
              </p>
            </div>
            <span
              className="rounded-full px-3 py-1 font-sans text-[11px] font-medium"
              style={{
                background: "var(--accent-soft)",
                border: "1px solid var(--border-hairline)",
                color: "var(--accent-ink)",
              }}
            >
              ✦ Thời gian thực
            </span>
          </div>

          <div
            className="relative flex h-56 items-end justify-between gap-2 border-b pb-3 pt-8 sm:gap-5"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            {/* Lưới ngang nét đứt */}
            <div className="pointer-events-none absolute inset-x-0 bottom-10 top-8 flex flex-col justify-between">
              <div className="w-full border-t border-dashed" style={{ borderColor: "var(--border-hairline)" }} />
              <div className="w-full border-t border-dashed" style={{ borderColor: "var(--border-hairline)" }} />
              <div className="w-full border-t border-dashed" style={{ borderColor: "var(--border-hairline)" }} />
            </div>

            {chartData.map((data, i) => {
              const heightPercent =
                maxChartValue > 0 ? (data.value / maxChartValue) * 100 : 0;

              return (
                <div
                  key={i}
                  className="group z-10 flex h-full w-full flex-col items-center gap-2.5"
                >
                  {/* Vùng cột có h-full để tính đúng % chiều cao */}
                  <div className="flex h-full w-full items-end justify-center">
                    <div
                      className="relative w-full max-w-[44px] rounded-t-xl transition-all duration-500 group-hover:brightness-115"
                      style={{
                        height: data.value > 0 ? `${Math.max(heightPercent, 8)}%` : "4px",
                        background:
                          data.value > 0
                            ? "linear-gradient(to top, rgba(181, 130, 37, 0.45), rgba(232, 195, 106, 0.92))"
                            : "var(--border-hairline)",
                        boxShadow:
                          data.value > 0
                            ? "0 0 18px rgba(232, 195, 106, 0.25)"
                            : "none",
                      }}
                    >
                      <span
                        className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg px-2.5 py-1 font-sans text-[11px] font-semibold opacity-0 shadow-md transition-opacity group-hover:opacity-100"
                        style={{
                          background: "var(--surface-glass-strong)",
                          border: "1px solid var(--border-strong)",
                          color: "var(--accent-ink)",
                        }}
                      >
                        {data.value} bài
                      </span>
                    </div>
                  </div>

                  <div className="text-center leading-tight">
                    <span
                      className="block font-sans text-xs font-medium"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {data.label}
                    </span>
                    {data.date && (
                      <span
                        className="block font-sans text-[10px]"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {data.date}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lối tắt thao tác nhanh */}
        <div
          className="flex flex-col rounded-[2rem] p-6 sm:p-8"
          style={{
            background: "var(--surface-card)",
            border: "1px solid var(--border-hairline)",
          }}
        >
          <h2
            className="mb-6 font-serif text-2xl font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Thao tác nhanh
          </h2>

          <div className="flex flex-grow flex-col gap-3.5">
            <Link
              href="/admin/posts/new"
              onClick={() => playChime(2)}
              className="btn-gold flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 font-sans text-xs font-semibold uppercase tracking-[0.18em]"
            >
              + Viết bài tản văn
            </Link>

            <Link
              href="/admin/products/new"
              onClick={() => playChime(3)}
              className="celestial-card flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 font-sans text-xs font-semibold uppercase tracking-[0.18em]"
              style={{
                color: "var(--accent-ink)",
                borderColor: "var(--border-strong)",
              }}
            >
              + Thêm sách mới
            </Link>

            <Link
              href="/admin/orders"
              onClick={() => playChime(4)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 font-sans text-xs font-medium uppercase tracking-[0.16em] transition-colors hover:bg-amber-400/10"
              style={{
                background: "var(--accent-soft)",
                border: "1px solid var(--border-hairline)",
                color: "var(--text-secondary)",
              }}
            >
              Kiểm tra đơn hàng →
            </Link>
            {/* Đặt ngay sau Link href="/admin/orders" */}
            <AdminOnly>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <Link
                  href="/admin/vouchers"
                  onClick={() => playChime(3)}
                  className="flex items-center justify-center rounded-2xl py-3 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-amber-400/15"
                  style={{
                    background: "var(--accent-soft)",
                    border: "1px solid var(--border-hairline)",
                    color: "var(--accent-ink)",
                  }}
                >
                  Voucher →
                </Link>
                <Link
                  href="/admin/logs"
                  onClick={() => playChime(3)}
                  className="flex items-center justify-center rounded-2xl py-3 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-amber-400/15"
                  style={{
                    background: "var(--accent-soft)",
                    border: "1px solid var(--border-hairline)",
                    color: "var(--accent-ink)",
                  }}
                >
                  Nhật ký →
                </Link>
              </div>
            </AdminOnly>
          </div>

          <div
            className="mt-8 border-t pt-5 text-center"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <p
              className="font-serif text-sm italic"
              style={{ color: "var(--text-muted)" }}
            >
              “Mỗi bài viết mới là một vì sao nhỏ vừa được thắp sáng.”
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}