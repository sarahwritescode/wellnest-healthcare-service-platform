import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { AUTH_COOKIE_NAME, type ChangePasswordInput, type LoginInput, type ProfileUpdateInput, type RegisterInput } from "@wellnest/shared";
import { Slot } from "../models/slot.model";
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

// A logged-in user edits their own name, phone and picture. The id comes from the login cookie, never from the request.
export async function updateProfile(req: Request, res: Response): Promise<void> {
  const input = req.body as ProfileUpdateInput;
  const user = await User.findById(req.user!.id);
  if (!user) throw new AppError(401, "Invalid or expired session");

  const renamed = user.name !== input.name;
  // Optional boxes left empty are cleared.
  user.set({ phone: undefined, avatarUrl: undefined, ...input });
  await user.save();

  // Slots copy the doctor's name when they are created, so a new name must be copied to them too.
  // Past appointments keep the old name on purpose: they are a record of what happened.
  if (renamed && user.role === "doctor") await Slot.updateMany({ doctor: user._id }, { doctorName: user.name });

  res.json({ success: true, message: "Profile updated", data: { user } });
}

export async function changePassword(req: Request, res: Response): Promise<void> {
  const { currentPassword, newPassword } = req.body as ChangePasswordInput;
  const user = await User.findById(req.user!.id).select("+passwordHash");
  if (!user) throw new AppError(401, "Invalid or expired session");

  // The current password is asked for again, so someone at an unlocked computer cannot take over the account.
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw new AppError(400, "Your current password is not correct");

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);
  await user.save();
  res.json({ success: true, message: "Password changed" });
}
