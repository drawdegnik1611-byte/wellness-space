import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import VoucherManager, {
  type AdminVoucherItem,
} from "@/components/admin/VoucherManager";

export const dynamic = "force-dynamic";

export default async function AdminVouchersPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/admin");
  }

  let vouchers: AdminVoucherItem[] = [];
  let dbError = false;

  try {
    const raw = await prisma.voucher.findMany({
      orderBy: { createdAt: "desc" },
    });

    vouchers = raw.map((v) => ({
      ...v,
      expiresAt: v.expiresAt ? v.expiresAt.toISOString() : null,
      createdAt: v.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error("Lỗi tải danh sách voucher:", error);
    dbError = true;
  }

  return (
    <div className="space-y-8">
      <header>
        <span
          className="mb-1.5 block font-sans text-[11px] font-medium uppercase tracking-[0.24em]"
          style={{ color: "var(--accent-ink)" }}
        >
          ✦ Khuyến mãi & Ưu đãi
        </span>
        <h1
          className="font-serif text-3xl font-semibold sm:text-4xl"
          style={{ color: "var(--text-primary)" }}
        >
          Quản Lý <span className="gold-shimmer-text">Voucher</span>
        </h1>
        <p
          className="mt-2 font-sans text-sm font-light"
          style={{ color: "var(--text-secondary)" }}
        >
          Tạo mã giảm giá theo số tiền hoặc phần trăm, giới hạn lượt dùng và thời hạn áp dụng.
        </p>
      </header>

      {dbError ? (
        <div
          className="rounded-3xl p-8 text-center"
          style={{
            background: "var(--surface-card)",
            border: "1px solid var(--border-hairline)",
          }}
        >
          <p className="font-serif text-xl" style={{ color: "var(--text-primary)" }}>
            Không thể kết nối cơ sở dữ liệu lúc này
          </p>
        </div>
      ) : (
        <VoucherManager initialVouchers={vouchers} />
      )}
    </div>
  );
}