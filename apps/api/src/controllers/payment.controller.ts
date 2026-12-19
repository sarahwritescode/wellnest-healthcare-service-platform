import type { Request, Response } from "express";
import type { CheckoutInput, ConfirmPaymentInput } from "@wellnest/shared";
import { CLIENT_ORIGIN, env } from "../config/env";
import { stripe } from "../config/stripe";
import { Appointment } from "../models/appointment.model";
import { Payment } from "../models/payment.model";
import { closeOpenCheckouts, fulfilCheckout } from "../services/payment.service";
import { AppError } from "../utils/app-error";

// Step 1: create a Stripe payment page and send its address to the website.
// Card numbers are typed on Stripe's page and never reach our server.
export async function createCheckout(req: Request, res: Response): Promise<void> {
  const { appointmentId } = req.body as CheckoutInput;
  const mine = { _id: appointmentId, patient: req.user!.id };

  if (!(await Appointment.exists(mine))) throw new AppError(404, "Appointment not found");
  await closeOpenCheckouts(appointmentId);

  const appointment = await Appointment.findOne({ ...mine, status: "pending", startTime: { $gt: new Date() } });
  if (!appointment) throw new AppError(409, "Only an upcoming pending appointment can be paid");

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: req.user!.email,
    line_items: [
      {
        quantity: 1,
        // Stripe counts in cents: $50 is 5000.
        price_data: {
          currency: "usd",
          unit_amount: appointment.fee * 100,
          product_data: { name: `Consultation with ${appointment.doctorName}` },
        },
      },
    ],
    metadata: { appointmentId },
    success_url: `${CLIENT_ORIGIN}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${CLIENT_ORIGIN}/payment/cancel`,
  });

  await Payment.create({
    appointment: appointment._id,
    patient: appointment.patient,
    doctor: appointment.doctor,
    sessionId: session.id,
    amount: appointment.fee,
  });

  res.status(201).json({ success: true, message: "Checkout created", data: { url: session.url, sessionId: session.id } });
}

// Step 2: the website calls this after Stripe sends the patient back.
// We do not trust the browser's word: we ask Stripe whether the money arrived.
export async function confirmPayment(req: Request, res: Response): Promise<void> {
  const { sessionId } = req.body as ConfirmPaymentInput;
  const mine = { sessionId, patient: req.user!.id };
  if (!(await Payment.exists(mine))) throw new AppError(404, "Payment not found");

  await fulfilCheckout(await stripe.checkout.sessions.retrieve(sessionId));

  const payment = await Payment.findOne(mine);
  if (payment!.status === "unpaid") throw new AppError(402, "The payment has not been completed");
  res.json({ success: true, message: "Payment recorded", data: { payment } });
}

// Stripe calls this itself, so a payment is recorded even if the patient closes the browser.
export async function stripeWebhook(req: Request, res: Response): Promise<void> {
  if (!env.STRIPE_WEBHOOK_SECRET) throw new AppError(503, "Webhook is not configured");

  let event;
  try {
    // Proves the message really came from Stripe. It needs the untouched request body.
    event = stripe.webhooks.constructEvent(req.body, req.get("stripe-signature") ?? "", env.STRIPE_WEBHOOK_SECRET);
  } catch {
    throw new AppError(400, "Invalid signature");
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    await fulfilCheckout(event.data.object);
  }
  res.json({ success: true, message: "Received" });
}

export async function listMyPayments(req: Request, res: Response): Promise<void> {
  const payments = await Payment.find({ patient: req.user!.id, status: { $ne: "unpaid" } })
    .sort({ paidAt: -1 })
    .limit(200)
    .populate("appointment", "doctorName startTime mode");
  res.json({ success: true, message: "Your payments", data: { payments } });
}
