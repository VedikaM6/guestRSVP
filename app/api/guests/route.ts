import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { getGuests, createGuest } from "@/services/guest.service";
import { guestCreateSchema } from "@/lib/utils/validation";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  handleValidationError,
  conflictResponse,
} from "@/lib/utils/api";

export async function GET(req: NextRequest) {
  try {
    const session = requireSession(req);
    const guests = await getGuests(session.weddingId);
    return successResponse(guests);
  } catch {
    return unauthorizedResponse();
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = requireSession(req);
    const body = await req.json();
    const parsed = guestCreateSchema.safeParse(body);
    if (!parsed.success) {
      return handleValidationError(parsed.error) ?? errorResponse("Validation failed", 400);
    }
    const guest = await createGuest(session.weddingId, parsed.data);
    return successResponse(guest, "Guest created", 201);
  } catch (err) {
    const e = err as Error & { code?: string; statusCode?: number };
    if (e.statusCode === 401) return unauthorizedResponse();
    if (e.code === "DUPLICATE_EMAIL" || e.code === "DUPLICATE_PHONE")
      return conflictResponse(e.message);
    if (e.code === "NO_POC") return errorResponse(e.message, 400);
    return errorResponse("Failed to create guest", 500);
  }
}
