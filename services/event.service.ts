import { prisma } from "@/lib/db/prisma";
import type { EventCreateInput, EventUpdateInput } from "@/lib/utils/validation";

export async function getEvents(weddingId: string) {
  return prisma.event.findMany({
    where: { weddingId },
    orderBy: { date: "asc" },
  });
}

export async function getEventById(id: string, weddingId: string) {
  return prisma.event.findFirst({
    where: { id, weddingId },
  });
}

export async function createEvent(weddingId: string, input: EventCreateInput) {
  const date = new Date(input.date);
  return prisma.event.create({
    data: {
      weddingId,
      name: input.name,
      date,
      location: input.location,
      description: input.description ?? null,
    },
  });
}

export async function updateEvent(
  id: string,
  weddingId: string,
  input: EventUpdateInput
) {
  const existing = await prisma.event.findFirst({
    where: { id, weddingId },
  });
  if (!existing) return null;

  const data: { name?: string; date?: Date; location?: string; description?: string | null } = {};
  if (input.name != null) data.name = input.name;
  if (input.date != null) data.date = new Date(input.date);
  if (input.location != null) data.location = input.location;
  if (input.description !== undefined) data.description = input.description ?? null;

  return prisma.event.update({
    where: { id },
    data,
  });
}

export async function deleteEvent(id: string, weddingId: string) {
  const existing = await prisma.event.findFirst({
    where: { id, weddingId },
  });
  if (!existing) return null;
  await prisma.event.delete({ where: { id } });
  return existing;
}
