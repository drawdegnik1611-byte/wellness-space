import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import ReadingProgressBar from "@/components/post/ReadingProgressBar";
import ArticleReader from "@/components/post/ArticleReader";
import CelestialDecorations from "@/components/ui/CelestialDecorations";

type PageProps = {
  params: Promise<{ slug: string }>;
};

function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function estimateReadingMinutes(content: string) {
  const words = stripHtml(content).split(" ").filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await prisma.post.findUnique({
      where: { slug },
      select: { title: true, excerpt: true, content: true },
    });
    if (!post) return { title: "Không tìm thấy bài viết | Cosmic Cat" };
    return {
      title: `${post.title} | Cosmic Cat`,
      description:
        post.excerpt || stripHtml(post.content || "").slice(0, 155),
    };
  } catch {
    return { title: "Tản văn | Cosmic Cat" };
  }
}

export default async function PostDetailPage({ params }: PageProps) {
  const { slug } = await params;

  let post: any = null;
  let relatedPosts: any[] = [];
  let dbError = false;

  try {
    post = await prisma.post.findUnique({
      where: { slug },
    });

    if (post) {
      relatedPosts = await prisma.post.findMany({
        where: {
          slug: { not: slug },
          NOT: { category: "Y lý" },
        },
        take: 3,
        orderBy: { createdAt: "desc" },
      });
    }
  } catch (error) {
    console.error("Lỗi tải chi tiết bài viết:", error);
    dbError = true;
  }

  if (dbError) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 pt-28 pb-20">
        <div className="celestial-card max-w-lg rounded-3xl p-10 text-center">
          <h1 className="font-serif text-3xl font-semibold" style={{ color: "var(--text-primary)" }}>
            Tín hiệu vũ trụ đang tạm gián đoạn
          </h1>
          <p className="mt-3 text-sm font-light" style={{ color: "var(--text-secondary)" }}>
            Không thể kết nối cơ sở dữ liệu lúc này. Bạn hãy thử tải lại trang sau vài giây nhé.
          </p>
          <Link
            href="/tan-van"
            className="btn-gold mt-7 inline-block rounded-full px-7 py-2.5 text-xs font-semibold uppercase tracking-widest"
          >
            ← Quay lại Tản văn
          </Link>
        </div>
      </div>
    );
  }

  if (!post) {
    notFound();
  }

  const readMins = estimateReadingMinutes(post.content || "");

  return (
    <article className="relative min-h-screen pt-28 md:pt-36 pb-28">
      {/* Thanh tiến độ đọc ánh kim sát mép trên */}
      <ReadingProgressBar />

      {/* Dây trăng sao treo nhẹ ở hai góc đầu trang */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden">
        <CelestialDecorations
          showAstrolabe={false}
          showHangingCharms={true}
          showConstellations={false}
        />
      </div>

      {/* 1. PHẦN ĐẦU BÀI VIẾT */}
      <header className="relative z-10 mx-auto max-w-3xl px-6 text-center">
        {/* Nút quay lại */}
        <div className="mb-8">
          <Link
            href="/tan-van"
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-80"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border-hairline)",
              color: "var(--accent-ink)",
            }}
          >
            ← Góc Tản Văn
          </Link>
        </div>

        {/* Metadata: Chuyên mục • Ngày đăng • Thời gian đọc */}
        <div
          className="mb-4 flex flex-wrap items-center justify-center gap-3 text-xs uppercase tracking-[0.2em]"
          style={{ color: "var(--text-muted)" }}
        >
          <span className="font-semibold" style={{ color: "var(--accent-ink)" }}>
            ✦ {post.category || "Tản văn"}
          </span>
          <span>•</span>
          <time>{formatDate(post.createdAt)}</time>
          <span>•</span>
          <span>{readMins} phút đọc</span>
        </div>

        {/* Tiêu đề bài viết */}
        <h1
          className="font-serif text-4xl sm:text-5xl md:text-[56px] font-semibold leading-[1.18] tracking-tight"
          style={{ color: "var(--text-primary)" }}
        >
          {post.title}
        </h1>

        {/* Đoạn mở đầu (nếu có) */}
        {post.excerpt && (
          <p
            className="mx-auto mt-6 max-w-2xl font-serif italic text-lg sm:text-xl leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {post.excerpt}
          </p>
        )}

        <div className="celestial-divider !mt-7" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#E8C36A">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        </div>
      </header>

      {/* 2. ẢNH BÌA (NẾU CÓ) */}
      {post.coverImage && (
        <div className="relative z-10 mx-auto mt-10 max-w-4xl px-6">
          <div
            className="overflow-hidden rounded-[2rem] p-2 backdrop-blur-md"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border-hairline)",
              boxShadow: "var(--shadow-elevated)",
            }}
          >
            <img
              src={post.coverImage}
              alt={post.title}
              className="aspect-[16/9] w-full rounded-[1.5rem] object-cover"
            />
          </div>
        </div>
      )}

      {/* 3. KHUNG NỘI DUNG BÀI ĐỌC */}
      <section className="relative z-10 mx-auto mt-10 max-w-3xl px-4 sm:px-6">
        <ArticleReader htmlContent={post.content || ""} />
      </section>

      {/* 4. BÀI VIẾT LIÊN QUAN */}
      {relatedPosts.length > 0 && (
        <section className="relative z-10 mx-auto mt-24 max-w-6xl px-6">
          <div className="mb-12 text-center">
            <span
              className="text-xs uppercase tracking-[0.24em]"
              style={{ color: "var(--accent-ink)" }}
            >
              ✦ Đọc Tiếp ✦
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold">
              Những Trang Viết <span className="gold-shimmer-text">Cùng Nhịp Thở</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {relatedPosts.map((item) => (
              <Link
                key={item.id}
                href={`/post/${item.slug}`}
                className="celestial-card group flex flex-col overflow-hidden rounded-3xl"
              >
                <div
                  className="aspect-[16/10] w-full overflow-hidden"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 35%, rgba(232,195,106,0.18), rgba(27,46,89,0.5) 70%)",
                  }}
                >
                  {item.coverImage ? (
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <span
                        className="font-script text-2xl opacity-80"
                        style={{ color: "var(--accent-ink)" }}
                      >
                        Cosmic Cat
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-2.5 flex items-center gap-2 text-[11px] uppercase tracking-[0.18em]">
                    <span style={{ color: "var(--accent-ink)" }}>
                      ✦ {item.category || "Tản văn"}
                    </span>
                    <span style={{ color: "var(--text-muted)" }}>•</span>
                    <time style={{ color: "var(--text-muted)" }}>
                      {formatDate(item.createdAt)}
                    </time>
                  </div>
                  <h3
                    className="font-serif text-xl font-semibold leading-snug line-clamp-2 group-hover:opacity-80"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}