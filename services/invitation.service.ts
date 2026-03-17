import { prisma } from "@/lib/db/prisma";
import type { InvitationCreateInput, InvitationUpdateInput } from "@/lib/utils/validation";

export async function getInvitations(weddingId: string, eventId?: string) {
  const where: { event: { weddingId: string }; eventId?: string } = {
    event: { weddingId },
  };
  if (eventId) where.eventId = eventId;

  return prisma.invitation.findMany({
    where,
    include: {
      event: { select: { id: true, name: true, date: true } },
      family: { select: { id: true, name: true } },
      guest: { select: { id: true, name: true, email: true } },
    },
    orderBy: [{ event: { date: "asc" } }, { id: "asc" }],
  });
}

export async function getInvitationById(id: string, weddingId: string) {
  return prisma.invitation.findFirst({
    where: { id, event: { weddingId } },
    include: {
      event: true,
      family: true,
      guest: true,
    },
  });
}

export async function createInvitation(weddingId: string, input: InvitationCreateInput) {
  const familyId = input.familyId && input.familyId !== "" ? input.familyId : null;
  const guestId = input.guestId && input.guestId !== "" ? input.guestId : null;
  if ((familyId && guestId) || (!familyId && !guestId)) {
    const err = new Error("Provide either familyId or guestId, not both.");
    (err as Error & { code?: string }).code = "INVALID_INVITATION";
    throw err;
  }

  const event = await prisma.event.findFirst({
    where: { id: input.eventId, weddingId },
  });
  if (!event) {
    const err = new Error("Event not found.");
    (err as Error & { code?: string }).code = "NOT_FOUND";
    throw err;
  }

  if (familyId) {
    const fam = await prisma.family.findFirst({
      where: { id: familyId, weddingId },
    });
    if (!fam) {
      const err = new Error("Family not found.");
      (err as Error & { code?: string }).code = "NOT_FOUND";
      throw err;
    }
    const existing = await prisma.invitation.findUnique({
      where: { eventId_familyId: { eventId: input.eventId, familyId } },
    });
    if (existing) {
      const err = new Error("This family is already invited to this event.");
      (err as Error & { code?: string }).code = "DUPLICATE";
      throw err;
    }
  } else if (guestId) {
    const guest = await prisma.guest.findFirst({
      where: { id: guestId, weddingId },
    });
    if (!guest) {
      const err = new Error("Guest not found.");
      (err as Error & { code?: string }).code = "NOT_FOUND";
      throw err;
    }
    const existing = await prisma.invitation.findUnique({
      where: { eventId_guestId: { eventId: input.eventId, guestId } },
    });
    if (existing) {
      const err = new Error("This guest is already invited to this event.");
      (err as Error & { code?: string }).code = "DUPLICATE";
      throw err;
    }
  }

  return prisma.invitation.create({
    data: {
      eventId: input.eventId,
      familyId,
      guestId,
      allowedCount: input.allowedCount,
    },
    include: {
      event: { select: { id: true, name: true } },
      family: { select: { id: true, name: true } },
      guest: { select: { id: true, name: true } },
    },
  });
}

export async function updateInvitation(
  id: string,
  weddingId: string,
  input: InvitationUpdateInput
) {
  const inv = await prisma.invitation.findFirst({
    where: { id, event: { weddingId } },
  });
  if (!inv) return null;

  if (input.allowedCount !== undefined) {
    if (input.allowedCount < 0) {
      const err = new Error("allowed_count must be at least 0.");
      (err as Error & { code?: string }).code = "INVALID_COUNT";
      throw err;
    }
    if (inv.rsvpCount != null && input.allowedCount < inv.rsvpCount) {
      const err = new Error(
        "Cannot set allowed_count below current RSVP count. Update or clear RSVP first."
      );
      (err as Error & { code?: string }).code = "RSVP_EXCEEDS_ALLOWED";
      throw err;
    }
  }

  return prisma.invitation.update({
    where: { id },
    data: {
      ...(input.allowedCount !== undefined && { allowedCount: input.allowedCount }),
    },
    include: {
      event: true,
      family: true,
      guest: true,
    },
  });
}

export async function deleteInvitation(id: string, weddingId: string) {
  const existing = await prisma.invitation.findFirst({
    where: { id, event: { weddingId } },
  });
  if (!existing) return null;
  await prisma.invitation.delete({ where: { id } });
  return existing;
}
