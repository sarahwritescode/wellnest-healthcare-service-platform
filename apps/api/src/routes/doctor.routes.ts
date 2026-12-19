import { Router } from "express";
import { doctorProfileSchema } from "@wellnest/shared";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { getMyProfile, saveMyProfile } from "../controllers/doctor.controller";

export const doctorRouter = Router();

// Order matters: who are you -> are you a doctor -> is the data valid -> save it.
doctorRouter.get("/me", authenticate, authorize("doctor"), getMyProfile);
doctorRouter.put("/me", authenticate, authorize("doctor"), validateBody(doctorProfileSchema), saveMyProfile);
