import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import UserTable, { type AdminUserItem } from "@/components/admin/UserTable";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  // 1. Kiểm tra quyền NGOÀI try/catch để redirect() hoạt động đúng
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/admin");
  }

  let users: AdminUserItem[] = [];
  let dbError = false;

  // 2. Truy xuất danh sách thành viên & đánh dấu Chủ sở hữu gốc
  try {
    const superAdminEmail = (process.env.SUPER_ADMIN_EMAIL || "")
      .trim()
      .toLowerCase();

    const rawUsers = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        displayName: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
      },
    });

    users = rawUsers.map((u) => ({
      ...u,
      createdAt: u.createdAt.toISOString(),
      isOwner:
        Boolean(superAdminEmail) &&
        u.email.trim().toLowerCase() === superAdminEmail,
    }));
  } catch (error) {
    console.error("Lỗi tải danh sách thành viên:", error);
    dbError = true;
  }

  return (
    <div className="space-y-8">
      <header>
        <span
          className="mb-1.5 block font-sans text-[11px] font-medium uppercase tracking-[0.24em]"
          style={{ color: "var(--accent-ink)" }}
        >
          ✦ Phân quyền hệ thống
        </span>
        <h1
          className="font-serif text-3xl font-semibold sm:text-4xl"
          style={{ color: "var(--text-primary)" }}
        >
          Quản Lý <span className="gold-shimmer-text">Thành Viên</span>
        </h1>
        <p
          className="mt-2 font-sans text-sm font-light"
          style={{ color: "var(--text-secondary)" }}
        >
          Cấp quyền <strong>Editor</strong> cho cộng tác viên viết bài hoặc{" "}
          <strong>Admin</strong> cho quản trị viên.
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
          <p
            className="font-serif text-xl"
            style={{ color: "var(--text-primary)" }}
          >
            Không thể kết nối cơ sở dữ liệu lúc này
          </p>
          <p className="mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
            Hãy kiểm tra lại kết nối mạng tới TiDB Cloud rồi tải lại trang.
          </p>
        </div>
      ) : (
        <UserTable initialUsers={users} currentAdminId={currentUser.id} />
      )}
    </div>
  );
}