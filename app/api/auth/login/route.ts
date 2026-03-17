import { NextRequest } from "next/server";
import { loginSchema } from "@/lib/utils/validation";
import { login } from "@/services/auth.service";
import {
  successResponse,
  errorResponse,
  handleValidationError,
} from "@/lib/utils/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return handleValidationError(parsed.error) ?? errorResponse("Validation failed", 400);
    }
    const result = await login(parsed.data);
    const res = successResponse(
      { user: result.user, token: result.token },
      "Login successful"
    );
    // Set httpOnly cookie for token (optional; client can also use header)
    res.cookies.set("token", result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });
    return res;
  } catch (err) {
    const e = err as Error & { code?: string };
    if (e.code === "INVALID_CREDENTIALS") {
      return errorResponse("Invalid email or password.", 401);
    }
    return errorResponse("Login failed. Please try again.", 500);
  }
}
