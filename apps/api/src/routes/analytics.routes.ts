import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { adminAnalytics, operatorAnalytics } from "../controllers/analytics.controller";

export const analyticsRouter = Router();

analyticsRouter.get("/operator", authenticate, authorize("doctor"), operatorAnalytics);
analyticsRouter.get("/admin", authenticate, authorize("admin"), adminAnalytics);
