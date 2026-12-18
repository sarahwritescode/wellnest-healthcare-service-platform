import jwt from "jsonwebtoken";
import type { CookieOptions } from "express";
import type { UserRole } from "@wellnest/shared";
import { env } from "../config/env";

// "7d" -> 604800 seconds. env.ts already guarantees the format (digits + s/m/h/d).
const UNIT_SECONDS = { s: 1, m: 60, h: 3600, d: 86400 } as const;
function toSeconds(value: string): number {
  const amount = Number(value.slice(0, -1));
  const unit = value.slice(-1) as keyof typeof UNIT_SECONDS;
  return amount * UNIT_SECONDS[unit];
}
const lifetimeSeconds = toSeconds(env.JWT_EXPIRES_IN);

export function signToken(userId: string, role: UserRole): string {
  return jwt.sign({ role }, env.JWT_SECRET, {
    subject: userId,
    expiresIn: lifetimeSeconds,
    algorithm: "HS256",
  });
}

export function verifyToken(token: string): { userId: string } {
  const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
  if (typeof payload === "string" || !payload.sub) throw new Error("Invalid token payload");
  return { userId: payload.sub };
}

// Cookie settings. The same options are needed to set AND to clear the cookie.
export const authCookieOptions: CookieOptions = {
  httpOnly: true, // JavaScript in the browser cannot read it, which blocks token theft via XSS
  secure: env.NODE_ENV === "production", // HTTPS only in production
  sameSite: "lax", // not sent on cross-site POST requests, which helps against CSRF
  path: "/",
};
export const authCookieMaxAgeMs = lifetimeSeconds * 1000;
