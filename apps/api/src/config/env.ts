import dotenv from "dotenv";
import { z } from "zod";

// Load apps/api/.env (pnpm runs scripts from the apps/api folder).
// quiet: true stops dotenv from printing its own log line.
dotenv.config({ quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  PORT: z.coerce.number().int().min(1).max(65535),
  MONGODB_URI: z
    .string()
    .min(1)
    .refine((v) => v.startsWith("mongodb://") || v.startsWith("mongodb+srv://"), {
      message: "must start with mongodb:// or mongodb+srv://",
    }),
  JWT_SECRET: z.string().min(32, "must be at least 32 characters"),
  JWT_EXPIRES_IN: z.string().regex(/^\d+[smhd]$/, "must look like 15m, 12h or 7d"),
  CLIENT_URL: z.url(),
  // How many proxy servers sit in front of the API (0 on your computer, 1 on Render).
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
  // Only TEST keys are accepted, so this project can never charge real money.
  STRIPE_SECRET_KEY: z.string().startsWith("sk_test_", "must be a Stripe TEST key (sk_test_...)"),
  // Optional: only needed when Stripe itself calls our webhook (after deployment).
  STRIPE_WEBHOOK_SECRET: z.string().startsWith("whsec_").optional(),
  // Optional: from imgbb.com (free). Without it, picture upload answers "not set up" and links still work.
  IMGBB_API_KEY: z.string().min(10).optional(),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    // Only variable NAMES and rules are printed, never the values.
    const problems = result.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "(unknown)"}: ${issue.message}`)
      .join("\n");
    console.error(
      `Invalid or missing environment variables in apps/api/.env:\n${problems}\n` +
        "See .env.example at the repo root for the expected variables.",
    );
    process.exit(1);
  }
  return result.data;
}

export const env = loadEnv();

// "http://localhost:3000/" -> "http://localhost:3000" (the exact form browsers send in the Origin header)
export const CLIENT_ORIGIN = new URL(env.CLIENT_URL).origin;
