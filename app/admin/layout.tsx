import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { AdminRoleProvider } from "@/components/admin/AdminRoleProvider";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?redirect=/admin");
  }

  if (user.role !== "ADMIN" && user.role !== "EDITOR") {
    redirect("/");
  }

  return (
    <AdminRoleProvider role={user.role}>
      <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-transparent font-sans md:h-dvh md:flex-row md:overflow-hidden">
        {/* Mobile Top Bar + Desktop Sidebar tự lọc menu theo role */}
        <AdminSidebar />

        {/* Khung nội dung chính kính mờ (min-w-0 chống bảng tràn vỡ khung mobile) */}
        <main
          className="relative z-10 m-3 mt-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[1.75rem] backdrop-blur-xl transition-colors duration-500 sm:m-4 md:my-6 md:ml-0 md:mr-6 md:rounded-[2rem]"
          style={{
            background: "var(--surface-glass-strong)",
            border: "1px solid var(--border-hairline)",
            boxShadow: "var(--shadow-elevated)",
          }}
        >
          <div
            className="pointer-events-none absolute left-[15%] right-[15%] top-0 h-px opacity-70"
            style={{
              background:
                "linear-gradient(90deg, transparent, var(--gold-primary), transparent)",
            }}
          />

          <div className="admin-celestial h-full min-w-0 overflow-y-auto p-4 sm:p-6 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </AdminRoleProvider>
  );
}