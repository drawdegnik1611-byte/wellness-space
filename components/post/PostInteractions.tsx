"use client";

import { useState } from "react";
import Link from "next/link";
import { useCelestial } from "@/components/providers/CelestialProvider";

export interface InteractionUser {
  id: string;
  name: string;
  displayName: string | null;
  avatar: string | null;
  role: string;
}

export interface PostCommentItem {
  id: string;
  content: string;
  isEdited: boolean;
  createdAt: string;
  user: InteractionUser;
}

interface PostInteractionsProps {
  postId: string;
  postSlug: string;
  initialLikeCount: number;
  initialLiked: boolean;
  initialComments: PostCommentItem[];
  currentUser: InteractionUser | null;
}

function formatCommentTime(isoDate: string) {
  const date = new Date(isoDate);
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function CatPawIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      className="h-5 w-5 transition-transform duration-300"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={filled ? "1.2" : "1.8"}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* 4 đệm ngón chân mèo */}
      <ellipse cx="6.2" cy="9.2" rx="1.7" ry="2.2" transform="rotate(-18 6.2 9.2)" />
      <ellipse cx="10.1" cy="6.6" rx="1.6" ry="2.3" transform="rotate(-6 10.1 6.6)" />
      <ellipse cx="14.2" cy="6.6" rx="1.6" ry="2.3" transform="rotate(6 14.2 6.6)" />
      <ellipse cx="18.0" cy="9.2" rx="1.7" ry="2.2" transform="rotate(18 18.0 9.2)" />
      {/* Đệm bàn chân chính */}
      <path d="M12 11.4c-2.6 0-5.1 2.2-5.1 4.8 0 1.8 1.3 2.9 2.9 2.9 1.0 0 1.6-.4 2.2-.4s1.2.4 2.2.4c1.6 0 2.9-1.1 2.9-2.9 0-2.6-2.5-4.8-5.1-4.8z" />
    </svg>
  );
}

export default function PostInteractions({
  postId,
  postSlug,
  initialLikeCount,
  initialLiked,
  initialComments,
  currentUser,
}: PostInteractionsProps) {
  const { playChime } = useCelestial();

  // State Dấu chân mèo
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [isLiking, setIsLiking] = useState(false);
  const [likeNotice, setLikeNotice] = useState("");

  // State Bình luận
  const [comments, setComments] = useState<PostCommentItem[]>(initialComments);
  const [newContent, setNewContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");

  // State Sửa / Xóa bình luận
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editError, setEditError] = useState("");
  const [savingEditId, setSavingEditId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isStaff =
    currentUser?.role === "ADMIN" || currentUser?.role === "EDITOR";
  const loginHref = `/login?redirect=${encodeURIComponent(`/post/${postSlug}`)}`;

  // 1. Thả / bỏ dấu chân mèo
  const handleToggleLike = async () => {
    setLikeNotice("");

    if (!currentUser) {
      setLikeNotice("Hãy đăng nhập để để lại dấu chân mèo cho bài viết này nhé.");
      return;
    }

    if (isLiking) return;
    setIsLiking(true);

    // Cập nhật mượt trước (Optimistic UI)
    const prevLiked = liked;
    const prevCount = likeCount;
    setLiked(!prevLiked);
    setLikeCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);
    playChime(prevLiked ? 1 : 4);

    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setLiked(prevLiked);
        setLikeCount(prevCount);
        setLikeNotice(data.error || "Không thể cập nhật tương tác lúc này.");
        return;
      }

      setLiked(Boolean(data.liked));
      setLikeCount(Number(data.likeCount) || 0);
    } catch {
      setLiked(prevLiked);
      setLikeCount(prevCount);
      setLikeNotice("Lỗi kết nối máy chủ. Bạn thử lại sau nhé.");
    } finally {
      setIsLiking(false);
    }
  };

  // 2. Đăng bình luận mới
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || isSubmitting) return;

    const trimmed = newContent.trim();
    if (trimmed.length < 2) {
      setCommentError("Bình luận quá ngắn (tối thiểu 2 ký tự).");
      return;
    }

    setIsSubmitting(true);
    setCommentError("");

    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setCommentError(data.error || "Không thể gửi bình luận lúc này.");
        return;
      }

      playChime(3);
      setComments((prev) => [data.comment, ...prev]);
      setNewContent("");
    } catch {
      setCommentError("Lỗi kết nối máy chủ khi gửi bình luận.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3. Lưu chỉnh sửa bình luận (chính chủ)
  const handleSaveEdit = async (commentId: string) => {
    const trimmed = editContent.trim();
    if (trimmed.length < 2) {
      setEditError("Bình luận quá ngắn (tối thiểu 2 ký tự).");
      return;
    }

    setSavingEditId(commentId);
    setEditError("");

    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setEditError(data.error || "Không thể cập nhật bình luận.");
        return;
      }

      playChime(2);
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? data.comment : c))
      );
      setEditingId(null);
      setEditContent("");
    } catch {
      setEditError("Lỗi kết nối máy chủ.");
    } finally {
      setSavingEditId(null);
    }
  };

  // 4. Xóa bình luận (chính chủ hoặc Admin/Editor kiểm duyệt)
  const handleDeleteComment = async (
    comment: PostCommentItem,
    isModeration: boolean
  ) => {
    const promptMsg = isModeration
      ? `Xóa bình luận của "${
          comment.user.displayName || comment.user.name
        }" theo quyền kiểm duyệt? Thao tác này sẽ được ghi vào Nhật ký hoạt động.`
      : "Bạn có chắc muốn xóa bình luận này không?";

    if (!confirm(promptMsg)) return;

    setDeletingId(comment.id);

    try {
      const res = await fetch(`/api/comments/${comment.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setCommentError(data.error || "Không thể xóa bình luận.");
        return;
      }

      playChime(1);
      setComments((prev) => prev.filter((c) => c.id !== comment.id));
      if (editingId === comment.id) {
        setEditingId(null);
        setEditContent("");
      }
    } catch {
      setCommentError("Lỗi kết nối máy chủ khi xóa bình luận.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      className="relative z-10 mx-auto mt-12 max-w-3xl px-3.5 sm:px-6"
      aria-label="Tương tác và bình luận bài viết"
    >
      <div
        className="rounded-[2rem] p-5 backdrop-blur-xl sm:p-8"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-hairline)",
          boxShadow: "var(--shadow-elevated)",
        }}
      >
        {/* 1. THANH TƯƠNG TÁC DẤU CHÂN MÈO & ĐẾM BÌNH LUẬN */}
        <div
          className="flex flex-col items-start justify-between gap-4 border-b pb-6 sm:flex-row sm:items-center"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleToggleLike}
              disabled={isLiking}
              aria-pressed={liked}
              className={`group inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-all active:scale-95 disabled:opacity-60 ${
                liked ? "btn-gold" : ""
              }`}
              style={
                liked
                  ? undefined
                  : {
                      background: "var(--accent-soft)",
                      border: "1px solid var(--border-strong)",
                      color: "var(--accent-ink)",
                    }
              }
            >
              <span
                className={`transition-transform duration-300 ${
                  liked ? "scale-110" : "group-hover:scale-110"
                }`}
              >
                <CatPawIcon filled={liked} />
              </span>
              <span>
                {liked ? "Đã để lại dấu chân" : "Để lại dấu chân mèo"}
              </span>
              <span
                className="ml-1 rounded-full px-2 py-0.5 font-mono text-xs font-bold"
                style={
                  liked
                    ? { background: "rgba(19, 31, 58, 0.16)", color: "#131F3A" }
                    : {
                        background: "var(--surface-card)",
                        color: "var(--text-primary)",
                      }
                }
              >
                {likeCount}
              </span>
            </button>
          </div>

          <span
            className="text-xs font-medium uppercase tracking-[0.2em]"
            style={{ color: "var(--text-muted)" }}
          >
            ✦ {comments.length} lời nhắn
          </span>
        </div>

        {/* Nhắc đăng nhập nhẹ nếu khách bấm dấu chân mèo */}
        {likeNotice && (
          <div
            className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3 text-xs"
            style={{
              background: "var(--accent-soft)",
              border: "1px solid var(--border-strong)",
              color: "var(--accent-ink)",
            }}
          >
            <span>{likeNotice}</span>
            {!currentUser && (
              <Link
                href={loginHref}
                className="font-semibold underline underline-offset-4"
              >
                Đăng nhập ngay →
              </Link>
            )}
          </div>
        )}

        {/* 2. FORM GỬI BÌNH LUẬN */}
        <div className="mt-7">
          <h2
            className="font-serif text-2xl font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Góc <span className="gold-shimmer-text">Trò Chuyện</span>
          </h2>
          <p
            className="mt-1 text-xs font-light"
            style={{ color: "var(--text-muted)" }}
          >
            Gửi lại vài dòng cảm nhận dịu dàng sau khi đọc xong trang viết này.
          </p>

          {currentUser ? (
            <form onSubmit={handleSubmitComment} className="mt-4 space-y-3">
              <div className="relative">
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={newContent}
                  onChange={(e) => {
                    setNewContent(e.target.value);
                    if (commentError) setCommentError("");
                  }}
                  placeholder={`Viết đôi lời với tên ${
                    currentUser.displayName || currentUser.name
                  }...`}
                  className="w-full resize-none rounded-2xl px-4 py-3 text-sm leading-relaxed outline-none transition-colors focus:border-[var(--gold-primary)]"
                  style={{
                    background: "var(--surface-input)",
                    border: "1px solid var(--border-hairline)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              {commentError && (
                <p
                  role="alert"
                  className="rounded-xl px-3.5 py-2.5 text-xs font-medium text-rose-400"
                  style={{
                    background: "rgba(244, 63, 94, 0.12)",
                    border: "1px solid rgba(244, 63, 94, 0.35)",
                  }}
                >
                  {commentError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  className="font-mono text-[11px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  {newContent.trim().length} / 1000 ký tự
                </span>
                <button
                  type="submit"
                  disabled={isSubmitting || newContent.trim().length < 2}
                  className="btn-gold min-h-[42px] cursor-pointer rounded-full px-6 py-2 text-xs font-semibold uppercase tracking-[0.16em] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Đang gửi..." : "✦ Gửi bình luận"}
                </button>
              </div>
            </form>
          ) : (
            <div
              className="mt-4 flex flex-col items-center justify-between gap-4 rounded-2xl p-5 text-center sm:flex-row sm:text-left"
              style={{
                background: "var(--surface-input)",
                border: "1px dashed var(--border-strong)",
              }}
            >
              <div>
                <p
                  className="text-sm font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Đăng nhập để để lại dấu chân mèo & bình luận
                </p>
                <p
                  className="mt-0.5 text-xs font-light"
                  style={{ color: "var(--text-muted)" }}
                >
                  Sau khi đăng nhập, bạn sẽ được đưa quay lại ngay trang bài viết này.
                </p>
              </div>
              <Link
                href={loginHref}
                className="btn-gold inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-full px-6 text-xs font-semibold uppercase tracking-wider"
              >
                Đăng nhập
              </Link>
            </div>
          )}
        </div>

        {/* 3. DANH SÁCH BÌNH LUẬN */}
        <div className="mt-8 space-y-4">
          {comments.length === 0 ? (
            <div
              className="rounded-2xl px-5 py-8 text-center font-serif text-base italic"
              style={{
                background: "var(--surface-input)",
                border: "1px solid var(--border-hairline)",
                color: "var(--text-muted)",
              }}
            >
              Chưa có lời nhắn nào — hãy là người đầu tiên để lại dấu chân trên trang viết này nhé.
            </div>
          ) : (
            comments.map((comment) => {
              const authorLabel =
                comment.user.displayName || comment.user.name || "Độc giả";
              const isOwner = currentUser?.id === comment.user.id;
              const canModerateDelete = !isOwner && isStaff;
              const isEditing = editingId === comment.id;

              return (
                <div
                  key={comment.id}
                  className="rounded-2xl p-4 sm:p-5"
                  style={{
                    background: "var(--surface-input)",
                    border: "1px solid var(--border-hairline)",
                  }}
                >
                  {/* Header bình luận */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold"
                        style={{
                          background: "var(--accent-soft)",
                          border: "1px solid var(--border-strong)",
                          color: "var(--accent-ink)",
                        }}
                      >
                        {comment.user.avatar ? (
                          <img
                            src={comment.user.avatar}
                            alt={authorLabel}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          authorLabel.charAt(0).toUpperCase()
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="truncate text-sm font-semibold"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {authorLabel}
                          </span>
                          {(comment.user.role === "ADMIN" ||
                            comment.user.role === "EDITOR") && (
                            <span
                              className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                              style={{
                                background: "var(--accent-soft)",
                                border: "1px solid var(--border-strong)",
                                color: "var(--accent-ink)",
                              }}
                            >
                              {comment.user.role === "ADMIN"
                                ? "Quản trị"
                                : "Biên tập"}
                            </span>
                          )}
                        </div>
                        <p
                          className="text-[11px]"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {formatCommentTime(comment.createdAt)}
                          {comment.isEdited && (
                            <span className="ml-1.5 italic">(đã chỉnh sửa)</span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Nút Sửa / Xóa */}
                    {(isOwner || canModerateDelete) && !isEditing && (
                      <div className="flex shrink-0 items-center gap-1.5">
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(comment.id);
                              setEditContent(comment.content);
                              setEditError("");
                            }}
                            className="cursor-pointer rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-opacity hover:opacity-80"
                            style={{
                              background: "var(--accent-soft)",
                              color: "var(--accent-ink)",
                            }}
                          >
                            Sửa
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={deletingId === comment.id}
                          onClick={() =>
                            handleDeleteComment(comment, canModerateDelete)
                          }
                          className="cursor-pointer rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-rose-400 transition-colors hover:bg-rose-500/15 disabled:opacity-50"
                          style={{
                            background: "rgba(244, 63, 94, 0.1)",
                          }}
                        >
                          {deletingId === comment.id
                            ? "..."
                            : canModerateDelete
                              ? "Xóa (Kiểm duyệt)"
                              : "Xóa"}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Nội dung hoặc Form chỉnh sửa inline */}
                  {isEditing ? (
                    <div className="mt-3 space-y-2.5">
                      <textarea
                        rows={3}
                        maxLength={1000}
                        value={editContent}
                        onChange={(e) => {
                          setEditContent(e.target.value);
                          if (editError) setEditError("");
                        }}
                        className="w-full resize-none rounded-xl px-3.5 py-2.5 text-sm leading-relaxed outline-none"
                        style={{
                          background: "var(--surface-card)",
                          border: "1px solid var(--gold-primary)",
                          color: "var(--text-primary)",
                        }}
                      />
                      {editError && (
                        <p className="text-xs font-medium text-rose-400">
                          {editError}
                        </p>
                      )}
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setEditContent("");
                            setEditError("");
                          }}
                          className="cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium"
                          style={{
                            background: "var(--accent-soft)",
                            color: "var(--text-secondary)",
                          }}
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          disabled={savingEditId === comment.id}
                          onClick={() => handleSaveEdit(comment.id)}
                          className="btn-gold cursor-pointer rounded-full px-5 py-1.5 text-xs font-semibold disabled:opacity-50"
                        >
                          {savingEditId === comment.id
                            ? "Đang lưu..."
                            : "Lưu thay đổi"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p
                      className="mt-3 whitespace-pre-line break-words text-sm font-light leading-relaxed"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {comment.content}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}