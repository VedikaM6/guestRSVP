import { prisma } from "@/lib/db/prisma";
import { RsvpStatus } from "@prisma/client";

export interface DashboardResult {
  totalGuests: number;
  rsvpCounts: { pending: number; accepted: number; declined: number };
  eventCounts: {
    eventId: string;
    eventName: string;
    total: number;
    pending: number;
    accepted: number;
    declined: number;
  }[];
}

export async function getDashboardMetrics(weddingId: string): Promise<DashboardResult> {
  const [guestCount, events, invitations] = await Promise.all([
    prisma.guest.count({ where: { weddingId } }),
    prisma.event.findMany({
      where: { weddingId },
      select: { id: true, name: true },
      orderBy: { date: "asc" },
    }),
    prisma.invitation.findMany({
      where: { event: { weddingId } },
      select: { eventId: true, rsvpStatus: true },
    }),
  ]);

  const rsvpCounts = {
    pending: invitations.filter((i) => i.rsvpStatus === RsvpStatus.PENDING).length,
    accepted: invitations.filter((i) => i.rsvpStatus === RsvpStatus.ACCEPTED).length,
    declined: invitations.filter((i) => i.rsvpStatus === RsvpStatus.DECLINED).length,
  };

  const eventCounts = events.map((event) => {
    const invs = invitations.filter((i) => i.eventId === event.id);
    return {
      eventId: event.id,
      eventName: event.name,
      total: invs.length,
      pending: invs.filter((i) => i.rsvpStatus === RsvpStatus.PENDING).length,
      accepted: invs.filter((i) => i.rsvpStatus === RsvpStatus.ACCEPTED).length,
      declined: invs.filter((i) => i.rsvpStatus === RsvpStatus.DECLINED).length,
    };
  });

  return {
    totalGuests: guestCount,
    rsvpCounts,
    eventCounts,
  };
}
