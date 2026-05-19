import { ROLES, type AppRole } from "@/lib/constants";
import type { SessionUser } from "@/types/api";

export const PERMISSIONS = {
  GOAL_CREATE: [ROLES.EMPLOYEE, ROLES.MANAGER, ROLES.ADMIN],
  GOAL_APPROVE: [ROLES.MANAGER, ROLES.ADMIN],
  GOAL_UNLOCK: [ROLES.ADMIN],
  AUDIT_READ: [ROLES.ADMIN],
  ORG_MANAGE: [ROLES.ADMIN],
  TEAM_VIEW: [ROLES.MANAGER, ROLES.ADMIN],
  ANALYTICS_ORG: [ROLES.ADMIN],
  ANALYTICS_TEAM: [ROLES.MANAGER, ROLES.ADMIN],
} as const;

export type Permission = keyof typeof PERMISSIONS;

export function hasPermission(user: SessionUser, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly AppRole[]).includes(user.role);
}

export function hasRole(user: SessionUser, ...roles: AppRole[]): boolean {
  return roles.includes(user.role);
}

/**
 * Managers can act on direct reports only (L1).
 */
export function isManagerOf(manager: SessionUser, reportManagerId: string | null): boolean {
  if (manager.role === ROLES.ADMIN) return true;
  if (manager.role !== ROLES.MANAGER) return false;
  return reportManagerId === manager.id;
}
