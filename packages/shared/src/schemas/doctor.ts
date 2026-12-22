import { z } from "zod";
import { DEPARTMENTS, GENDERS } from "../constants";

// Only https links are accepted, so nobody can save a "javascript:" link.
const httpsUrl = z.url({ protocol: /^https$/, error: "Enter a link that starts with https://" }).max(500);

// What a doctor is allowed to send. "status" and "user" are NOT here on purpose:
// Zod removes unknown fields, so a doctor cannot approve their own profile.
export const doctorProfileSchema = z.object({
  department: z.enum(DEPARTMENTS, { error: "Pick the type of doctor from the list" }),
  gender: z.enum(GENDERS, { error: "Choose a gender" }),
  country: z.string().trim().min(2, "Country is required").max(60),
  city: z.string().trim().min(2, "City is required").max(80),
  // Whole currency units, for example 50 means $50.
  consultationFee: z.number().int("Fee must be a whole number").min(1, "Enter a fee of at least $1").max(10000, "Fee cannot be more than $10,000"),
  experienceYears: z.number("Enter your years of experience").int("Enter whole years").min(0, "Years cannot be negative").max(70, "Enter a number up to 70"),
  qualifications: z.string().trim().min(2, "Qualifications are required").max(200),
  licenseNumber: z.string().trim().min(3, "License number is required").max(50),
  licenseDocumentUrl: httpsUrl.optional(),
  clinicName: z.string().trim().min(2, "Clinic or hospital name is required").max(120),
  // Languages the doctor can talk in, for example ["Bengali", "English"].
  languages: z.array(z.string().trim().min(2).max(30)).max(8, "Up to 8 languages").optional(),
  bio: z.string().trim().max(1000).optional(),
  // An empty box gets a friendly message instead of "not a link".
  imageUrl: z.string().trim().min(1, "Please add your photo").pipe(httpsUrl),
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
    gender: optional(z.enum(GENDERS)),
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
