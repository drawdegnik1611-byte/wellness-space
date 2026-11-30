import AdminDashboardUI from "@/components/admin/AdminDashboardUI";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  let totalPosts = 0;
  let totalProducts = 0;
  let totalOrders = 0;
  let recentPosts: { createdAt: Date }[] = [];

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  try {
    const [postsCount, productsCount, ordersCount, postsLast7Days] =
      await Promise.all([
        prisma.post.count(),
        prisma.product.count(),
        prisma.order.count().catch(() => 0),
        prisma.post.findMany({
          select: { createdAt: true },
          where: { createdAt: { gte: sevenDaysAgo } },
        }),
      ]);

    totalPosts = postsCount;
    totalProducts = productsCount;
    totalOrders = ordersCount;
    recentPosts = postsLast7Days;
  } catch (error) {
    console.error("Lỗi tải số liệu Dashboard TiDB:", error);
  }

  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d;
  });

  const chartData = last7Days.map((day) => {
    const count = recentPosts.filter(
      (p) => new Date(p.createdAt).toDateString() === day.toDateString()
    ).length;

    return {
      label: day.toLocaleDateString("vi-VN", { weekday: "short" }),
      date: day.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }),
      value: count,
    };
  });

  const maxChartValue = Math.max(...chartData.map((d) => d.value), 1);

  return (
    <AdminDashboardUI
      totalPosts={totalPosts}
      totalProducts={totalProducts}
      totalOrders={totalOrders}
      chartData={chartData}
      maxChartValue={maxChartValue}
    />
  );
}