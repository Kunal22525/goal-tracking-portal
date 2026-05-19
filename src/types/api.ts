import type { ActionErrorCode } from "@/lib/errors";
import type { AppRole } from "@/lib/constants";

export type { ActionResult } from "@/lib/errors";

export interface SessionUser {
  id: string;
  authId: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: AppRole;
  roleId: string;
  roleName: string;
  organizationId: string;
  organizationName: string;
  departmentId: string | null;
  managerId: string | null;
}

export interface ApiError {
  code: ActionErrorCode;
  message: string;
  field?: string;
}
