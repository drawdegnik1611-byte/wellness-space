import HeroSection from "./HeroSection";
import CosmicScrolljack from "./CosmicScrolljack";
import prisma from "@/lib/prisma";
import Link from "next/link";

const CATEGORIES = [
  {
    title: "Tản văn",
    subtitle: "Những lát cắt dịu dàng",
    desc: "Ghi chép ngắn dài về những khoảnh khắc nhỏ bé đời thường, đọc chậm trước giờ đi ngủ.",
    href: "/tan-van?category=tan-van",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        <path d="M8.5 14.5A3.5 3.5 0 0 0 12 18" opacity="0.6" />
      </svg>
    ),
  },
  {
    title: "Góc suy ngẫm",
    subtitle: "Chiêm nghiệm & đối thoại",
    desc: "Những câu hỏi bỏ ngỏ về hành trình trưởng thành, sự tĩnh lặng và cách lắng nghe chính mình.",
    href: "/tan-van?category=suy-ngam",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="9" strokeDasharray="2 2.5" />
        <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" strokeWidth="1.1" />
      </svg>
    ),
  },
  {
    title: "Chữa lành",
    subtitle: "Vỗ về tâm trí",
    desc: "Những trang viết ấm áp giúp bạn thả lỏng vai, hít thở sâu và tìm lại nhịp cân bằng.",
    href: "/tan-van?category=chua-lanh",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" />
      </svg>
    ),
  },
];

export default async function HomePage() {
  let recentPosts: any[] = [];
  try {
    recentPosts = await prisma.post.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Lỗi kết nối TiDB:", error);
  }

  return (
    <div className="flex w-full flex-col">
      {/* 1. Hero Banner với Mèo Thiên Thể màu nước & Astrolabe */}
      <HeroSection />

      {/* 2. Phân đoạn kể chuyện cuộn dính (Sticky Scroll) */}
      <CosmicScrolljack />

      {/* 3. Ba chuyên mục chính (Phong cách 3 trụ cột nét mảnh ánh kim) */}
      <section className="relative z-10 mx-auto w-full max-w-6xl px-6 py-24">
        <div className="mb-14 text-center">
          <div
            className="mb-3 text-xs font-medium uppercase tracking-[0.24em]"
            style={{ color: "var(--accent-ink)" }}
          >
            ✦ Không Gian Đọc ✦
          </div>
          <h2 className="font-serif text-4xl md:text-5xl font-semibold">
            Những <span className="gold-shimmer-text">Trạm Dừng Tâm Hồn</span>
          </h2>
          <div className="celestial-divider" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#E8C36A">
              <path d="M12 2L14 9L21 11L14 13L12 20L10 13L3 11L10 9L12 2Z" />
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.title}
              href={cat.href}
              className="celestial-card group relative overflow-hidden rounded-3xl p-8 flex flex-col"
            >
              {/* Viền ánh kim mảnh ở mép trên */}
              <div
                className="pointer-events-none absolute top-0 left-[15%] right-[15%] h-px opacity-70"
                style={{
                  background: "linear-gradient(90deg, transparent, var(--gold-primary), transparent)",
                }}
              />
              <div
                className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{
                  background: "var(--accent-soft)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--accent-ink)",
                }}
              >
                {cat.icon}
              </div>
              <span
                className="text-[11px] uppercase tracking-[0.18em] mb-1"
                style={{ color: "var(--accent-ink)" }}
              >
                {cat.subtitle}
              </span>
              <h3
                className="font-serif text-2xl font-semibold mb-3"
                style={{ color: "var(--text-primary)" }}
              >
                {cat.title}
              </h3>
              <p
                className="text-sm font-light leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {cat.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Danh sách Tản văn mới nhất (Dữ liệu thật từ TiDB) */}
      <section className="relative z-10 mx-auto w-full max-w-6xl px-6 py-20">
        <div className="mb-14 text-center">
          <div
            className="mb-3 text-xs font-medium uppercase tracking-[0.24em]"
            style={{ color: "var(--accent-ink)" }}
          >
            ✦ Tản Văn Mới Nhất ✦
          </div>
          <h2 className="font-serif text-4xl md:text-5xl font-semibold">
            Những Dòng Viết <span className="gold-shimmer-text">Vừa Ghé Qua</span>
          </h2>
          <div className="celestial-divider" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#E8C36A">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </div>
        </div>

        {recentPosts.length > 0 ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {recentPosts.map((post) => (
              <article
                key={post.id}
                className="celestial-card group flex flex-col overflow-hidden rounded-3xl"
              >
                {post.coverImage && (
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(10, 16, 34, 0.45), transparent 55%)",
                      }}
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-6">
                  <span
                    className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.2em]"
                    style={{ color: "var(--accent-ink)" }}
                  >
                    ✦ {post.category || "Tản văn"}
                  </span>

                  <h3
                    className="mb-3 font-serif text-2xl font-semibold leading-snug"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <Link
                      href={`/post/${post.slug}`}
                      className="transition-colors hover:opacity-80"
                    >
                      {post.title}
                    </Link>
                  </h3>

                  <p
                    className="mb-6 line-clamp-3 text-sm font-light leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {post.excerpt ||
                      "Một chút suy tư được ghi lại giữa những bộn bề cuộc sống..."}
                  </p>

                  <div
                    className="mt-auto flex items-center justify-between border-t pt-4"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {new Date(post.createdAt).toLocaleDateString("vi-VN")}
                    </span>
                    <Link
                      href={`/post/${post.slug}`}
                      className="text-xs font-semibold uppercase tracking-widest transition-opacity hover:opacity-75"
                      style={{ color: "var(--accent-ink)" }}
                    >
                      Đọc tiếp →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div
            className="celestial-card flex flex-col items-center justify-center rounded-3xl py-20 text-center px-6"
          >
            <p className="font-serif text-2xl" style={{ color: "var(--text-primary)" }}>
              Vũ trụ đang gửi những dòng tản văn đầu tiên...
            </p>
            <p className="mt-2 text-sm font-light" style={{ color: "var(--text-muted)" }}>
              Hãy ghé lại sau một chút hoặc thêm bài viết mới trong Trang Quản trị.
            </p>
          </div>
        )}

        <div className="mt-14 text-center">
          <Link
            href="/tan-van"
            className="celestial-card inline-flex items-center gap-2 rounded-full px-9 py-3.5 text-xs font-semibold uppercase tracking-widest"
            style={{ color: "var(--accent-ink)", borderColor: "var(--border-strong)" }}
          >
            Xem tất cả tản văn ✦
          </Link>
        </div>
      </section>

      {/* 5. Góc nhỏ giới thiệu 2 cây bút (Theo Brief) */}
      <section className="relative z-10 mx-auto w-full max-w-5xl px-6 py-20">
        <div className="celestial-card relative overflow-hidden rounded-[2rem] p-8 sm:p-12 text-center">
          <div
            className="pointer-events-none absolute top-0 left-[20%] right-[20%] h-px"
            style={{
              background: "linear-gradient(90deg, transparent, var(--gold-primary), transparent)",
            }}
          />
          <span
            className="text-xs uppercase tracking-[0.24em]"
            style={{ color: "var(--accent-ink)" }}
          >
            ✦ Hai Người Gác Sao ✦
          </span>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold">
            <span className="gold-shimmer-text">The Mysterious Cat</span> &amp;{" "}
            <span className="gold-shimmer-text">Puss in Boots</span>
          </h2>
          <p
            className="mx-auto mt-5 max-w-2xl text-sm sm:text-base font-light leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Hai giọng viết khác nhau nhưng chung một khu vườn tĩnh lặng — nơi mỗi bài
            tản văn và mỗi cuốn sách trên kệ đều mang theo mong muốn giữ lại một chút
            dịu dàng cho người ghé thăm.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/tu-sach"
              className="btn-gold rounded-full px-8 py-3 text-xs font-semibold uppercase tracking-widest"
            >
              ✦ Khám phá Tủ Sách
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}