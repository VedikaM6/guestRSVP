import { z } from "zod";

// Auth
export const registerSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  coupleName: z.string().min(1, "Couple name is required").max(200),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

// Events
export const eventCreateSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  date: z.string().min(1, "Date is required"),
  location: z.string().min(1, "Location is required").max(500),
  description: z.string().max(2000).optional(),
});

export const eventUpdateSchema = eventCreateSchema.partial();

// Families
export const familyCreateSchema = z.object({
  name: z.string().min(1, "Family name is required").max(200),
});

export const familyUpdateSchema = familyCreateSchema.partial();

// Guests
export const guestCreateSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  phone: z.string().max(50).optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  familyId: z.string().uuid().optional().nullable(),
  isPoc: z.boolean().optional(),
});

export const guestUpdateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  phone: z.string().max(50).optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  familyId: z.string().uuid().optional().nullable(),
  isPoc: z.boolean().optional(),
});

// Invitations
export const invitationCreateSchema = z
  .object({
    eventId: z.string().uuid(),
    familyId: z.string().uuid().optional().nullable(),
    guestId: z.string().uuid().optional().nullable(),
    allowedCount: z.number().int().min(0),
  })
  .refine(
    (data) => {
      const hasFamily = data.familyId != null && data.familyId !== "";
      const hasGuest = data.guestId != null && data.guestId !== "";
      return hasFamily !== hasGuest; // exactly one
    },
    { message: "Provide either familyId or guestId, not both.", path: ["familyId"] }
  );

export const invitationUpdateSchema = z.object({
  allowedCount: z.number().int().min(0).optional(),
});

// RSVP
export const rsvpStatusEnum = z.enum(["PENDING", "ACCEPTED", "DECLINED"]);

export const rsvpUpdateSchema = z
  .object({
    rsvp_status: z.enum(["pending", "accepted", "declined"]).optional(),
    rsvp_count: z.number().int().min(0).optional(),
  })
  .refine(
    (data) => {
      const status = data.rsvp_status;
      const count = data.rsvp_count;
      if (status === "accepted" && (count === undefined || count === null))
        return false;
      return true;
    },
    { message: "Accepted RSVP must include rsvp_count.", path: ["rsvp_count"] }
  );

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type EventCreateInput = z.infer<typeof eventCreateSchema>;
export type EventUpdateInput = z.infer<typeof eventUpdateSchema>;
export type FamilyCreateInput = z.infer<typeof familyCreateSchema>;
export type FamilyUpdateInput = z.infer<typeof familyUpdateSchema>;
export type GuestCreateInput = z.infer<typeof guestCreateSchema>;
export type GuestUpdateInput = z.infer<typeof guestUpdateSchema>;
export type InvitationCreateInput = z.infer<typeof invitationCreateSchema>;
export type InvitationUpdateInput = z.infer<typeof invitationUpdateSchema>;
export type RsvpUpdateInput = z.infer<typeof rsvpUpdateSchema>;
