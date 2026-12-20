import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { AUTH_COOKIE_NAME, type LoginInput, type RegisterInput } from "@wellnest/shared";
import { User } from "../models/user.model";
import { AppError } from "../utils/app-error";
import { authCookieMaxAgeMs, authCookieOptions, signToken } from "../utils/token";

const BCRYPT_COST = 12;

// A real hash of a throwaway string. When the email does not exist we still run a
// bcrypt comparison against it, so "unknown email" and "wrong password" take the same time
// and an attacker cannot tell which emails are registered.
const DUMMY_HASH = bcrypt.hashSync("wellnest-dummy-password", BCRYPT_COST);

function startSession(res: Response, userId: string, role: RegisterInput["role"] | "admin"): void {
  res.cookie(AUTH_COOKIE_NAME, signToken(userId, role), {
    ...authCookieOptions,
    maxAge: authCookieMaxAgeMs,
  });
}

export async function register(req: Request, res: Response): Promise<void> {
  const { name, email, password, role, avatarUrl } = req.body as RegisterInput;

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  try {
    const user = await User.create({ name, email, passwordHash, role, avatarUrl });
    startSession(res, user.id, user.role);
    res.status(201).json({ success: true, message: "Account created", data: { user } });
  } catch (err) {
    // 11000 = MongoDB duplicate key: the unique email index rejected it.
    if (typeof err === "object" && err && (err as { code?: number }).code === 11000) {
      throw new AppError(409, "An account with this email already exists");
    }
    throw err;
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as LoginInput;

  const user = await User.findOne({ email }).select("+passwordHash");
  const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !passwordOk) throw new AppError(401, "Invalid email or password");
  if (!user.isActive) throw new AppError(403, "This account has been suspended");

  startSession(res, user.id, user.role);
  res.json({ success: true, message: "Logged in", data: { user } });
}

export function logout(_req: Request, res: Response): void {
  // Cookie options must match the ones used when setting it, or the browser keeps the cookie.
  res.clearCookie(AUTH_COOKIE_NAME, authCookieOptions);
  res.json({ success: true, message: "Logged out" });
}

export async function me(req: Request, res: Response): Promise<void> {
  // authenticate already verified the user; load the full record to return it.
  const user = await User.findById(req.user!.id);
  if (!user) throw new AppError(401, "Invalid or expired session");
  res.json({ success: true, message: "Current user", data: { user } });
}
