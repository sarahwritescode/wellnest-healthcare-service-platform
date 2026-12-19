import { z } from "zod";
import { SLOT_MODES } from "../constants";

// A full date and time with a time zone, e.g. "2026-12-25T09:00:00Z" or "2026-12-25T15:00:00+06:00".
// The database stores it in UTC, so every visitor can see it in their own local time.
const dateTime = z.iso.datetime({ offset: true, error: "Enter a valid date and time" });

const MINUTE = 60_000;

// The doctor's id, name and clinic are NOT accepted here. The server takes them from the login.
export const slotSchema = z
  .object({
    startTime: dateTime,
    endTime: dateTime,
    fee: z.number().int("Fee must be a whole number").min(1).max(10000),
    mode: z.enum(SLOT_MODES),
  })
  .refine((s) => Date.parse(s.startTime) > Date.now(), {
    path: ["startTime"],
    message: "Start time must be in the future",
  })
  .refine(
    (s) => {
      const minutes = (Date.parse(s.endTime) - Date.parse(s.startTime)) / MINUTE;
      return minutes >= 10 && minutes <= 240;
    },
    { path: ["endTime"], message: "A slot must end 10 minutes to 4 hours after it starts" },
  );

export type SlotInput = z.infer<typeof slotSchema>;
