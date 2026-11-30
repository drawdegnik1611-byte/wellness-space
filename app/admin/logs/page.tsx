import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import ActivityLogTable, {
  type ActivityLogItem,
} from "@/components/admin/ActivityLogTable";

export const dynamic = "force-dynamic";

export default async function AdminLogsPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/admin");
  }

  let logs: ActivityLogItem[] = [];
  let dbError = false;

  try {
    const rawLogs = await prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    logs = rawLogs.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error("Lỗi tải nhật ký hoạt động:", error);
    dbError = true;
  }

  return (
    <div className="space-y-8">
      <header>
        <span
          className="mb-1.5 block font-sans text-[11px] font-medium uppercase tracking-[0.24em]"
          style={{ color: "var(--accent-ink)" }}
        >
          ✦ Đối soát & Bảo mật
        </span>
        <h1
          className="font-serif text-3xl font-semibold sm:text-4xl"
          style={{ color: "var(--text-primary)" }}
        >
          Nhật Ký <span className="gold-shimmer-text">Hoạt Động</span>
        </h1>
        <p
          className="mt-2 font-sans text-sm font-light"
          style={{ color: "var(--text-secondary)" }}
        >
          Hiển thị 200 thao tác gần nhất từ Admin và Editor (bất biến, không thể chỉnh sửa hay xóa).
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
        <ActivityLogTable logs={logs} />
      )}
    </div>
  );
}