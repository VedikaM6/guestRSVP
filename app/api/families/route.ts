import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { getFamilies, createFamily } from "@/services/family.service";
import { familyCreateSchema } from "@/lib/utils/validation";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  handleValidationError,
} from "@/lib/utils/api";

export async function GET(req: NextRequest) {
  try {
    const session = requireSession(req);
    const families = await getFamilies(session.weddingId);
    return successResponse(families);
  } catch {
    return unauthorizedResponse();
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = requireSession(req);
    const body = await req.json();
    const parsed = familyCreateSchema.safeParse(body);
    if (!parsed.success) {
      return handleValidationError(parsed.error) ?? errorResponse("Validation failed", 400);
    }
    const family = await createFamily(session.weddingId, parsed.data);
    return successResponse(family, "Family created", 201);
  } catch (err) {
    if ((err as Error & { statusCode?: number }).statusCode === 401)
      return unauthorizedResponse();
    return errorResponse("Failed to create family", 500);
  }
}
