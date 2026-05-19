import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { AppError } from "@/lib/errors";
import type { SessionUser } from "@/types/api";
import type { AppRole } from "@/lib/constants";
import { ROLES } from "@/lib/constants";

/**
 * Server-only guard — redirects to /login if unauthenticated.
 */
export async function requireAuth(redirectTo?: string): Promise<SessionUser> {
  const user = await getCurrentUser();

  if (!user) {
    const params = redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : "";
    redirect(`/login${params}`);
  }

  return user;
}

/**
 * Server-only guard — throws AppError if role is insufficient.
 */
export async function requireRole(
  allowedRoles: AppRole[],
  redirectTo?: string,
): Promise<SessionUser> {
  const user = await requireAuth(redirectTo);

  if (!allowedRoles.includes(user.role)) {
    throw new AppError("FORBIDDEN", "You do not have permission to access this resource.");
  }

  return user;
}

export async function requireManager(redirectTo?: string): Promise<SessionUser> {
  return requireRole([ROLES.MANAGER, ROLES.ADMIN], redirectTo);
}

export async function requireAdmin(redirectTo?: string): Promise<SessionUser> {
  return requireRole([ROLES.ADMIN], redirectTo);
}
