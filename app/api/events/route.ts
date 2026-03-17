import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { getEvents, createEvent } from "@/services/event.service";
import { eventCreateSchema } from "@/lib/utils/validation";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  handleValidationError,
} from "@/lib/utils/api";

export async function GET(req: NextRequest) {
  try {
    const session = requireSession(req);
    const events = await getEvents(session.weddingId);
    return successResponse(events);
  } catch {
    return unauthorizedResponse();
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = requireSession(req);
    const body = await req.json();
    const parsed = eventCreateSchema.safeParse(body);
    if (!parsed.success) {
      return handleValidationError(parsed.error) ?? errorResponse("Validation failed", 400);
    }
    const event = await createEvent(session.weddingId, parsed.data);
    return successResponse(event, "Event created", 201);
  } catch (err) {
    if ((err as Error & { statusCode?: number }).statusCode === 401)
      return unauthorizedResponse();
    return errorResponse("Failed to create event", 500);
  }
}
