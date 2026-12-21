import { Router } from "express";
import { adminAppointmentListSchema, adminDoctorListSchema, adminUserListSchema, doctorReviewSchema, userUpdateSchema, pageSchema } from "@wellnest/shared";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { validateBody, validateQuery } from "../middleware/validate.middleware";
import { listAppointments, listDoctors, listMessages, listPayments, listUsers, reviewDoctor, updateUser } from "../controllers/admin.controller";

export const adminRouter = Router();

// Every route in this file is for admins only.
adminRouter.use(authenticate, authorize("admin"));

adminRouter.get("/doctors", validateQuery(adminDoctorListSchema), listDoctors);
adminRouter.patch("/doctors/:id/status", validateBody(doctorReviewSchema), reviewDoctor);
adminRouter.get("/users", validateQuery(adminUserListSchema), listUsers);
adminRouter.patch("/users/:id", validateBody(userUpdateSchema), updateUser);
adminRouter.get("/payments", validateQuery(pageSchema), listPayments);
adminRouter.get("/appointments", validateQuery(adminAppointmentListSchema), listAppointments);
adminRouter.get("/messages", validateQuery(pageSchema), listMessages);
