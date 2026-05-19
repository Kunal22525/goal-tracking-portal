export type ActionErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  constructor(
    public readonly code: ActionErrorCode,
    message: string,
    public readonly field?: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: { code: ActionErrorCode; message: string; field?: string } };

export function ok<T>(data: T): ActionResult<T> {
  return { success: true, data };
}

export function fail(
  code: ActionErrorCode,
  message: string,
  field?: string,
): ActionResult<never> {
  return { success: false, error: { code, message, field } };
}

export function fromError(error: unknown): ActionResult<never> {
  if (error instanceof AppError) {
    return fail(error.code, error.message, error.field);
  }
  console.error(error);
  return fail("INTERNAL_ERROR", "An unexpected error occurred.");
}
