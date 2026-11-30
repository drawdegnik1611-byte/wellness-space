import { cookies } from "next/headers";
import * as jose from "jose";
import prisma from "@/lib/prisma";

export type UserRole = "ADMIN" | "EDITOR" | "USER";

export interface AuthUser {
  id: string;
  name: string;
  displayName: string | null;
  email: string;
  role: UserRole;
  avatar: string | null;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return null;

    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || "fallback_secret"
    );
    const { payload } = await jose.jwtVerify(token, secret);
    const userId = (payload.id || payload.userId) as string | undefined;
    if (!userId) return null;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        displayName: true,
        email: true,
        role: true,
        avatar: true,
      },
    });

    if (!user) return null;

    const normalizedRole = user.role.toUpperCase() as UserRole;
    return {
      ...user,
      role: normalizedRole,
    };
  } catch {
    return null;
  }
}

export async function requireRole(
  allowedRoles: UserRole[]
): Promise<AuthUser | null> {
  const user = await getCurrentUser();
  if (!user || !allowedRoles.includes(user.role)) {
    return null;
  }
  return user;
}