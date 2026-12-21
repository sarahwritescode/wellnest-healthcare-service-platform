import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { assistantSchema } from "@wellnest/shared";
import { validateBody } from "../middleware/validate.middleware";
import { suggestDoctors } from "../controllers/assistant.controller";

export const assistantRouter = Router();

// Open to everyone, so it is limited to 30 questions per hour per IP.
const assistantLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many questions. Please try again later." },
});

assistantRouter.post("/", assistantLimiter, validateBody(assistantSchema), suggestDoctors);
