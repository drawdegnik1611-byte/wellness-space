"use client";

import { useMemo, useState } from "react";
import { useCelestial } from "@/components/providers/CelestialProvider";

export interface AdminUserItem {
  id: string;
  name: string;
  displayName: string | null;
  email: string;
  role: string;
  avatar: string | null;
  createdAt: string;
  isOwner?: boolean;
}

interface UserTableProps {
  initialUsers: AdminUserItem[];
  currentAdminId: string;
}

const ROLE_META: Record<
  string,
  { label: string; bg: string; border: string; color: string }
> = {
  ADMIN: {
    label: "Admin",
    bg: "rgba(232, 195, 106, 0.16)",
    border: "rgba(232, 195, 106, 0.55)",
    color: "#E8C36A",
  },
  EDITOR: {
    label: "Editor",
    bg: "rgba(167, 139, 250, 0.16)",
    border: "rgba(167, 139, 250, 0.5)",
    color: "#C4B5FD",
  },
  USER: {
    label: "User",
    bg: "rgba(148, 163, 184, 0.14)",
    border: "rgba(148, 163, 184, 0.35)",
    color: "var(--text-secondary)",
  },
};

export default function UserTable({
  initialUsers,
  currentAdminId,
}: UserTableProps) {
  const { playChime } = useCelestial();

  const [users, setUsers] = useState<AdminUserItem[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<
    "ALL" | "ADMIN" | "EDITOR" | "USER"
  >("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // State cho Modal xác nhận Passcode khi nâng/hạ quyền ADMIN
  const [pendingChange, setPendingChange] = useState<{
    user: AdminUserItem;
    nextRole: string;
  } | null>(null);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [modalError, setModalError] = useState("");

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchRole = roleFilter === "ALL" || u.role === roleFilter;
      const matchSearch =
        !keyword ||
        u.name.toLowerCase().includes(keyword) ||
        (u.displayName || "").toLowerCase().includes(keyword) ||
        u.email.toLowerCase().includes(keyword);
      return matchRole && matchSearch;
    });
  }, [users, search, roleFilter]);

  const counts = useMemo(
    () => ({
      ALL: users.length,
      ADMIN: users.filter((u) => u.role === "ADMIN").length,
      EDITOR: users.filter((u) => u.role === "EDITOR").length,
      USER: users.filter((u) => u.role === "USER").length,
    }),
    [users]
  );

  const executeRoleChange = async (
    userId: string,
    nextRole: string,
    passcode?: string
  ) => {
    setUpdatingId(userId);
    setNotice(null);
    setModalError("");

    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: nextRole, passcode }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (pendingChange) {
          setModalError(data.error || "Mã Passcode không chính xác.");
        } else {
          setNotice({
            type: "error",
            text: data.error || "Không thể cập nhật quyền.",
          });
        }
        return;
      }

      playChime(4);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: data.user.role } : u))
      );
      setNotice({
        type: "success",
        text: `✦ Đã cập nhật quyền của ${
          data.user.displayName || data.user.name
        } thành ${data.user.role}.`,
      });
      setPendingChange(null);
      setPasscodeInput("");
    } catch {
      const errMsg = "Lỗi kết nối máy chủ khi phân quyền.";
      if (pendingChange) setModalError(errMsg);
      else setNotice({ type: "error", text: errMsg });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSelectRole = (user: AdminUserItem, nextRole: string) => {
    if (user.role === nextRole) return;

    // Nếu thao tác nâng lên ADMIN hoặc hạ quyền một ADMIN khác -> mở Modal nhập Passcode
    if (user.role === "ADMIN" || nextRole === "ADMIN") {
      setPendingChange({ user, nextRole });
      setPasscodeInput("");
      setModalError("");
      return;
    }

    // Đổi qua lại giữa USER <-> EDITOR không cần Passcode
    executeRoleChange(user.id, nextRole);
  };

  const handleConfirmPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingChange) return;
    if (!passcodeInput.trim()) {
      setModalError("Vui lòng nhập mã Passcode bảo mật.");
      return;
    }
    executeRoleChange(
      pendingChange.user.id,
      pendingChange.nextRole,
      passcodeInput.trim()
    );
  };

  return (
    <div className="space-y-6">
      {/* Thanh lọc vai trò + Tìm kiếm */}
      <div
        className="flex flex-col justify-between gap-4 rounded-3xl p-4 lg:flex-row lg:items-center"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "ADMIN", "EDITOR", "USER"] as const).map((tab) => {
            const active = roleFilter === tab;
            const labelMap = {
              ALL: "Tất cả",
              ADMIN: "Admin",
              EDITOR: "Editor",
              USER: "User",
            };
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setRoleFilter(tab)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-wider transition-all ${
                  active ? "btn-gold font-semibold" : "hover:opacity-90"
                }`}
                style={
                  active
                    ? undefined
                    : {
                        background: "var(--accent-soft)",
                        border: "1px solid var(--border-hairline)",
                        color: "var(--text-secondary)",
                      }
                }
              >
                {labelMap[tab]} ({counts[tab]})
              </button>
            );
          })}
        </div>

        <div className="w-full lg:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, bút danh hoặc email..."
            className="w-full rounded-full px-4 py-2 text-sm outline-none"
          />
        </div>
      </div>

      {/* Thông báo kết quả */}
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

      {/* Bảng thành viên */}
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
                <th className="px-6 py-4">Thành viên</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Ngày tham gia</th>
                <th className="px-6 py-4">Vai trò hiện tại</th>
                <th className="px-6 py-4 text-right">Phân quyền</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center font-serif italic"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Không tìm thấy thành viên nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isSelf = user.id === currentAdminId;
                  const isLocked = isSelf || Boolean(user.isOwner);
                  const meta = ROLE_META[user.role] || ROLE_META.USER;

                  return (
                    <tr key={user.id} className="border-b last:border-0">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold"
                            style={{
                              background: "var(--accent-soft)",
                              border: "1px solid var(--border-hairline)",
                              color: "var(--accent-ink)",
                            }}
                          >
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              (user.displayName || user.name || "U")
                                .charAt(0)
                                .toUpperCase()
                            )}
                          </div>
                          <div>
                            <p
                              className="font-semibold"
                              style={{ color: "var(--text-primary)" }}
                            >
                              {user.displayName || user.name}
                              {isSelf && (
                                <span
                                  className="ml-2 rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider"
                                  style={{
                                    background: "var(--accent-soft)",
                                    color: "var(--accent-ink)",
                                  }}
                                >
                                  Bạn
                                </span>
                              )}
                              {user.isOwner && (
                                <span
                                  className="ml-2 rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider"
                                  style={{
                                    background: "rgba(232, 195, 106, 0.2)",
                                    border: "1px solid rgba(232, 195, 106, 0.5)",
                                    color: "#E8C36A",
                                  }}
                                >
                                  Chủ sở hữu
                                </span>
                              )}
                            </p>
                            {user.displayName &&
                              user.displayName !== user.name && (
                                <p
                                  className="text-xs"
                                  style={{ color: "var(--text-muted)" }}
                                >
                                  Tên gốc: {user.name}
                                </p>
                              )}
                          </div>
                        </div>
                      </td>

                      <td
                        className="px-6 py-4 font-mono text-xs"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {user.email}
                      </td>

                      <td
                        className="px-6 py-4 text-xs"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className="inline-block rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
                          style={{
                            background: meta.bg,
                            border: `1px solid ${meta.border}`,
                            color: meta.color,
                          }}
                        >
                          {meta.label}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        {isLocked ? (
                          <span
                            className="text-xs italic"
                            style={{ color: "var(--text-muted)" }}
                          >
                            Đã bảo vệ
                          </span>
                        ) : (
                          <select
                            aria-label={`Phân quyền cho ${user.name}`}
                            value={user.role}
                            disabled={updatingId === user.id}
                            onChange={(e) =>
                              handleSelectRole(user, e.target.value)
                            }
                            className="cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold outline-none disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <option value="USER">USER</option>
                            <option value="EDITOR">EDITOR</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL XÁC NHẬN PASSCODE KHI THAY ĐỔI QUYỀN ADMIN */}
      {pendingChange && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          onClick={() => {
            if (!updatingId) setPendingChange(null);
          }}
        >
          <form
            onSubmit={handleConfirmPasscode}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[2rem] p-7 backdrop-blur-xl"
            style={{
              background: "var(--surface-glass-strong)",
              border: "1px solid var(--border-strong)",
              boxShadow: "var(--shadow-elevated)",
            }}
          >
            <span
              className="text-[11px] font-semibold uppercase tracking-[0.22em]"
              style={{ color: "var(--accent-ink)" }}
            >
              ✦ Xác thực bảo mật Admin
            </span>
            <h3
              className="mt-1.5 font-serif text-2xl font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Nhập mã Passcode
            </h3>
            <p
              className="mt-2 text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Bạn đang đổi quyền của{" "}
              <strong style={{ color: "var(--text-primary)" }}>
                {pendingChange.user.displayName || pendingChange.user.name}
              </strong>{" "}
              từ <strong>{pendingChange.user.role}</strong> sang{" "}
              <strong style={{ color: "var(--accent-ink)" }}>
                {pendingChange.nextRole}
              </strong>
              . Vui lòng nhập mã PIN bảo mật để xác nhận.
            </p>

            <input
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={8}
              placeholder="••••••"
              value={passcodeInput}
              onChange={(e) => {
                setPasscodeInput(e.target.value);
                if (modalError) setModalError("");
              }}
              className="mt-5 w-full rounded-2xl px-4 py-3 text-center font-mono text-xl tracking-[0.45em] outline-none"
            />

            {modalError && (
              <p className="mt-2.5 text-center text-xs font-medium text-rose-400">
                {modalError}
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={Boolean(updatingId)}
                onClick={() => setPendingChange(null)}
                className="cursor-pointer rounded-full px-5 py-2.5 text-xs font-medium uppercase tracking-wider"
                style={{
                  background: "var(--accent-soft)",
                  color: "var(--text-secondary)",
                }}
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={Boolean(updatingId)}
                className="btn-gold cursor-pointer rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-wider disabled:opacity-50"
              >
                {updatingId ? "Đang kiểm tra..." : "Xác nhận"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}