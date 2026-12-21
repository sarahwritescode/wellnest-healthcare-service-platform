import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { changePasswordSchema, loginSchema, profileUpdateSchema, registerSchema } from "@wellnest/shared";
import { validateBody } from "../middleware/validate.middleware";
import { authenticate } from "../middleware/auth.middleware";
import { changePassword, login, logout, me, register, updateProfile } from "../controllers/auth.controller";

export const authRouter = Router();

// Stricter limit against password guessing and signup spam: 20 failed attempts per 15 minutes per IP.
// Successful requests are not counted.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts, please try again later" },
});

authRouter.post("/register", authLimiter, validateBody(registerSchema), register);
authRouter.post("/login", authLimiter, validateBody(loginSchema), login);
authRouter.post("/logout", logout);
authRouter.get("/me", authenticate, me);
authRouter.patch("/me", authenticate, validateBody(profileUpdateSchema), updateProfile);
// Same limit as login: wrong "current password" guesses are counted.
authRouter.post("/change-password", authenticate, authLimiter, validateBody(changePasswordSchema), changePassword);
