import { NextRequest } from "next/server";
import { registerSchema } from "@/lib/utils/validation";
import { register } from "@/services/auth.service";
import {
  successResponse,
  errorResponse,
  handleValidationError,
} from "@/lib/utils/api";
import { ZodError } from "zod";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return handleValidationError(parsed.error) ?? errorResponse("Validation failed", 400);
    }
    const result = await register(parsed.data);
    return successResponse(
      { user: result.user, token: result.token },
      "Registration successful",
      201
    );
  } catch (err) {
    const e = err as Error & { code?: string };
    if (e.code === "EMAIL_EXISTS") {
      return errorResponse("An account with this email already exists.", 409);
    }
    return errorResponse("Registration failed. Please try again.", 500);
  }
}
