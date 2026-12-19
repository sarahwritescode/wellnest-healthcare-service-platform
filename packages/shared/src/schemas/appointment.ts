import { z } from "zod";

// The patient only chooses a slot and may describe the problem.
// Doctor, time, fee and status are all decided by the server.
export const bookingSchema = z.object({
  slotId: z.string().regex(/^[a-f0-9]{24}$/i, "Choose a valid time slot"),
  symptoms: z.string().trim().max(1000).optional(),
});

// The only changes a doctor can make to an appointment's progress.
export const progressSchema = z.object({
  status: z.enum(["in-progress", "completed"]),
});

export type BookingInput = z.infer<typeof bookingSchema>;
export type ProgressInput = z.infer<typeof progressSchema>;
