import { prisma } from "@/lib/db/prisma";
import { RsvpStatus } from "@prisma/client";

export type RsvpStatusInput = "pending" | "accepted" | "declined";

export interface UpdateRsvpInput {
  rsvp_status?: RsvpStatusInput;
  rsvp_count?: number;
}

function toPrismaStatus(s: RsvpStatusInput): RsvpStatus {
  const map: Record<RsvpStatusInput, RsvpStatus> = {
    pending: RsvpStatus.PENDING,
    accepted: RsvpStatus.ACCEPTED,
    declined: RsvpStatus.DECLINED,
  };
  return map[s];
}

export async function updateRsvp(
  invitationId: string,
  weddingId: string,
  input: UpdateRsvpInput
) {
  const inv = await prisma.invitation.findFirst({
    where: { id: invitationId, event: { weddingId } },
    include: {
      family: { include: { guests: { where: { isPoc: true } } } },
    },
  });
  if (!inv) return null;

  if (inv.familyId && inv.family) {
    const pocCount = inv.family.guests.length;
    if (pocCount === 0) {
      const err = new Error("This family has no point of contact (POC). Add a POC before updating RSVP.");
      (err as Error & { code?: string }).code = "NO_POC";
      throw err;
    }
  }

  const status = input.rsvp_status;
  const count = input.rsvp_count;

  if (status === "accepted") {
    if (count === undefined || count === null) {
      const err = new Error("Accepted RSVP must include rsvp_count.");
      (err as Error & { code?: string }).code = "MISSING_COUNT";
      throw err;
    }
    if (count < 0 || count > inv.allowedCount) {
      const err = new Error(`rsvp_count must be between 0 and ${inv.allowedCount}.`);
      (err as Error & { code?: string }).code = "INVALID_COUNT";
      throw err;
    }
  }

  if (status === "declined") {
    // Declined sets count to 0
  }

  const data: { rsvpStatus?: RsvpStatus; rsvpCount?: number | null } = {};
  if (status !== undefined) {
    data.rsvpStatus = toPrismaStatus(status);
    if (status === "declined") data.rsvpCount = 0;
  }
  if (count !== undefined && status !== "declined") {
    data.rsvpCount = count;
  }
  if (status === "accepted" && count !== undefined) {
    data.rsvpCount = count;
  }

  return prisma.invitation.update({
    where: { id: invitationId },
    data,
    include: {
      event: true,
      family: true,
      guest: true,
    },
  });
}
