import { prisma } from "@/lib/db/prisma";
import type { FamilyCreateInput, FamilyUpdateInput } from "@/lib/utils/validation";

export async function getFamilies(weddingId: string) {
  return prisma.family.findMany({
    where: { weddingId },
    include: {
      guests: true,
    },
    orderBy: { name: "asc" },
  });
}

export async function getFamilyById(id: string, weddingId: string) {
  return prisma.family.findFirst({
    where: { id, weddingId },
    include: { guests: true },
  });
}

export async function createFamily(weddingId: string, input: FamilyCreateInput) {
  return prisma.family.create({
    data: {
      weddingId,
      name: input.name,
    },
  });
}

export async function updateFamily(
  id: string,
  weddingId: string,
  input: FamilyUpdateInput
) {
  const existing = await prisma.family.findFirst({
    where: { id, weddingId },
    include: { guests: true },
  });
  if (!existing) return null;

  return prisma.family.update({
    where: { id },
    data: {
      ...(input.name != null && { name: input.name }),
    },
  });
}

/** Ensure family has at least one POC; throw if not. */
export async function ensureFamilyHasPoc(familyId: string): Promise<boolean> {
  const count = await prisma.guest.count({
    where: { familyId, isPoc: true },
  });
  if (count === 0) {
    const err = new Error("Family must have at least one point of contact (POC).");
    (err as Error & { code?: string }).code = "NO_POC";
    throw err;
  }
  return true;
}

export async function deleteFamily(id: string, weddingId: string) {
  const existing = await prisma.family.findFirst({
    where: { id, weddingId },
  });
  if (!existing) return null;
  await prisma.guest.deleteMany({ where: { familyId: id } });
  await prisma.family.delete({ where: { id } });
  return existing;
}
