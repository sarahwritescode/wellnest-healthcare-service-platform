import { Router } from "express";
import { doctorProfileSchema, doctorSearchSchema } from "@wellnest/shared";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { validateBody, validateQuery } from "../middleware/validate.middleware";
import { getMyProfile, saveMyProfile } from "../controllers/doctor.controller";
import { getDoctor, searchDoctors } from "../controllers/doctor-search.controller";

export const doctorRouter = Router();

// Public: anyone can search, no login needed.
doctorRouter.get("/", validateQuery(doctorSearchSchema), searchDoctors);

// Order matters: who are you -> are you a doctor -> is the data valid -> save it.
doctorRouter.get("/me", authenticate, authorize("doctor"), getMyProfile);
doctorRouter.put("/me", authenticate, authorize("doctor"), validateBody(doctorProfileSchema), saveMyProfile);

// A doctor's full page, with their free times, is for logged-in users only (any role).
// Keep this last, otherwise "me" would be read as a doctor's id.
doctorRouter.get("/:id", authenticate, getDoctor);
