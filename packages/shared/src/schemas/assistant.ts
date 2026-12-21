import { z } from "zod";

// What a patient types into the health assistant.
export const assistantSchema = z.object({
  problem: z.string().trim().min(5, "Please describe your problem in a few words").max(500, "Please keep it under 500 characters"),
});

export type AssistantInput = z.infer<typeof assistantSchema>;
