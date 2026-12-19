import { z } from "zod";

// The patient only says WHICH appointment. The price always comes from the database.
export const checkoutSchema = z.object({
  appointmentId: z.string().regex(/^[a-f0-9]{24}$/i, "Choose a valid appointment"),
});

// The id Stripe puts in the address when it sends the patient back to the website.
export const confirmPaymentSchema = z.object({
  sessionId: z.string().regex(/^cs_[A-Za-z0-9_]+$/, "Invalid payment reference").max(200),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ConfirmPaymentInput = z.infer<typeof confirmPaymentSchema>;
