"use client";

import { createContext, useContext } from "react";
import type { UserRole } from "@/lib/auth";

interface AdminRoleContextValue {
  role: UserRole;
  isAdmin: boolean;
  isEditor: boolean;
}

const AdminRoleContext = createContext<AdminRoleContextValue>({
  role: "USER",
  isAdmin: false,
  isEditor: false,
});

export function AdminRoleProvider({
  role,
  children,
}: {
  role: UserRole;
  children: React.ReactNode;
}) {
  return (
    <AdminRoleContext.Provider
      value={{
        role,
        isAdmin: role === "ADMIN",
        isEditor: role === "EDITOR",
      }}
    >
      {children}
    </AdminRoleContext.Provider>
  );
}

export function useAdminRole() {
  return useContext(AdminRoleContext);
}

/**
 * Bọc bất kỳ nút bấm, cột bảng hay ô nhập liệu nào chỉ dành cho ADMIN.
 * Với EDITOR, phần nội dung bên trong sẽ không được render ra trang.
 */
export function AdminOnly({
  children,
  fallback = null,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { isAdmin } = useAdminRole();
  return isAdmin ? <>{children}</> : <>{fallback}</>;
}