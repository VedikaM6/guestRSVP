import { NextRequest } from "next/server";
import { verifyToken, type JwtPayload } from "./jwt";

export interface Session {
  userId: string;
  weddingId: string;
  email: string;
}

/**
 * Get session from request (Authorization: Bearer <token> or cookie).
 * Returns null if missing or invalid.
 */
export function getSessionFromRequest(req: NextRequest): Session | null {
  const authHeader = req.headers.get("authorization");
  let token: string | null = null;

  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.slice(7);
  } else {
    token = req.cookies.get("token")?.value ?? null;
  }

  if (!token) return null;

  try {
    const payload = verifyToken(token) as JwtPayload;
    return {
      userId: payload.userId,
      weddingId: payload.weddingId,
      email: payload.email,
    };
  } catch {
    return null;
  }
}

/**
 * Require session; throws if not authenticated (caller should return 401).
 */
export function requireSession(req: NextRequest): Session {
  const session = getSessionFromRequest(req);
  if (!session) {
    const err = new Error("Unauthorized");
    (err as Error & { statusCode?: number }).statusCode = 401;
    throw err;
  }
  return session;
}
