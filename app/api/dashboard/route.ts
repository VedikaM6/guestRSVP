import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { getDashboardMetrics } from "@/services/dashboard.service";
import { successResponse, unauthorizedResponse } from "@/lib/utils/api";

export async function GET(req: NextRequest) {
  let session;
  try {
    session = requireSession(req);
  } catch {
    return unauthorizedResponse();
  }
  const data = await getDashboardMetrics(session.weddingId);
  return successResponse(data);
}
