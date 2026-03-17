import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import {
  getInvitationById,
  updateInvitation,
  deleteInvitation,
} from "@/services/invitation.service";
import { invitationUpdateSchema } from "@/lib/utils/validation";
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
    const invitation = await getInvitationById(id, session.weddingId);
    if (!invitation) return notFoundResponse("Invitation not found");
    return successResponse(invitation);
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
    const parsed = invitationUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return handleValidationError(parsed.error) ?? errorResponse("Validation failed", 400);
    }
    const invitation = await updateInvitation(id, session.weddingId, parsed.data);
    if (!invitation) return notFoundResponse("Invitation not found");
    return successResponse(invitation, "Invitation updated");
  } catch (err) {
    const e = err as Error & { code?: string; statusCode?: number };
    if (e.statusCode === 401) return unauthorizedResponse();
    if (e.code === "RSVP_EXCEEDS_ALLOWED" || e.code === "INVALID_COUNT")
      return conflictResponse(e.message);
    return errorResponse("Failed to update invitation", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = requireSession(req);
    const { id } = await params;
    const invitation = await deleteInvitation(id, session.weddingId);
    if (!invitation) return notFoundResponse("Invitation not found");
    return successResponse({ id: invitation.id }, "Invitation deleted");
  } catch (err) {
    if ((err as Error & { statusCode?: number }).statusCode === 401)
      return unauthorizedResponse();
    return errorResponse("Failed to delete invitation", 500);
  }
}
