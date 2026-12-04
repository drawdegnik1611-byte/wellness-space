import prisma from "@/lib/prisma";
import type { AuthUser } from "@/lib/auth";

export type AuditAction =
  | "ORDER_STATUS"
  | "PRODUCT_RESTOCK"
  | "PRODUCT_MANAGE"
  | "USER_ROLE"
  | "VOUCHER_MANAGE"
  | "COMMENT_MODERATE";

interface LogActivityInput {
  actor: Pick<AuthUser, "id" | "name" | "displayName" | "email" | "role">;
  action: AuditAction;
  targetId?: string | null;
  detail: string;
}

export async function logActivity({
  actor,
  action,
  targetId = null,
  detail,
}: LogActivityInput) {
  try {
    await prisma.activityLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.displayName || actor.name,
        actorEmail: actor.email,
        actorRole: actor.role,
        action,
        targetId,
        detail,
      },
    });
  } catch (error) {
    console.error("⚠️ Lỗi ghi ActivityLog:", error);
  }
}