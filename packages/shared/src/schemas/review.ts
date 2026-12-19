import { z } from "zod";

export const reviewSchema = z.object({
  appointmentId: z.string().regex(/^[a-f0-9]{24}$/i, "Choose a valid appointment"),
  rating: z.number().int().min(1, "Rating is from 1 to 5").max(5, "Rating is from 1 to 5"),
  comment: z.string().trim().max(500).optional(),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
