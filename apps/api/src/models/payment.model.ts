import { Schema, model } from "mongoose";

// refund_due: the money arrived but the appointment could not be confirmed, so it must go back.
export const PAYMENT_RECORD_STATUSES = ["unpaid", "paid", "refund_due", "refunded"] as const;

const paymentSchema = new Schema(
  {
    appointment: { type: Schema.Types.ObjectId, ref: "Appointment", required: true, index: true },
    patient: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    doctor: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sessionId: { type: String, required: true, unique: true }, // Stripe's checkout id
    transactionId: String, // Stripe's payment id, known after paying
    receiptUrl: String, // Stripe's receipt page
    amount: { type: Number, required: true },
    currency: { type: String, default: "usd" },
    status: { type: String, enum: PAYMENT_RECORD_STATUSES, default: "unpaid" },
    paidAt: Date,
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const Payment = model("Payment", paymentSchema);
