import express, { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { uploadSchema } from "@wellnest/shared";
import { authenticate } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { uploadImage } from "../controllers/upload.controller";

export const uploadRouter = Router();

// Each upload uses the free ImgBB service, so it is limited to 20 per hour per IP.
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many uploads. Please try again later." },
});

// Order matters: first check who it is, then limit, and only then read the big body.
uploadRouter.post("/", authenticate, uploadLimiter, express.json({ limit: "3mb" }), validateBody(uploadSchema), uploadImage);
