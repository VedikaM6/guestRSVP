import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { updateRsvp } from "@/services/rsvp.service";
import { rsvpUpdateSchema } from "@/lib/utils/validation";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  notFoundResponse,
  handleValidationError,
} from "@/lib/utils/api";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ invitationId: string }> }
) {
  try {
    const session = requireSession(req);
    const { invitationId } = await params;
    const body = await req.json();
    const parsed = rsvpUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return handleValidationError(parsed.error) ?? errorResponse("Validation failed", 400);
    }
    const payload = parsed.data;
    const invitation = await updateRsvp(
      invitationId,
      session.weddingId,
      {
        rsvp_status: payload.rsvp_status,
        rsvp_count: payload.rsvp_count,
      }
    );
    if (!invitation) return notFoundResponse("Invitation not found");
    return successResponse(invitation, "RSVP updated");
  } catch (err) {
    const e = err as Error & { code?: string; statusCode?: number };
    if (e.statusCode === 401) return unauthorizedResponse();
    if (e.code === "NO_POC" || e.code === "MISSING_COUNT" || e.code === "INVALID_COUNT")
      return errorResponse(e.message, 400);
    return errorResponse("Failed to update RSVP", 500);
  }
}
