import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { getInvitations, createInvitation } from "@/services/invitation.service";
import { invitationCreateSchema } from "@/lib/utils/validation";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  handleValidationError,
  conflictResponse,
  notFoundResponse,
} from "@/lib/utils/api";

export async function GET(req: NextRequest) {
  try {
    const session = requireSession(req);
    const eventId = req.nextUrl.searchParams.get("eventId") ?? undefined;
    const invitations = await getInvitations(session.weddingId, eventId);
    return successResponse(invitations);
  } catch {
    return unauthorizedResponse();
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = requireSession(req);
    const body = await req.json();
    const parsed = invitationCreateSchema.safeParse(body);
    if (!parsed.success) {
      return handleValidationError(parsed.error) ?? errorResponse("Validation failed", 400);
    }
    const invitation = await createInvitation(session.weddingId, parsed.data);
    return successResponse(invitation, "Invitation created", 201);
  } catch (err) {
    const e = err as Error & { code?: string };
    if ((err as Error & { statusCode?: number }).statusCode === 401)
      return unauthorizedResponse();
    if (e.code === "NOT_FOUND") return notFoundResponse(e.message);
    if (e.code === "DUPLICATE" || e.code === "INVALID_INVITATION")
      return conflictResponse(e.message);
    return errorResponse("Failed to create invitation", 500);
  }
}
