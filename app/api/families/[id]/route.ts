import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import {
  getFamilyById,
  updateFamily,
  deleteFamily,
} from "@/services/family.service";
import { familyUpdateSchema } from "@/lib/utils/validation";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  notFoundResponse,
  handleValidationError,
} from "@/lib/utils/api";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = requireSession(req);
    const { id } = await params;
    const family = await getFamilyById(id, session.weddingId);
    if (!family) return notFoundResponse("Family not found");
    return successResponse(family);
  } catch {
    return unauthorizedResponse();
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = requireSession(req);
    const { id } = await params;
    const body = await req.json();
    const parsed = familyUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return handleValidationError(parsed.error) ?? errorResponse("Validation failed", 400);
    }
    const family = await updateFamily(id, session.weddingId, parsed.data);
    if (!family) return notFoundResponse("Family not found");
    return successResponse(family, "Family updated");
  } catch (err) {
    if ((err as Error & { statusCode?: number }).statusCode === 401)
      return unauthorizedResponse();
    return errorResponse("Failed to update family", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = requireSession(req);
    const { id } = await params;
    const family = await deleteFamily(id, session.weddingId);
    if (!family) return notFoundResponse("Family not found");
    return successResponse({ id: family.id }, "Family deleted");
  } catch (err) {
    if ((err as Error & { statusCode?: number }).statusCode === 401)
      return unauthorizedResponse();
    return errorResponse("Failed to delete family", 500);
  }
}
