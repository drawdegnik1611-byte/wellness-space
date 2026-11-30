import prisma from "@/lib/prisma";
import Link from "next/link";
import AddToCartButton from "@/components/shop/AddToCartButton";
import CelestialPageHeader from "@/components/ui/CelestialPageHeader";

export const dynamic = "force-dynamic";

interface ProductItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  price: number;
  discount: number | null;
  coverImage: string | null;
  inStock: number;
}

export default async function BookstorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.q?.trim() || "";
  const activeCategory = resolvedParams.category?.trim() || "";

  let allProducts: ProductItem[] = [];
  let dbError = false;

  try {
    allProducts = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Lỗi truy xuất Tủ sách TiDB:", error);
    dbError = true;
  }

  // Tự động gom các danh mục đang có trong DB
  const categories = Array.from(
    new Set(allProducts.map((p) => p.category).filter(Boolean))
  );

  // Lọc theo danh mục và từ khóa tìm kiếm
  const products = allProducts.filter((product) => {
    const matchCategory =
      !activeCategory || product.category === activeCategory;
    const matchQuery =
      !searchQuery ||
      product.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchQuery;
  });

  return (
    <main className="min-h-screen pb-28">
      {/* 1. HEADER THIÊN THỂ DÙNG CHUNG */}
      <CelestialPageHeader
        eyebrow="Ấn Bản Chọn Lọc"
        title="Tủ Sách"
        highlight="Cosmic Cat"
        description="Những tựa sách gối đầu giường về chiêm nghiệm, nghệ thuật sống chậm và vỗ về tâm trí — được tuyển chọn kỹ lưỡng cho góc nhỏ bình yên của riêng bạn."
      />

      {/* 2. THANH LỌC CHUYÊN MỤC & TÌM KIẾM */}
      <section className="relative z-10 mx-auto mb-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="flex flex-col items-stretch justify-between gap-4 rounded-3xl p-4 sm:p-5 backdrop-blur-xl lg:flex-row lg:items-center"
          style={{
            background: "var(--surface-card)",
            border: "1px solid var(--border-hairline)",
          }}
        >
          {/* Nhóm nút lọc danh mục */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={searchQuery ? `/tu-sach?q=${encodeURIComponent(searchQuery)}` : "/tu-sach"}
              className={`rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition-all ${
                !activeCategory ? "btn-gold font-semibold" : "hover:opacity-90"
              }`}
              style={
                !activeCategory
                  ? undefined
                  : {
                      background: "var(--accent-soft)",
                      border: "1px solid var(--border-hairline)",
                      color: "var(--text-secondary)",
                    }
              }
            >
              Tất cả
            </Link>

            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              const params = new URLSearchParams();
              params.set("category", cat);
              if (searchQuery) params.set("q", searchQuery);

              return (
                <Link
                  key={cat}
                  href={`/tu-sach?${params.toString()}`}
                  className={`rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition-all ${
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
                  {cat}
                </Link>
              );
            })}
          </div>

          {/* Đếm số đầu sách + Ô tìm kiếm */}
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <span
              className="text-center text-xs font-medium uppercase tracking-[0.2em] sm:pr-2 sm:text-left"
              style={{ color: "var(--text-muted)" }}
            >
              ✦ {products.length} ấn phẩm
            </span>

            <form method="GET" action="/tu-sach" className="relative w-full sm:w-72">
              {activeCategory && (
                <input type="hidden" name="category" value={activeCategory} />
              )}
              <input
                type="text"
                name="q"
                defaultValue={searchQuery}
                placeholder="Tìm tên sách..."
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
                    activeCategory
                      ? `/tu-sach?category=${encodeURIComponent(activeCategory)}`
                      : "/tu-sach"
                  }
                  aria-label="Xóa từ khóa"
                  className="absolute right-10 top-1/2 -translate-y-1/2 p-1 text-xs opacity-70 transition-opacity hover:opacity-100"
                  style={{ color: "var(--text-muted)" }}
                >
                  ✕
                </Link>
              )}
              <button
                type="submit"
                aria-label="Tìm kiếm"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-110"
                style={{ color: "var(--accent-ink)" }}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

      {/* 3. LƯỚI HIỂN THỊ SẢN PHẨM */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {products.length > 0 ? (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => {
              const discount = product.discount || 0;
              const finalPrice = Math.round(product.price * (1 - discount / 100));
              const isOutOfStock = product.inStock === 0;

              return (
                <article
                  key={product.id}
                  className="celestial-card group relative flex flex-col overflow-hidden rounded-[2rem] p-4 sm:p-5"
                >
                  {/* Viền ánh kim mảnh ở mép trên card */}
                  <div
                    className="pointer-events-none absolute left-[18%] right-[18%] top-0 h-px opacity-65"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent, var(--gold-primary), transparent)",
                    }}
                  />

                  {/* Ảnh Bìa (Bọc Link riêng) */}
                  <Link
                    href={`/tu-sach/${product.slug}`}
                    className="relative block aspect-[3/4] w-full overflow-hidden rounded-2xl"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 35%, rgba(232,195,106,0.18), rgba(27,46,89,0.5) 75%)",
                      border: "1px solid var(--border-hairline)",
                    }}
                  >
                    {/* Badge Giảm giá */}
                    {discount > 0 && (
                      <span
                        className="absolute left-3 top-3 z-10 rounded-full px-3 py-1 font-sans text-[11px] font-bold tracking-wider shadow-md"
                        style={{
                          background: "linear-gradient(135deg, #F3D583, #C98A1F)",
                          color: "#131F3A",
                        }}
                      >
                        -{discount}%
                      </span>
                    )}

                    {/* Badge Hết hàng */}
                    {isOutOfStock && (
                      <span
                        className="absolute right-3 top-3 z-10 rounded-full px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-widest backdrop-blur-md"
                        style={{
                          background: "rgba(10, 16, 34, 0.78)",
                          border: "1px solid rgba(244, 63, 94, 0.45)",
                          color: "#FDA4AF",
                        }}
                      >
                        Hết hàng
                      </span>
                    )}

                    {product.coverImage ? (
                      <img
                        src={product.coverImage}
                        alt={product.title}
                        className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                          isOutOfStock ? "opacity-60 grayscale" : ""
                        }`}
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-2 opacity-75">
                        <svg className="h-10 w-10" viewBox="0 0 48 48" fill="none">
                          <path
                            d="M27 12C21 13 17 18 18 24C19 29 24 33 29 32C26 35 20 35 16 31C11 26 11 18 16 13C19 10 23 10 27 12Z"
                            fill="#E8C36A"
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
                  </Link>

                  {/* Thông tin Sách */}
                  <div className="mt-5 flex flex-1 flex-col">
                    <span
                      className="mb-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.2em]"
                      style={{ color: "var(--accent-ink)" }}
                    >
                      ✦ {product.category || "Ấn phẩm"}
                    </span>

                    <Link href={`/tu-sach/${product.slug}`}>
                      <h2
                        className="line-clamp-2 font-serif text-xl font-semibold leading-snug transition-opacity hover:opacity-80"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {product.title}
                      </h2>
                    </Link>

                    {/* Giá bán */}
                    <div className="mt-auto pt-4 pb-3">
                      <div className="flex items-baseline gap-2.5">
                        <span
                          className="font-serif text-2xl font-bold"
                          style={{ color: "var(--accent-ink)" }}
                        >
                          {finalPrice.toLocaleString("vi-VN")}đ
                        </span>
                        {discount > 0 && (
                          <span
                            className="font-sans text-xs font-light line-through"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {product.price.toLocaleString("vi-VN")}đ
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Nút thêm vào giỏ nằm ngoài Link để click không bị nhảy trang */}
                    <AddToCartButton
                      product={{
                        id: product.id,
                        title: product.title,
                        price: product.price,
                        discount: discount,
                        coverImage: product.coverImage || "",
                        inStock: product.inStock,
                      }}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="celestial-card mx-auto max-w-xl rounded-[2rem] px-8 py-20 text-center">
            <svg
              className="mx-auto mb-5 h-12 w-12 opacity-80"
              style={{ color: "var(--accent-ink)" }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.4"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
            <h3
              className="font-serif text-2xl font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              {dbError
                ? "Kết nối ngân hà đang tạm gián đoạn..."
                : searchQuery || activeCategory
                ? "Không tìm thấy tựa sách phù hợp"
                : "Tủ sách đang chờ những ấn phẩm đầu tiên"}
            </h3>
            <p
              className="mt-2.5 text-sm font-light"
              style={{ color: "var(--text-secondary)" }}
            >
              {dbError
                ? "Cơ sở dữ liệu có thể đang khởi động lại. Bạn hãy thử tải lại trang sau vài giây nhé."
                : searchQuery
                ? `Không có cuốn sách nào khớp với từ khóa "${searchQuery}".`
                : "Các tựa sách mới sẽ sớm được trưng bày trên kệ."}
            </p>
            {(searchQuery || activeCategory) && (
              <Link
                href="/tu-sach"
                className="btn-gold mt-7 inline-block rounded-full px-7 py-2.5 text-xs font-semibold uppercase tracking-widest"
              >
                Xem toàn bộ tủ sách
              </Link>
            )}
          </div>
        )}
      </section>
    </main>
  );
}