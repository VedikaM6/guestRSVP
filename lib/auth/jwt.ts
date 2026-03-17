import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32) {
  console.warn("JWT_SECRET should be at least 32 characters for production.");
}

export interface JwtPayload {
  userId: string;
  weddingId: string;
  email: string;
}

const DEFAULT_EXPIRY = "7d";

export function signToken(payload: JwtPayload): string {
  if (!secret) throw new Error("JWT_SECRET is not set");
  return jwt.sign(payload, secret, { expiresIn: DEFAULT_EXPIRY });
}

export function verifyToken(token: string): JwtPayload {
  if (!secret) throw new Error("JWT_SECRET is not set");
  const decoded = jwt.verify(token, secret) as JwtPayload;
  return decoded;
}
