import { z } from "zod";

// What a visitor can send through the Contact page.
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.email("Enter a valid email address").max(120).toLowerCase(),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters").max(120),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
  // A hidden box real people never see. Bots fill it in, and we quietly ignore them.
  website: z.string().max(200).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
