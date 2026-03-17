import { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { successResponse, unauthorizedResponse } from "@/lib/utils/api";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) return unauthorizedResponse();

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, weddingId: true },
  });
  if (!user) return unauthorizedResponse();

  return successResponse(user);
}
