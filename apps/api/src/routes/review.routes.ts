import { Router } from "express";
import { reviewSchema } from "@wellnest/shared";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { createReview } from "../controllers/review.controller";

export const reviewRouter = Router();

reviewRouter.post("/", authenticate, authorize("patient"), validateBody(reviewSchema), createReview);
