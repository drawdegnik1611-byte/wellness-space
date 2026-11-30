"use client";

import { useMemo, useState } from "react";

export interface ActivityLogItem {
  id: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetId: string | null;
  detail: string;
  createdAt: string;
}

const ACTION_META: Record<
  string,
  { label: string; bg: string; border: string; color: string }
> = {
  ORDER_STATUS: {
    label: "Đơn hàng",
    bg: "rgba(56, 189, 248, 0.14)",
    border: "rgba(56, 189, 248, 0.45)",
    color: "#38BDF8",
  },
  PRODUCT_RESTOCK: {
    label: "Nhập kho",
    bg: "rgba(16, 185, 129, 0.14)",
    border: "rgba(16, 185, 129, 0.45)",
    color: "#34D399",
  },
  PRODUCT_MANAGE: {
    label: "Tủ sách",
    bg: "rgba(167, 139, 250, 0.14)",
    border: "rgba(167, 139, 250, 0.45)",
    color: "#C4B5FD",
  },
  USER_ROLE: {
    label: "Phân quyền",
    bg: "rgba(232, 195, 106, 0.16)",
    border: "rgba(232, 195, 106, 0.55)",
    color: "#E8C36A",
  },
  VOUCHER_MANAGE: {
    label: "Voucher",
    bg: "rgba(244, 63, 94, 0.14)",
    border: "rgba(244, 63, 94, 0.4)",
    color: "#FB7185",
  },
};

export default function ActivityLogTable({
  logs,
}: {
  logs: ActivityLogItem[];
}) {
  const [actionFilter, setActionFilter] = useState<string>("ALL");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "EDITOR" | "ADMIN">("ALL");
  const [search, setSearch] = useState("");

  const filteredLogs = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return logs.filter((log) => {
      const matchAction =
        actionFilter === "ALL" || log.action === actionFilter;
      const matchRole = roleFilter === "ALL" || log.actorRole === roleFilter;
      const matchSearch =
        !keyword ||
        log.actorName.toLowerCase().includes(keyword) ||
        log.actorEmail.toLowerCase().includes(keyword) ||
        log.detail.toLowerCase().includes(keyword) ||
        (log.targetId || "").toLowerCase().includes(keyword);

      return matchAction && matchRole && matchSearch;
    });
  }, [logs, actionFilter, roleFilter, search]);

  return (
    <div className="space-y-6">
      {/* Thanh bộ lọc */}
      <div
        className="flex flex-col gap-4 rounded-3xl p-4 lg:flex-row lg:items-center lg:justify-between"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "ALL", label: "Tất cả" },
              { key: "ORDER_STATUS", label: "Đơn hàng" },
              { key: "PRODUCT_RESTOCK", label: "Nhập kho" },
              { key: "PRODUCT_MANAGE", label: "Tủ sách" },
              { key: "VOUCHER_MANAGE", label: "Voucher" },
              { key: "USER_ROLE", label: "Phân quyền" },
            ] as const
          ).map((tab) => {
            const active = actionFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActionFilter(tab.key)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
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
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <select
              aria-label="Lọc theo vai trò"
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(e.target.value as "ALL" | "EDITOR" | "ADMIN")
              }
              className="w-full cursor-pointer appearance-none rounded-full py-2 pl-4 pr-9 text-xs font-semibold outline-none sm:w-40"
            >
              <option value="ALL">Mọi vai trò</option>
              <option value="EDITOR">Chỉ Editor</option>
              <option value="ADMIN">Chỉ Admin</option>
            </select>
            <svg
              className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
              style={{ color: "var(--accent-ink)" }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm người thao tác, nội dung..."
            className="w-full rounded-full px-4 py-2 text-sm outline-none sm:w-64"
          />
        </div>
      </div>

      {/* Bảng nhật ký bất biến */}
      <div
        className="overflow-hidden rounded-3xl"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b text-[11px] font-semibold uppercase tracking-[0.18em]">
                <th className="w-[1%] whitespace-nowrap px-5 py-4">Thời gian</th>
                <th className="w-[1%] whitespace-nowrap px-5 py-4">Người thực hiện</th>
                <th className="w-[1%] whitespace-nowrap px-5 py-4 text-center">Nhóm</th>
                <th className="px-5 py-4">Chi tiết thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-12 text-center font-serif italic"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Chưa có bản ghi nhật ký nào khớp bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const meta = ACTION_META[log.action] || {
                    label: log.action,
                    bg: "var(--accent-soft)",
                    border: "var(--border-hairline)",
                    color: "var(--accent-ink)",
                  };

                  return (
                    <tr key={log.id} className="border-b last:border-0">
                      <td
                        className="w-[1%] whitespace-nowrap px-5 py-3.5 font-mono text-xs"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {new Date(log.createdAt).toLocaleString("vi-VN", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>

                      <td className="w-[1%] whitespace-nowrap px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span
                            className="font-semibold"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {log.actorName}
                          </span>
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
                            style={
                              log.actorRole === "ADMIN"
                                ? {
                                    background: "rgba(232, 195, 106, 0.16)",
                                    color: "#E8C36A",
                                  }
                                : {
                                    background: "rgba(167, 139, 250, 0.16)",
                                    color: "#C4B5FD",
                                  }
                            }
                          >
                            {log.actorRole}
                          </span>
                        </div>
                        <p
                          className="text-[11px]"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {log.actorEmail}
                        </p>
                      </td>

                      <td className="w-[1%] whitespace-nowrap px-5 py-3.5 text-center">
                        <span
                          className="inline-block rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
                          style={{
                            background: meta.bg,
                            border: `1px solid ${meta.border}`,
                            color: meta.color,
                          }}
                        >
                          {meta.label}
                        </span>
                      </td>

                      <td
                        className="px-5 py-3.5 text-sm leading-relaxed"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {log.detail}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}