import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { CLIENT_ORIGIN, env } from "./config/env";
import { requireTrustedOrigin } from "./middleware/csrf.middleware";
import { authRouter } from "./routes/auth.routes";
import { doctorRouter } from "./routes/doctor.routes";
import { slotRouter } from "./routes/slot.routes";
import { appointmentRouter } from "./routes/appointment.routes";
import { adminRouter } from "./routes/admin.routes";
import { reviewRouter } from "./routes/review.routes";
import { analyticsRouter } from "./routes/analytics.routes";
import { paymentRouter } from "./routes/payment.routes";
import { contactRouter } from "./routes/contact.routes";
import { uploadRouter } from "./routes/upload.routes";
import { assistantRouter } from "./routes/assistant.routes";
import { stripeWebhook } from "./controllers/payment.controller";
import { healthRouter } from "./routes/health.routes";
import { notFoundHandler } from "./middleware/not-found.middleware";
import { errorHandler } from "./middleware/error.middleware";

export const app = express();

// Behind a hosting service, read the visitor address from the proxy, for rate limiting.
app.set("trust proxy", env.TRUST_PROXY_HOPS);

app.use(helmet());
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    // Visitors arriving through the website share few addresses, so this is generous.
    limit: 1000,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Too many requests, please try again later" },
  }),
);
// Before express.json: Stripe signs the raw bytes of the request.
app.post("/api/v1/payments/webhook", express.raw({ type: "application/json" }), stripeWebhook);
// Pictures are bigger than normal requests, so this route reads its own body (with its own limit).
app.use("/api/v1/uploads", cookieParser(), requireTrustedOrigin, uploadRouter);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use(requireTrustedOrigin);

app.use("/api/v1/health", healthRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/doctors", doctorRouter);
app.use("/api/v1/slots", slotRouter);
app.use("/api/v1/appointments", appointmentRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/reviews", reviewRouter);
app.use("/api/v1/analytics", analyticsRouter);
app.use("/api/v1/payments", paymentRouter);
app.use("/api/v1/contact", contactRouter);
app.use("/api/v1/assistant", assistantRouter);

// Must come after all routes.
app.use(notFoundHandler);
app.use(errorHandler);
