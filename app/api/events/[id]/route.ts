import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import {
  getEventById,
  updateEvent,
  deleteEvent,
} from "@/services/event.service";
import { eventUpdateSchema } from "@/lib/utils/validation";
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
    const event = await getEventById(id, session.weddingId);
    if (!event) return notFoundResponse("Event not found");
    return successResponse(event);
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
    const parsed = eventUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return handleValidationError(parsed.error) ?? errorResponse("Validation failed", 400);
    }
    const event = await updateEvent(id, session.weddingId, parsed.data);
    if (!event) return notFoundResponse("Event not found");
    return successResponse(event, "Event updated");
  } catch (err) {
    if ((err as Error & { statusCode?: number }).statusCode === 401)
      return unauthorizedResponse();
    return errorResponse("Failed to update event", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = requireSession(req);
    const { id } = await params;
    const event = await deleteEvent(id, session.weddingId);
    if (!event) return notFoundResponse("Event not found");
    return successResponse({ id: event.id }, "Event deleted");
  } catch (err) {
    if ((err as Error & { statusCode?: number }).statusCode === 401)
      return unauthorizedResponse();
    return errorResponse("Failed to delete event", 500);
  }
}
