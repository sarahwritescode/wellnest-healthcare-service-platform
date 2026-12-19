import { Router } from "express";
import { bookingSchema, progressSchema } from "@wellnest/shared";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import {
  bookAppointment,
  cancelAppointment,
  listMyAppointments,
  listQueue,
  updateProgress,
} from "../controllers/appointment.controller";

export const appointmentRouter = Router();

appointmentRouter.use(authenticate);

// Patients
appointmentRouter.post("/", authorize("patient"), validateBody(bookingSchema), bookAppointment);
appointmentRouter.get("/mine", authorize("patient"), listMyAppointments);
appointmentRouter.patch("/:id/cancel", authorize("patient"), cancelAppointment);

// Doctors
appointmentRouter.get("/queue", authorize("doctor"), listQueue);
appointmentRouter.patch("/:id/status", authorize("doctor"), validateBody(progressSchema), updateProgress);
