import { z } from "zod";
import { REGISTRABLE_ROLES, USER_ROLES } from "../constants";

// Password rules: at least 6 characters, one uppercase and one lowercase letter.
// The 72-character maximum exists because bcrypt ignores everything after 72 bytes.
export const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .max(72, "Password must be at most 72 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter");

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address").max(254));

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: emailSchema,
  password: passwordSchema,
  role: z.enum(REGISTRABLE_ROLES).default("patient"),
  // Optional picture link. Only https, so nobody can save a "javascript:" link.
  avatarUrl: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.url({ protocol: /^https$/, error: "Enter a link that starts with https://" }).max(500).optional(),
  ),
});

export const loginSchema = z.object({
  email: emailSchema,
  // No strength rules on login: we only check it against the stored hash.
  password: z.string().min(1, "Password is required").max(72),
});

// An empty box means "not given", so the value is cleared.
const emptyToUndefined = (value: unknown) => (typeof value === "string" && value.trim() === "" ? undefined : value);

// What a logged-in user may change about themselves. Email and role are NOT here on purpose:
// Zod removes unknown fields, so nobody can promote themselves to admin through this form.
export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  phone: z.preprocess(emptyToUndefined, z.string().trim().regex(/^\+?\d[\d\s-]{5,18}\d$/, "Enter a valid phone number, for example +8801712345678").optional()),
  avatarUrl: z.preprocess(emptyToUndefined, z.url({ protocol: /^https$/, error: "Enter a link that starts with https://" }).max(500).optional()),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(72),
    newPassword: passwordSchema,
  })
  .refine((p) => p.currentPassword !== p.newPassword, { path: ["newPassword"], message: "The new password must be different from the current one" });

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// The user object the API sends back (never includes the password hash).
export const publicUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(USER_ROLES),
  avatarUrl: z.string().optional(),
  phone: z.string().optional(),
  createdAt: z.string(),
});
export type PublicUser = z.infer<typeof publicUserSchema>;
