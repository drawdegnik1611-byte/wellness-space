"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCelestial } from "@/components/providers/CelestialProvider";

type AdminPost = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  createdAt: Date | string;
};

export default function PostTable({
  posts: initialPosts,
}: {
  posts: AdminPost[];
}) {
  const router = useRouter();
  const { playChime } = useCelestial();

  const [posts, setPosts] = useState<AdminPost[]>(initialPosts);
  const [search, setSearch] = useState("");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filteredPosts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return posts;
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(keyword) ||
        (p.category || "").toLowerCase().includes(keyword) ||
        p.slug.toLowerCase().includes(keyword)
    );
  }, [posts, search]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn bài viết "${title}"?`)) {
      return;
    }

    setIsDeleting(id);
    setNotice(null);

    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        playChime(1);
        setPosts((prev) => prev.filter((p) => p.id !== id));
        setNotice({
          type: "success",
          text: `✦ Đã xóa bài viết "${title}".`,
        });
        router.refresh();
      } else {
        setNotice({
          type: "error",
          text: data.error || "Có lỗi xảy ra khi xóa bài viết.",
        });
      }
    } catch {
      setNotice({
        type: "error",
        text: "Lỗi kết nối đến máy chủ.",
      });
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Thanh tìm kiếm */}
      <div
        className="flex flex-col justify-between gap-3 rounded-3xl p-4 sm:flex-row sm:items-center"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        <p className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
          Hiển thị <strong>{filteredPosts.length}</strong> / {posts.length} bài viết
        </p>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tiêu đề hoặc chuyên mục..."
          className="w-full rounded-full px-4 py-2 text-sm outline-none sm:w-72"
        />
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-2xl px-4 py-3 text-xs font-medium"
          style={
            notice.type === "success"
              ? {
                  background: "var(--accent-soft)",
                  border: "1px solid var(--border-strong)",
                  color: "var(--accent-ink)",
                }
              : {
                  background: "rgba(244, 63, 94, 0.14)",
                  border: "1px solid rgba(244, 63, 94, 0.4)",
                  color: "#FB7185",
                }
          }
        >
          {notice.text}
        </div>
      )}

      {/* Bảng danh sách */}
      <div
        className="overflow-hidden rounded-3xl"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b text-[11px] font-semibold uppercase tracking-[0.18em]">
                <th className="px-6 py-4">Tiêu đề</th>
                <th className="px-6 py-4">Chuyên mục</th>
                <th className="px-6 py-4">Ngày đăng</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {filteredPosts.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-12 text-center font-serif italic"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Không có bài viết nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredPosts.map((post) => (
                  <tr key={post.id} className="border-b last:border-0">
                    <td className="px-6 py-4">
                      <p
                        className="font-serif text-base font-semibold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {post.title}
                      </p>
                      <p
                        className="mt-0.5 font-mono text-[11px]"
                        style={{ color: "var(--text-muted)" }}
                      >
                        /{post.slug}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className="inline-block rounded-full px-3 py-1 text-[11px] font-semibold"
                        style={{
                          background: "var(--accent-soft)",
                          border: "1px solid var(--border-hairline)",
                          color: "var(--accent-ink)",
                        }}
                      >
                        {post.category || "Chưa phân loại"}
                      </span>
                    </td>

                    <td
                      className="px-6 py-4 text-xs"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {new Date(post.createdAt).toLocaleDateString("vi-VN")}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/posts/edit/${post.id}`}
                          className="inline-flex h-8 items-center justify-center rounded-xl px-3 text-[11px] font-semibold uppercase tracking-wider transition-opacity hover:opacity-85"
                          style={{
                            background: "var(--accent-soft)",
                            border: "1px solid var(--border-strong)",
                            color: "var(--accent-ink)",
                          }}
                        >
                          Sửa
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDelete(post.id, post.title)}
                          disabled={isDeleting === post.id}
                          className="inline-flex h-8 cursor-pointer items-center justify-center rounded-xl px-3 text-[11px] font-semibold uppercase tracking-wider text-rose-400 transition-colors hover:bg-rose-500/20 disabled:opacity-50"
                          style={{
                            background: "rgba(244, 63, 94, 0.12)",
                            border: "1px solid rgba(244, 63, 94, 0.35)",
                          }}
                        >
                          {isDeleting === post.id ? "..." : "Xóa"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}