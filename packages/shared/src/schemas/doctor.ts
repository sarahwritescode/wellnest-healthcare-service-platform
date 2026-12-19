import { z } from "zod";
import { DEPARTMENTS } from "../constants";

// Only https links are accepted, so nobody can save a "javascript:" link.
const httpsUrl = z.url({ protocol: /^https$/, error: "Enter a link that starts with https://" }).max(500);

// What a doctor is allowed to send. "status" and "user" are NOT here on purpose:
// Zod removes unknown fields, so a doctor cannot approve their own profile.
export const doctorProfileSchema = z.object({
  department: z.enum(DEPARTMENTS),
  city: z.string().trim().min(2, "City is required").max(80),
  // Whole currency units, for example 50 means $50.
  consultationFee: z.number().int("Fee must be a whole number").min(1).max(10000),
  experienceYears: z.number().int().min(0).max(70),
  qualifications: z.string().trim().min(2, "Qualifications are required").max(200),
  licenseNumber: z.string().trim().min(3, "License number is required").max(50),
  licenseDocumentUrl: httpsUrl.optional(),
  clinicName: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(1000).optional(),
  imageUrl: httpsUrl.optional(),
});

export type DoctorProfileInput = z.infer<typeof doctorProfileSchema>;

export const DOCTOR_SORTS = ["newest", "fee_asc", "fee_desc", "experience"] as const;

// Values in a web address are always text, and an empty box arrives as "".
// This turns "" into "not given" before checking.
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());

export const doctorSearchSchema = z
  .object({
    search: optional(z.string().trim().max(80)), // part of the doctor's name
    department: optional(z.enum(DEPARTMENTS)),
    city: optional(z.string().trim().max(80)),
    minFee: optional(z.coerce.number().min(0)),
    maxFee: optional(z.coerce.number().min(0)),
    sort: z.enum(DOCTOR_SORTS).default("newest"),
    page: z.coerce.number().int().min(1).max(1000).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(9),
  })
  .refine((q) => q.minFee === undefined || q.maxFee === undefined || q.minFee <= q.maxFee, {
    path: ["maxFee"],
    message: "Maximum fee must not be lower than minimum fee",
  });

export type DoctorSearch = z.infer<typeof doctorSearchSchema>;
