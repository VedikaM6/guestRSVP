import { prisma } from "@/lib/db/prisma";
import { hashPassword, signToken } from "@/lib/auth";
import type { RegisterInput, LoginInput } from "@/lib/utils/validation";

export interface AuthResult {
  user: { id: string; name: string; email: string; weddingId: string };
  token: string;
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    const err = new Error("An account with this email already exists.");
    (err as Error & { code?: string }).code = "EMAIL_EXISTS";
    throw err;
  }

  const passwordHash = await hashPassword(input.password);
  const wedding = await prisma.wedding.create({
    data: { coupleName: input.coupleName },
  });
  const user = await prisma.user.create({
    data: {
      weddingId: wedding.id,
      name: input.name,
      email: input.email,
      passwordHash,
    },
  });

  const token = signToken({
    userId: user.id,
    weddingId: user.weddingId,
    email: user.email,
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      weddingId: user.weddingId,
    },
    token,
  };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });
  if (!user) {
    const err = new Error("Invalid email or password.");
    (err as Error & { code?: string }).code = "INVALID_CREDENTIALS";
    throw err;
  }

  const { comparePassword } = await import("@/lib/auth");
  const valid = await comparePassword(input.password, user.passwordHash);
  if (!valid) {
    const err = new Error("Invalid email or password.");
    (err as Error & { code?: string }).code = "INVALID_CREDENTIALS";
    throw err;
  }

  const token = signToken({
    userId: user.id,
    weddingId: user.weddingId,
    email: user.email,
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      weddingId: user.weddingId,
    },
    token,
  };
}
