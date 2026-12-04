import prisma from "@/lib/prisma";
import Link from "next/link";
import { formatDate, stripHtmlText } from "@/lib/utils";
import CelestialPageHeader from "@/components/ui/CelestialPageHeader";

export const dynamic = "force-dynamic";

interface PostItem {
  id: string | number;
  slug: string;
  title: string;
  category: string | null;
  coverImage: string | null;
  excerpt: string | null;
  content: string;
  createdAt: Date;
  author: {
    name: string;
    displayName: string | null;
  } | null;
  _count: {
    likes: number;
    comments: number;
  };
}

const CATEGORY_TABS = [
  { slug: "", label: "Tất cả", dbValue: "" },
  { slug: "tan-van", label: "Tản văn", dbValue: "Tản văn" },
  { slug: "suy-ngam", label: "Góc suy ngẫm", dbValue: "Góc suy ngẫm" },
  { slug: "chua-lanh", label: "Chữa lành", dbValue: "Chữa lành" },
];

function estimateReadingMinutes(content: string) {
  const words = stripHtmlText(content).split(" ").filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function buildPlainExcerpt(excerpt: string | null, content: string) {
  const cleanExcerpt = stripHtmlText(excerpt);
  if (cleanExcerpt) return cleanExcerpt;

  const cleanContent = stripHtmlText(content);
  if (cleanContent.length <= 145) return cleanContent;
  return `${cleanContent.slice(0, 145).trimEnd()}...`;
}

export default async function TanVanPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.q?.trim() || "";
  const activeSlug = resolvedParams.category?.trim() || "";

  const matchedTab = CATEGORY_TABS.find(
    (tab) => tab.slug === activeSlug || tab.dbValue === activeSlug
  );
  const categoryFilter = matchedTab?.dbValue || "";

  let posts: PostItem[] = [];
  let dbError = false;

  try {
    posts = await prisma.post.findMany({
      where: {
        ...(categoryFilter
          ? { category: categoryFilter }
          : { NOT: { category: "Y lý" } }),
        ...(searchQuery ? { title: { contains: searchQuery } } : {}),
      },
      include: {
        author: {
          select: { name: true, displayName: true },
        },
        _count: {
          select: { likes: true, comments: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Lỗi truy xuất bài viết TiDB:", error);
    dbError = true;
  }

  return (
    <div className="min-h-screen pb-24 sm:pb-28">
      {/* 1. HEADER THIÊN THỂ DÙNG CHUNG */}
      <CelestialPageHeader
        eyebrow="Khu Vườn Chữ Nghĩa"
        title="Góc"
        highlight="Tản Văn"
        description="Những ghi chép chậm rãi dưới ánh đèn đêm — nơi những chiêm nghiệm nhỏ bé và lời vỗ về dịu dàng được lưu giữ cho những ngày lòng cần nghỉ ngơi."
      />

      {/* 2. THANH LỌC CHUYÊN MỤC & TÌM KIẾM */}
      <section className="relative z-10 mx-auto mb-10 max-w-6xl px-4 sm:mb-12 sm:px-6">
        <div
          className="flex flex-col items-stretch justify-between gap-4 rounded-3xl p-4 backdrop-blur-xl sm:p-5 lg:flex-row lg:items-center"
          style={{
            background: "var(--surface-card)",
            border: "1px solid var(--border-hairline)",
          }}
        >
          {/* Nhóm nút lọc chuyên mục */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORY_TABS.map((tab) => {
              const isActive = (matchedTab?.slug || "") === tab.slug;
              const params = new URLSearchParams();
              if (tab.slug) params.set("category", tab.slug);
              if (searchQuery) params.set("q", searchQuery);
              const href = params.toString()
                ? `/tan-van?${params.toString()}`
                : "/tan-van";

              return (
                <Link
                  key={tab.label}
                  href={href}
                  className={`rounded-full px-3.5 py-2 text-xs font-medium uppercase tracking-wider transition-all sm:px-4 ${
                    isActive ? "btn-gold font-semibold" : "hover:opacity-90"
                  }`}
                  style={
                    isActive
                      ? undefined
                      : {
                          background: "var(--accent-soft)",
                          border: "1px solid var(--border-hairline)",
                          color: "var(--text-secondary)",
                        }
                  }
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>

          {/* Đếm bài + Ô tìm kiếm */}
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <span
              className="text-center text-xs font-medium uppercase tracking-[0.2em] sm:pr-2 sm:text-left"
              style={{ color: "var(--text-muted)" }}
            >
              ✦ {posts.length} bài viết
            </span>

            <form
              method="GET"
              action="/tan-van"
              className="relative w-full sm:w-72"
            >
              {matchedTab?.slug && (
                <input
                  type="hidden"
                  name="category"
                  value={matchedTab.slug}
                />
              )}
              <input
                type="text"
                name="q"
                defaultValue={searchQuery}
                placeholder="Tìm kiếm tản văn..."
                className="w-full rounded-full py-2.5 pl-5 pr-16 font-sans text-sm outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--gold-primary)]"
                style={{
                  background: "var(--surface-glass-strong)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--text-primary)",
                }}
              />
              {searchQuery && (
                <Link
                  href={
                    matchedTab?.slug
                      ? `/tan-van?category=${matchedTab.slug}`
                      : "/tan-van"
                  }
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-10 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-xs opacity-70 transition-opacity hover:opacity-100"
                  style={{ color: "var(--text-muted)" }}
                >
                  ✕
                </Link>
              )}
              <button
                type="submit"
                aria-label="Tìm kiếm"
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center transition-transform hover:scale-110"
                style={{ color: "var(--accent-ink)" }}
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 3. LƯỚI HIỂN THỊ BÀI VIẾT */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {posts.length === 0 ? (
          <div className="celestial-card mx-auto max-w-xl rounded-3xl px-6 py-16 text-center sm:px-8 sm:py-20">
            <svg
              className="mx-auto mb-5 h-12 w-12 opacity-80"
              viewBox="0 0 48 48"
              fill="none"
            >
              <path
                d="M28 10C20 11 14 18 15 26C16 33 22 38 29 38C31 38 33 37.5 34.5 36.7C31.2 40.5 26 42.5 20.5 42C11.2 41.2 4.2 33 5 23.7C5.8 14.5 13.8 7.5 23 8C24.8 8.1 26.5 8.8 28 10Z"
                fill="#E8C36A"
              />
              <path
                d="M34 15L35.5 19.5L40 21L35.5 22.5L34 27L32.5 22.5L28 21L32.5 19.5L34 15Z"
                fill="#FDF0C4"
              />
            </svg>
            <h2
              className="font-serif text-2xl font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              {dbError
                ? "Kết nối ngân hà đang tạm gián đoạn..."
                : "Chưa tìm thấy trang viết phù hợp"}
            </h2>
            <p
              className="mt-2.5 text-sm font-light"
              style={{ color: "var(--text-secondary)" }}
            >
              {dbError
                ? "Cơ sở dữ liệu có thể đang khởi động lại. Bạn hãy thử tải lại trang sau vài giây nhé."
                : searchQuery
                  ? `Không có bài viết nào khớp với từ khóa "${searchQuery}".`
                  : "Chuyên mục này hiện đang chờ những dòng tản văn đầu tiên."}
            </p>
            {(searchQuery || categoryFilter) && (
              <Link
                href="/tan-van"
                className="btn-gold mt-7 inline-block rounded-full px-7 py-2.5 text-xs font-semibold uppercase tracking-widest"
              >
                Xem tất cả tản văn
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => {
              const plainExcerpt = buildPlainExcerpt(
                post.excerpt,
                post.content || ""
              );
              const readMins = estimateReadingMinutes(post.content || "");
              const authorName =
                post.author?.displayName || post.author?.name || "Cosmic Cat";

              return (
                <Link
                  key={post.id}
                  href={`/post/${post.slug}`}
                  className="celestial-card group flex flex-col overflow-hidden rounded-3xl"
                >
                  {/* Ảnh bìa hoặc nền thiên thể mặc định */}
                  <div
                    className="relative aspect-[16/10] w-full overflow-hidden"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 35%, rgba(232,195,106,0.2), rgba(27,46,89,0.55) 70%)",
                    }}
                  >
                    {post.coverImage ? (
                      <>
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(to top, rgba(10, 16, 34, 0.45), transparent 55%)",
                          }}
                        />
                      </>
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 opacity-80">
                        <svg
                          className="h-10 w-10"
                          viewBox="0 0 48 48"
                          fill="none"
                        >
                          <circle
                            cx="24"
                            cy="24"
                            r="18"
                            stroke="#E8C36A"
                            strokeWidth="0.8"
                            strokeDasharray="2 4"
                            opacity="0.7"
                          />
                          <path
                            d="M27 12C21 13 17 18 18 24C19 29 24 33 29 32C26 35 20 35 16 31C11 26 11 18 16 13C19 10 23 10 27 12Z"
                            fill="#E8C36A"
                          />
                          <path
                            d="M31 18L32 21L35 22L32 23L31 26L30 23L27 22L30 21L31 18Z"
                            fill="#FDF0C4"
                          />
                        </svg>
                        <span
                          className="font-script text-2xl"
                          style={{ color: "var(--accent-ink)" }}
                        >
                          Cosmic Cat
                        </span>
                      </div>
                    )}

                    {/* Nhãn thời gian đọc nổi gọn góc phải */}
                    <span
                      className="absolute right-3.5 bottom-3.5 rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-widest backdrop-blur-md"
                      style={{
                        background: "rgba(10, 16, 34, 0.65)",
                        border: "1px solid rgba(232, 195, 106, 0.35)",
                        color: "#FDF0C4",
                      }}
                    >
                      {readMins} phút đọc
                    </span>
                  </div>

                  {/* Nội dung thẻ */}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.18em]">
                      <span
                        className="font-semibold"
                        style={{ color: "var(--accent-ink)" }}
                      >
                        ✦ {post.category || "Tản văn"}
                      </span>
                      <span
                        className="h-1 w-1 rounded-full"
                        style={{ background: "var(--border-strong)" }}
                      />
                      <time style={{ color: "var(--text-muted)" }}>
                        {formatDate(post.createdAt)}
                      </time>
                    </div>

                    <h2
                      className="mb-2 line-clamp-2 break-words font-serif text-2xl font-semibold leading-snug transition-opacity group-hover:opacity-80"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {post.title}
                    </h2>

                    <p
                      className="mb-3 text-xs font-medium"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Tác giả:{" "}
                      <span style={{ color: "var(--text-secondary)" }}>
                        {authorName}
                      </span>
                    </p>

                    <p
                      className="mb-6 line-clamp-3 break-words font-sans text-sm font-light leading-relaxed"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {plainExcerpt}
                    </p>

                    <div
                      className="mt-auto flex items-center justify-between border-t pt-4"
                      style={{ borderColor: "var(--border-hairline)" }}
                    >
                      <span
                        className="text-xs font-semibold uppercase tracking-widest transition-transform duration-300 group-hover:translate-x-1"
                        style={{ color: "var(--accent-ink)" }}
                      >
                        Đọc tiếp →
                      </span>

                      <div
                        className="flex items-center gap-3 font-mono text-xs"
                        style={{ color: "var(--text-muted)" }}
                      >
                        <span
                          className="inline-flex items-center gap-1"
                          title="Dấu chân mèo"
                        >
                          <svg
                            className="h-3.5 w-3.5"
                            style={{ color: "var(--accent-ink)" }}
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <ellipse cx="6.2" cy="9.2" rx="1.7" ry="2.2" transform="rotate(-18 6.2 9.2)" />
                            <ellipse cx="10.1" cy="6.6" rx="1.6" ry="2.3" transform="rotate(-6 10.1 6.6)" />
                            <ellipse cx="14.2" cy="6.6" rx="1.6" ry="2.3" transform="rotate(6 14.2 6.6)" />
                            <ellipse cx="18.0" cy="9.2" rx="1.7" ry="2.2" transform="rotate(18 18.0 9.2)" />
                            <path d="M12 11.4c-2.6 0-5.1 2.2-5.1 4.8 0 1.8 1.3 2.9 2.9 2.9 1.0 0 1.6-.4 2.2-.4s1.2.4 2.2.4c1.6 0 2.9-1.1 2.9-2.9 0-2.6-2.5-4.8-5.1-4.8z" />
                          </svg>
                          {post._count?.likes ?? 0}
                        </span>
                        <span
                          className="inline-flex items-center gap-1"
                          title="Bình luận"
                        >
                          <svg
                            className="h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M8 10h8M8 14h5m-9 6l2.5-3.5A8 8 0 1120 12a8 8 0 01-11.5 7.2L4 20z"
                            />
                          </svg>
                          {post._count?.comments ?? 0}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}