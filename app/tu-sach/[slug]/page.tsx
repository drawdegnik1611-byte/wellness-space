import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import AddToCartButton from "@/components/shop/AddToCartButton";
import CelestialDecorations from "@/components/ui/CelestialDecorations";

type ProductDetailPageProps = {
  params: Promise<{ slug: string }>;
};

function cleanDescriptionHtml(html: string) {
  return (html || "")
    .replace(/<p[^>]*>(?:&nbsp;|\u00A0|\s)*<\/p>/gi, "<p><br /></p>")
    .replace(/&nbsp;|\u00A0/g, " ");
}

function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await prisma.product.findUnique({
      where: { slug },
      select: { title: true, description: true },
    });
    if (!product) return { title: "Không tìm thấy sách | Cosmic Cat" };
    return {
      title: `${product.title} | Tủ sách Cosmic Cat`,
      description:
        stripHtml(product.description || "").slice(0, 155) ||
        `Khám phá ấn phẩm ${product.title} tại Tủ sách Cosmic Cat.`,
    };
  } catch {
    return { title: "Tủ sách | Cosmic Cat" };
  }
}

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
        style={{
          background: "rgba(244, 63, 94, 0.14)",
          border: "1px solid rgba(244, 63, 94, 0.4)",
          color: "#FB7185",
        }}
      >
        ● Hết hàng
      </span>
    );
  }

  if (stock < 5) {
    return (
      <span
        className="inline-flex animate-pulse items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
        style={{
          background: "rgba(245, 158, 11, 0.14)",
          border: "1px solid rgba(245, 158, 11, 0.45)",
          color: "#FBBF24",
        }}
      >
        ✦ Sắp hết ({stock} cuốn)
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
      style={{
        background: "rgba(16, 185, 129, 0.14)",
        border: "1px solid rgba(16, 185, 129, 0.4)",
        color: "#34D399",
      }}
    >
      ✦ Còn hàng
    </span>
  );
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;

  let currentProduct: any = null;
  let similarProducts: any[] = [];
  let dbError = false;

  try {
    currentProduct = await prisma.product.findUnique({
      where: { slug },
    });

    if (currentProduct) {
      similarProducts = await prisma.product.findMany({
        where: {
          category: currentProduct.category,
          id: { not: currentProduct.id },
        },
        take: 4,
        orderBy: { createdAt: "desc" },
      });
    }
  } catch (error) {
    console.error("Lỗi tải chi tiết sách:", error);
    dbError = true;
  }

  if (dbError) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6 pt-28 pb-20">
        <div className="celestial-card max-w-lg rounded-3xl p-10 text-center">
          <h1
            className="font-serif text-3xl font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Tín hiệu ngân hà đang tạm gián đoạn
          </h1>
          <p
            className="mt-3 text-sm font-light"
            style={{ color: "var(--text-secondary)" }}
          >
            Không thể tải thông tin sách lúc này. Bạn hãy thử tải lại trang sau vài giây nhé.
          </p>
          <Link
            href="/tu-sach"
            className="btn-gold mt-7 inline-block rounded-full px-7 py-2.5 text-xs font-semibold uppercase tracking-widest"
          >
            ← Quay lại Tủ sách
          </Link>
        </div>
      </main>
    );
  }

  if (!currentProduct) {
    notFound();
  }

  const discount = currentProduct.discount || 0;
  const finalPrice = Math.round(currentProduct.price * (1 - discount / 100));
  const savedAmount = currentProduct.price - finalPrice;
  const isOutOfStock = currentProduct.inStock === 0;
  const cleanedDescription = cleanDescriptionHtml(
    currentProduct.description || "<p>Chưa có mô tả chi tiết cho ấn phẩm này.</p>"
  );

  return (
    <main className="relative min-h-screen px-4 pb-28 pt-28 sm:px-6 md:pt-36 lg:px-8">
      {/* Dây trăng sao treo nhẹ ở hai góc đầu trang */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden">
        <CelestialDecorations
          showAstrolabe={false}
          showHangingCharms={true}
          showConstellations={false}
        />
      </div>

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-12">
        {/* Nút quay lại */}
        <div>
          <Link
            href="/tu-sach"
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-80"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border-hairline)",
              color: "var(--accent-ink)",
            }}
          >
            ← Quay lại Tủ sách
          </Link>
        </div>

        {/* KHUNG CHI TIẾT SÁCH 2 CỘT */}
        <div
          className="grid grid-cols-1 gap-10 overflow-hidden rounded-[2.25rem] p-6 backdrop-blur-xl sm:p-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:p-12"
          style={{
            background: "var(--surface-glass-strong)",
            border: "1px solid var(--border-hairline)",
            boxShadow: "var(--shadow-elevated)",
          }}
        >
          {/* Cột Trái: Sân khấu trưng bày bìa sách */}
          <div className="relative flex items-center justify-center">
            {/* Quầng sáng nền phía sau bìa */}
            <div
              className="pointer-events-none absolute inset-6 rounded-full blur-3xl opacity-75"
              style={{ background: "var(--hero-glow)" }}
            />

            <div
              className="relative w-full max-w-sm overflow-hidden rounded-[1.75rem] p-3 transition-transform duration-500 hover:-translate-y-1"
              style={{
                background: "var(--surface-card)",
                border: "1px solid var(--border-strong)",
                boxShadow: "var(--shadow-elevated)",
              }}
            >
              {discount > 0 && (
                <span
                  className="absolute left-6 top-6 z-10 rounded-full px-3.5 py-1 font-sans text-xs font-bold tracking-wider shadow-md"
                  style={{
                    background: "linear-gradient(135deg, #F3D583, #C98A1F)",
                    color: "#131F3A",
                  }}
                >
                  -{discount}%
                </span>
              )}

              <div
                className="aspect-[3/4] w-full overflow-hidden rounded-2xl"
                style={{
                  background:
                    "radial-gradient(circle at 50% 35%, rgba(232,195,106,0.18), rgba(27,46,89,0.5) 75%)",
                }}
              >
                {currentProduct.coverImage ? (
                  <img
                    src={currentProduct.coverImage}
                    alt={currentProduct.title}
                    className={`h-full w-full object-cover ${
                      isOutOfStock ? "opacity-65 grayscale" : ""
                    }`}
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 opacity-75">
                    <span
                      className="font-script text-3xl"
                      style={{ color: "var(--accent-ink)" }}
                    >
                      Cosmic Cat
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cột Phải: Thông tin & Nút mua */}
          <div className="flex min-w-0 flex-col justify-center">
            <span
              className="mb-4 inline-block w-fit rounded-full px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em]"
              style={{
                background: "var(--accent-soft)",
                border: "1px solid var(--border-hairline)",
                color: "var(--accent-ink)",
              }}
            >
              ✦ {currentProduct.category || "Ấn phẩm chọn lọc"}
            </span>

            <h1
              className="font-serif text-4xl font-semibold leading-[1.18] sm:text-5xl"
              style={{ color: "var(--text-primary)" }}
            >
              {currentProduct.title}
            </h1>

            {/* Cụm giá bán */}
            <div className="mt-6 flex flex-wrap items-baseline gap-4">
              <span className="font-serif text-4xl font-bold gold-shimmer-text">
                {finalPrice.toLocaleString("vi-VN")}đ
              </span>
              {discount > 0 && (
                <>
                  <span
                    className="font-sans text-lg font-light line-through"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {currentProduct.price.toLocaleString("vi-VN")}đ
                  </span>
                  <span
                    className="rounded-full px-3 py-0.5 text-xs font-medium"
                    style={{
                      background: "var(--accent-soft)",
                      color: "var(--accent-ink)",
                    }}
                  >
                    Tiết kiệm {savedAmount.toLocaleString("vi-VN")}đ
                  </span>
                </>
              )}
            </div>

            {/* Mã hàng & Trạng thái kho */}
            <div
              className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-y py-4 text-xs sm:text-sm"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <span style={{ color: "var(--text-muted)" }}>
                Mã ấn phẩm:{" "}
                <strong
                  className="font-mono font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  {currentProduct.sku || "Đang cập nhật"}
                </strong>
              </span>
              <span style={{ color: "var(--border-strong)" }}>•</span>
              <div className="flex items-center gap-2">
                <span style={{ color: "var(--text-muted)" }}>Tình trạng:</span>
                <StockBadge stock={currentProduct.inStock} />
              </div>
            </div>

            {/* Mô tả sách (áp .celestial-prose chống lỗi màu chữ & tràn ngang) */}
            <div className="mt-6">
              <h2
                className="mb-3 text-xs font-semibold uppercase tracking-[0.22em]"
                style={{ color: "var(--accent-ink)" }}
              >
                ✦ Giới thiệu ấn phẩm
              </h2>
              <div
                className="celestial-prose w-full min-w-0 break-words font-sans text-sm sm:text-base"
                dangerouslySetInnerHTML={{ __html: cleanedDescription }}
              />
            </div>

            {/* Nút Thêm vào giỏ */}
            <div className="mt-8 w-full max-w-md">
              <AddToCartButton
                product={{
                  id: currentProduct.id,
                  title: currentProduct.title,
                  price: currentProduct.price,
                  discount: discount,
                  coverImage: currentProduct.coverImage || "",
                  inStock: currentProduct.inStock,
                }}
              />
            </div>
          </div>
        </div>

        {/* SÁCH CÙNG CHUYÊN MỤC */}
        {similarProducts.length > 0 && (
          <section className="mt-10">
            <div className="mb-10 text-center">
              <span
                className="text-xs uppercase tracking-[0.24em]"
                style={{ color: "var(--accent-ink)" }}
              >
                ✦ Gợi Ý Dành Cho Bạn ✦
              </span>
              <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
                Ấn Phẩm <span className="gold-shimmer-text">Cùng Kệ Sách</span>
              </h2>
              <div className="celestial-divider" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#E8C36A">
                  <path d="M12 2L14 9L21 11L14 13L12 20L10 13L3 11L10 9L12 2Z" />
                </svg>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {similarProducts.map((book) => {
                const bDiscount = book.discount || 0;
                const bFinalPrice = Math.round(
                  book.price * (1 - bDiscount / 100)
                );

                return (
                  <Link
                    key={book.id}
                    href={`/tu-sach/${book.slug}`}
                    className="celestial-card group flex flex-col overflow-hidden rounded-[2rem] p-4"
                  >
                    <div
                      className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl"
                      style={{
                        background:
                          "radial-gradient(circle at 50% 35%, rgba(232,195,106,0.18), rgba(27,46,89,0.5) 75%)",
                        border: "1px solid var(--border-hairline)",
                      }}
                    >
                      {bDiscount > 0 && (
                        <span
                          className="absolute left-3 top-3 z-10 rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                          style={{
                            background: "linear-gradient(135deg, #F3D583, #C98A1F)",
                            color: "#131F3A",
                          }}
                        >
                          -{bDiscount}%
                        </span>
                      )}
                      {book.coverImage && (
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                    </div>

                    <div className="mt-4 flex flex-1 flex-col gap-1.5 px-1">
                      <span
                        className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em]"
                        style={{ color: "var(--accent-ink)" }}
                      >
                        ✦ {book.category}
                      </span>
                      <h3
                        className="line-clamp-2 font-serif text-lg font-semibold leading-snug transition-opacity group-hover:opacity-80"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {book.title}
                      </h3>
                      <div className="mt-auto flex items-baseline gap-2 pt-2">
                        <span
                          className="font-serif text-lg font-bold"
                          style={{ color: "var(--accent-ink)" }}
                        >
                          {bFinalPrice.toLocaleString("vi-VN")}đ
                        </span>
                        {bDiscount > 0 && (
                          <span
                            className="font-sans text-xs font-light line-through"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {book.price.toLocaleString("vi-VN")}đ
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}