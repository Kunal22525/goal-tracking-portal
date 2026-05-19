import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { syncUserProfile } from "@/lib/auth/sync-profile";
import type { SessionUser } from "@/types/api";
import type { AppRole } from "@/lib/constants";
import { isDatabaseConfigured } from "@/lib/env/server";
import { isSupabaseConfigured } from "@/lib/env/client";

const userInclude = {
  role: { select: { code: true, name: true } },
  organization: { select: { id: true, name: true, slug: true } },
} as const;

/**
 * Resolves the authenticated Supabase user to an application SessionUser
 * (Prisma profile + role mapping).
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  if (!isSupabaseConfigured || !isDatabaseConfigured) {
    return null;
  }

  try {
    const supabase = await createClient();
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) return null;
    if (!isDatabaseConfigured) return null;

    let profile = await prisma.user.findFirst({
      where: { authId: authUser.id, deletedAt: null },
      include: userInclude,
    });

    if (!profile) {
      await syncUserProfile(authUser);
      profile = await prisma.user.findFirst({
        where: { authId: authUser.id, deletedAt: null },
        include: userInclude,
      });
    }

    if (!profile || !profile.isActive) return null;

    return {
      id: profile.id,
      authId: profile.authId,
      email: profile.email,
      fullName: profile.fullName,
      avatarUrl: profile.avatarUrl,
      role: profile.role.code as AppRole,
      roleId: profile.roleId,
      roleName: profile.role.name,
      organizationId: profile.organizationId,
      organizationName: profile.organization.name,
      departmentId: profile.departmentId,
      managerId: profile.managerId,
    };
  } catch (error) {
    console.error("[getCurrentUser]", error);
    return null;
  }
}
