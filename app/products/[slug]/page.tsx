import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import CelestialDecorations from "@/components/ui/CelestialDecorations";

type ProductDetailPageProps = {
  params: Promise<{ slug: string }>;
};

function cleanDescriptionHtml(html: string) {
  return (html || "")
    .replace(/<p[^>]*>(?:&nbsp;|\u00A0|\s)*<\/p>/gi, "<p><br /></p>")
    .replace(/&nbsp;|\u00A0/g, " ");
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
    console.error("Lỗi tải chi tiết sản phẩm:", error);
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
            Kết nối cơ sở dữ liệu tạm gián đoạn
          </h1>
          <p
            className="mt-3 text-sm font-light"
            style={{ color: "var(--text-secondary)" }}
          >
            Vui lòng tải lại trang sau vài giây.
          </p>
          <Link
            href="/admin/products"
            className="btn-gold mt-7 inline-block rounded-full px-7 py-2.5 text-xs font-semibold uppercase tracking-widest"
          >
            ← Quay lại danh sách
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
  const cleanedDescription = cleanDescriptionHtml(
    currentProduct.description || "<p>Chưa có mô tả cho cuốn sách này.</p>"
  );

  return (
    <main className="relative min-h-screen px-4 pb-28 pt-28 sm:px-6 md:pt-36 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden">
        <CelestialDecorations
          showAstrolabe={false}
          showHangingCharms={true}
          showConstellations={false}
        />
      </div>

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-10">
        {/* Thanh điều hướng nhanh */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-80"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border-hairline)",
              color: "var(--accent-ink)",
            }}
          >
            ← Quay lại danh sách
          </Link>

          <Link
            href={`/tu-sach/${currentProduct.slug}`}
            className="btn-gold rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em]"
          >
            Xem trên Tủ sách →
          </Link>
        </div>

        {/* THÔNG TIN CHI TIẾT SÁCH */}
        <div
          className="grid grid-cols-1 gap-10 overflow-hidden rounded-[2.25rem] p-6 backdrop-blur-xl sm:p-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:p-12"
          style={{
            background: "var(--surface-glass-strong)",
            border: "1px solid var(--border-hairline)",
            boxShadow: "var(--shadow-elevated)",
          }}
        >
          {/* Cột Ảnh bìa */}
          <div className="relative flex items-center justify-center">
            <div
              className="pointer-events-none absolute inset-6 rounded-full blur-3xl opacity-75"
              style={{ background: "var(--hero-glow)" }}
            />
            <div
              className="relative w-full max-w-sm overflow-hidden rounded-[1.75rem] p-3"
              style={{
                background: "var(--surface-card)",
                border: "1px solid var(--border-strong)",
                boxShadow: "var(--shadow-elevated)",
              }}
            >
              {discount > 0 && (
                <span
                  className="absolute left-6 top-6 z-10 rounded-full px-3.5 py-1 text-xs font-bold shadow-md"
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
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <span
                      className="font-script text-3xl opacity-75"
                      style={{ color: "var(--accent-ink)" }}
                    >
                      Cosmic Cat
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cột Nội dung */}
          <div className="flex min-w-0 flex-col justify-center">
            <span
              className="mb-4 inline-block w-fit rounded-full px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em]"
              style={{
                background: "var(--accent-soft)",
                border: "1px solid var(--border-hairline)",
                color: "var(--accent-ink)",
              }}
            >
              ✦ {currentProduct.category || "Ấn phẩm"}
            </span>

            <h1
              className="font-serif text-4xl font-semibold leading-[1.18] sm:text-5xl"
              style={{ color: "var(--text-primary)" }}
            >
              {currentProduct.title}
            </h1>

            <div className="mt-6 flex flex-wrap items-baseline gap-4">
              <span className="font-serif text-4xl font-bold gold-shimmer-text">
                {finalPrice.toLocaleString("vi-VN")}đ
              </span>
              {discount > 0 && (
                <span
                  className="font-sans text-lg font-light line-through"
                  style={{ color: "var(--text-muted)" }}
                >
                  {currentProduct.price.toLocaleString("vi-VN")}đ
                </span>
              )}
            </div>

            <div
              className="mt-6 flex flex-wrap items-center gap-4 border-y py-4 text-xs sm:text-sm"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <span style={{ color: "var(--text-muted)" }}>
                Mã hàng:{" "}
                <strong
                  className="font-mono font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  {currentProduct.sku}
                </strong>
              </span>
              <span style={{ color: "var(--border-strong)" }}>•</span>
              <span style={{ color: "var(--text-muted)" }}>
                Tồn kho:{" "}
                <strong style={{ color: "var(--accent-ink)" }}>
                  {currentProduct.inStock} cuốn
                </strong>
              </span>
            </div>

            <div className="mt-6">
              <h2
                className="mb-3 text-xs font-semibold uppercase tracking-[0.22em]"
                style={{ color: "var(--accent-ink)" }}
              >
                ✦ Mô tả ấn phẩm
              </h2>
              <div
                className="celestial-prose w-full min-w-0 break-words font-sans text-sm sm:text-base"
                dangerouslySetInnerHTML={{ __html: cleanedDescription }}
              />
            </div>
          </div>
        </div>

        {/* KHU VỰC SÁCH TƯƠNG TỰ */}
        {similarProducts.length > 0 && (
          <section className="mt-8">
            <div className="mb-10 text-center">
              <span
                className="text-xs uppercase tracking-[0.24em]"
                style={{ color: "var(--accent-ink)" }}
              >
                ✦ Cùng Chuyên Mục ✦
              </span>
              <h2 className="mt-2 font-serif text-3xl font-semibold">
                Các Ấn Phẩm <span className="gold-shimmer-text">Tương Tự</span>
              </h2>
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
                    href={`/products/${book.slug}`}
                    className="celestial-card group flex flex-col overflow-hidden rounded-[2rem] p-4"
                  >
                    <div
                      className="aspect-[3/4] w-full overflow-hidden rounded-2xl"
                      style={{
                        background:
                          "radial-gradient(circle at 50% 35%, rgba(232,195,106,0.18), rgba(27,46,89,0.5) 75%)",
                        border: "1px solid var(--border-hairline)",
                      }}
                    >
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
                      <span
                        className="mt-auto pt-2 font-serif text-lg font-bold"
                        style={{ color: "var(--accent-ink)" }}
                      >
                        {bFinalPrice.toLocaleString("vi-VN")}đ
                      </span>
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