import type { RequestHandler } from "express";
import { AUTH_COOKIE_NAME, type UserRole } from "@wellnest/shared";
import { User } from "../models/user.model";
import { AppError } from "../utils/app-error";
import { verifyToken } from "../utils/token";

// Step 1: "Who are you?" Reads the cookie, checks the JWT, loads the user from the database.
// 401 = not logged in (or the login is no longer valid).
export const authenticate: RequestHandler = async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (typeof token !== "string" || !token) throw new AppError(401, "Authentication required");

  let userId: string;
  try {
    userId = verifyToken(token).userId;
  } catch {
    throw new AppError(401, "Invalid or expired session");
  }

  // Always re-read the user: deleted or suspended accounts lose access immediately,
  // and the role comes from the database, not from the token.
  const user = await User.findById(userId);
  if (!user) throw new AppError(401, "Invalid or expired session");
  if (!user.isActive) throw new AppError(403, "This account has been suspended");

  req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  next();
};

// Step 2: "Are you allowed?" Use after authenticate: authorize("admin") or authorize("doctor", "admin").
// 403 = logged in, but your role is not permitted.
export const authorize =
  (...roles: UserRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw new AppError(401, "Authentication required");
    if (!roles.includes(req.user.role)) throw new AppError(403, "You do not have permission to do this");
    next();
  };
