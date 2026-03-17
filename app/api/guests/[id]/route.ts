import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import {
  getGuestById,
  updateGuest,
  deleteGuest,
} from "@/services/guest.service";
import { guestUpdateSchema } from "@/lib/utils/validation";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  notFoundResponse,
  handleValidationError,
  conflictResponse,
} from "@/lib/utils/api";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = requireSession(req);
    const { id } = await params;
    const guest = await getGuestById(id, session.weddingId);
    if (!guest) return notFoundResponse("Guest not found");
    return successResponse(guest);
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
    const parsed = guestUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return handleValidationError(parsed.error) ?? errorResponse("Validation failed", 400);
    }
    const guest = await updateGuest(id, session.weddingId, parsed.data);
    if (!guest) return notFoundResponse("Guest not found");
    return successResponse(guest, "Guest updated");
  } catch (err) {
    const e = err as Error & { code?: string; statusCode?: number };
    if (e.statusCode === 401) return unauthorizedResponse();
    if (e.code === "DUPLICATE_EMAIL" || e.code === "DUPLICATE_PHONE")
      return conflictResponse(e.message);
    if (e.code === "NO_POC") return errorResponse(e.message, 400);
    return errorResponse("Failed to update guest", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = requireSession(req);
    const { id } = await params;
    const guest = await deleteGuest(id, session.weddingId);
    if (!guest) return notFoundResponse("Guest not found");
    return successResponse({ id: guest.id }, "Guest deleted");
  } catch (err) {
    if ((err as Error & { statusCode?: number }).statusCode === 401)
      return unauthorizedResponse();
    return errorResponse("Failed to delete guest", 500);
  }
}
