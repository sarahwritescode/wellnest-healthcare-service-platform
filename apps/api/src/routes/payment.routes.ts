import { Router } from "express";
import { checkoutSchema, confirmPaymentSchema } from "@wellnest/shared";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { confirmPayment, createCheckout, listMyPayments } from "../controllers/payment.controller";

export const paymentRouter = Router();

// Patients only. (The webhook is registered in app.ts, because Stripe does not log in.)
paymentRouter.use(authenticate, authorize("patient"));

paymentRouter.post("/checkout", validateBody(checkoutSchema), createCheckout);
paymentRouter.post("/confirm", validateBody(confirmPaymentSchema), confirmPayment);
paymentRouter.get("/mine", listMyPayments);
