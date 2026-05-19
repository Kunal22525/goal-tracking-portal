import type { User as SupabaseAuthUser } from "@supabase/supabase-js";
import { RoleCode } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const DEFAULT_ORG_SLUG = process.env.DEFAULT_ORGANIZATION_SLUG ?? "default";

export interface SyncProfileResult {
  userId: string;
  created: boolean;
}

/**
 * Ensures a Prisma User row exists for the Supabase Auth user.
 * Called after sign-in and from the auth webhook.
 */
export async function syncUserProfile(
  authUser: SupabaseAuthUser,
): Promise<SyncProfileResult | null> {
  if (!authUser.email) return null;

  const existing = await prisma.user.findFirst({
    where: { authId: authUser.id, deletedAt: null },
    select: { id: true },
  });

  if (existing) {
    return { userId: existing.id, created: false };
  }

  const organization = await prisma.organization.findFirst({
    where: { slug: DEFAULT_ORG_SLUG, deletedAt: null },
  });

  if (!organization) {
    console.error(
      `[syncUserProfile] Organization "${DEFAULT_ORG_SLUG}" not found. Run db seed.`,
    );
    return null;
  }

  const employeeRole = await prisma.role.findFirst({
    where: {
      organizationId: organization.id,
      code: RoleCode.EMPLOYEE,
      deletedAt: null,
    },
  });

  if (!employeeRole) {
    console.error("[syncUserProfile] EMPLOYEE role not found. Run db seed.");
    return null;
  }

  const fullName =
    authUser.user_metadata?.full_name ??
    authUser.user_metadata?.name ??
    authUser.email.split("@")[0];

  const user = await prisma.user.create({
    data: {
      authId: authUser.id,
      email: authUser.email,
      fullName: String(fullName),
      organizationId: organization.id,
      roleId: employeeRole.id,
    },
    select: { id: true },
  });

  return { userId: user.id, created: true };
}
