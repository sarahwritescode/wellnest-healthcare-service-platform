import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { contactSchema } from "@wellnest/shared";
import { validateBody } from "../middleware/validate.middleware";
import { sendMessage } from "../controllers/contact.controller";

export const contactRouter = Router();

// Anyone can use this form, so it is limited to 5 messages per hour per IP to stop spam.
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many messages. Please try again later." },
});

contactRouter.post("/", contactLimiter, validateBody(contactSchema), sendMessage);
