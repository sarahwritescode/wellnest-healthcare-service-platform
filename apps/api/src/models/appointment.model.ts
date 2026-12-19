import { Schema, model } from "mongoose";
import { APPOINTMENT_STATUSES, PAYMENT_STATUSES, SLOT_MODES } from "@wellnest/shared";

const appointmentSchema = new Schema(
  {
    patient: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    doctor: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    slot: { type: Schema.Types.ObjectId, ref: "Slot", required: true },
    // Copied at booking time, so the history stays correct even if the slot changes later.
    patientName: { type: String, required: true },
    doctorName: { type: String, required: true },
    clinicName: String,
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    fee: { type: Number, required: true },
    mode: { type: String, enum: SLOT_MODES, required: true },
    symptoms: String,
    status: { type: String, enum: APPOINTMENT_STATUSES, default: "pending", required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "unpaid", required: true },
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

// Second safety net against double booking: one slot can have only one appointment
// that is not cancelled. A cancelled one does not stop someone else from booking.
appointmentSchema.index(
  { slot: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["pending", "confirmed", "in-progress", "completed"] } },
  },
);

export const Appointment = model("Appointment", appointmentSchema);
