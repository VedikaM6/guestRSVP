import { prisma } from "@/lib/db/prisma";
import type { GuestCreateInput, GuestUpdateInput } from "@/lib/utils/validation";

export async function getGuests(weddingId: string) {
  return prisma.guest.findMany({
    where: { weddingId },
    include: { family: true },
    orderBy: [{ familyId: "asc" }, { name: "asc" }],
  });
}

export async function getGuestById(id: string, weddingId: string) {
  return prisma.guest.findFirst({
    where: { id, weddingId },
    include: { family: true },
  });
}

function normalizeEmail(email: string | null | undefined): string | null {
  if (email == null || email.trim() === "") return null;
  return email.trim().toLowerCase();
}

function normalizePhone(phone: string | null | undefined): string | null {
  if (phone == null || phone.trim() === "") return null;
  return phone.trim();
}

/** Check duplicate email/phone within same wedding (excluding guestId if updating). */
async function checkDuplicateContact(
  weddingId: string,
  email: string | null,
  phone: string | null,
  excludeGuestId?: string
) {
  if (email) {
    const existingByEmail = await prisma.guest.findFirst({
      where: {
        weddingId,
        email: { equals: email, mode: "insensitive" },
        ...(excludeGuestId && { id: { not: excludeGuestId } }),
      },
    });
    if (existingByEmail) {
      const err = new Error("A guest with this email already exists.");
      (err as Error & { code?: string }).code = "DUPLICATE_EMAIL";
      throw err;
    }
  }
  if (phone) {
    const existingByPhone = await prisma.guest.findFirst({
      where: {
        weddingId,
        phone,
        ...(excludeGuestId && { id: { not: excludeGuestId } }),
      },
    });
    if (existingByPhone) {
      const err = new Error("A guest with this phone number already exists.");
      (err as Error & { code?: string }).code = "DUPLICATE_PHONE";
      throw err;
    }
  }
}

export async function createGuest(weddingId: string, input: GuestCreateInput) {
  const email = normalizeEmail(input.email);
  const phone = normalizePhone(input.phone);
  await checkDuplicateContact(weddingId, email, phone);

  const familyId = input.familyId && input.familyId !== "" ? input.familyId : null;
  const guest = await prisma.guest.create({
    data: {
      weddingId,
      name: input.name,
      phone: phone ?? undefined,
      email: email ?? undefined,
      familyId,
      isPoc: input.isPoc ?? false,
    },
  });

  if (familyId && (input.isPoc ?? false)) {
    const { ensureFamilyHasPoc } = await import("./family.service");
    await ensureFamilyHasPoc(familyId);
  }

  return prisma.guest.findUnique({
    where: { id: guest.id },
    include: { family: true },
  });
}

export async function updateGuest(
  id: string,
  weddingId: string,
  input: GuestUpdateInput
) {
  const existing = await prisma.guest.findFirst({
    where: { id, weddingId },
  });
  if (!existing) return null;

  const email = input.email !== undefined ? normalizeEmail(input.email) : undefined;
  const phone = input.phone !== undefined ? normalizePhone(input.phone) : undefined;
  if (email !== undefined || phone !== undefined) {
    await checkDuplicateContact(
      weddingId,
      email ?? existing.email,
      phone ?? existing.phone,
      id
    );
  }

  const data: {
    name?: string;
    phone?: string | null;
    email?: string | null;
    familyId?: string | null;
    isPoc?: boolean;
  } = {};
  if (input.name != null) data.name = input.name;
  if (input.phone !== undefined) data.phone = input.phone;
  if (input.email !== undefined) data.email = input.email === "" ? null : input.email;
  if (input.familyId !== undefined) data.familyId = input.familyId || null;
  if (input.isPoc !== undefined) {
    if (existing.isPoc && input.isPoc === false && existing.familyId) {
      const otherPoc = await prisma.guest.count({
        where: {
          familyId: existing.familyId,
          isPoc: true,
          id: { not: id },
        },
      });
      if (otherPoc === 0) {
        const err = new Error("Family must have at least one point of contact (POC).");
        (err as Error & { code?: string }).code = "NO_POC";
        throw err;
      }
    }
    data.isPoc = input.isPoc;
  }

  const updated = await prisma.guest.update({
    where: { id },
    data,
    include: { family: true },
  });

  if (existing.familyId && (input.isPoc === true || (existing.isPoc && input.isPoc !== false))) {
    const { ensureFamilyHasPoc } = await import("./family.service");
    if (existing.familyId) await ensureFamilyHasPoc(existing.familyId);
  }
  if (updated.familyId && updated.isPoc) {
    const { ensureFamilyHasPoc } = await import("./family.service");
    await ensureFamilyHasPoc(updated.familyId);
  }

  return updated;
}

export async function deleteGuest(id: string, weddingId: string) {
  const existing = await prisma.guest.findFirst({
    where: { id, weddingId },
  });
  if (!existing) return null;
  await prisma.guest.delete({ where: { id } });
  return existing;
}
