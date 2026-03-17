import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function successResponse<T>(data: T, message?: string, status = 200) {
  return NextResponse.json(
    { data, ...(message && { message }) },
    { status }
  );
}

export function errorResponse(
  message: string,
  status = 400,
  errorCode?: string
) {
  return NextResponse.json(
    { error: errorCode ?? "ERROR", message },
    { status }
  );
}

export function unauthorizedResponse(message = "Unauthorized") {
  return errorResponse(message, 401, "UNAUTHORIZED");
}

export function forbiddenResponse(message = "Forbidden") {
  return errorResponse(message, 403, "FORBIDDEN");
}

export function notFoundResponse(message = "Not found") {
  return errorResponse(message, 404, "NOT_FOUND");
}

export function conflictResponse(message: string) {
  return errorResponse(message, 409, "CONFLICT");
}

/**
 * Handle Zod validation errors and return user-friendly message.
 * Do not expose internal error details.
 */
export function handleValidationError(err: unknown): NextResponse | null {
  if (err instanceof ZodError) {
    const first = err.errors[0];
    const message = first?.message ?? "Validation failed";
    return errorResponse(message, 400, "VALIDATION_ERROR");
  }
  return null;
}
