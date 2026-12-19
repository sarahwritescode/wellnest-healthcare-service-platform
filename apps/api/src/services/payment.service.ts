import mongoose from "mongoose";
import type Stripe from "stripe";
import { stripe } from "../config/stripe";
import { Appointment } from "../models/appointment.model";
import { Payment } from "../models/payment.model";

// Records a successful payment. It is called by both "confirm" and the webhook,
// possibly at the same time, so running it twice must change nothing the second time.
export async function fulfilCheckout(session: Stripe.Checkout.Session): Promise<void> {
  if (session.payment_status !== "paid") return;
  const transactionId = String(session.payment_intent);

  await mongoose.connection.transaction(async (dbSession) => {
    const payment = await Payment.findOne({ sessionId: session.id, status: "unpaid" }).session(dbSession);
    if (!payment) return; // unknown, or already handled

    const confirmed = await Appointment.findOneAndUpdate(
      { _id: payment.appointment, status: "pending" },
      { status: "confirmed", paymentStatus: "paid" },
      { session: dbSession },
    );
    // Not pending means it was cancelled or already paid: this money has to be returned.
    payment.set({ status: confirmed ? "paid" : "refund_due", transactionId, paidAt: new Date() });
    await payment.save({ session: dbSession });
  });

  const payment = await Payment.findOne({ sessionId: session.id });
  if (!payment) return;

  if (payment.status === "refund_due") {
    // The idempotency key makes Stripe refund only once, even if this runs again.
    await stripe.refunds.create({ payment_intent: transactionId }, { idempotencyKey: `refund-${session.id}` });
    payment.status = "refunded";
    await payment.save();
  } else if (payment.status === "paid" && !payment.receiptUrl) {
    try {
      const intent = await stripe.paymentIntents.retrieve(transactionId, { expand: ["latest_charge"] });
      const charge = intent.latest_charge;
      if (charge && typeof charge !== "string" && charge.receipt_url) {
        payment.receiptUrl = charge.receipt_url;
        await payment.save();
      }
    } catch {
      // The receipt link is a convenience. The payment itself is already saved.
      console.warn("[payment] Could not load a receipt link");
    }
  }
}

// Closes checkout pages that are still open for an appointment, so it cannot be paid
// after it was cancelled, or paid twice from two browser tabs.
export async function closeOpenCheckouts(appointmentId: string): Promise<void> {
  const unpaid = await Payment.find({ appointment: appointmentId, status: "unpaid" });
  for (const payment of unpaid) {
    const session = await stripe.checkout.sessions.retrieve(payment.sessionId);
    if (session.status === "open") await stripe.checkout.sessions.expire(session.id);
    else if (session.status === "complete") await fulfilCheckout(session); // paid, not recorded yet
  }
}
