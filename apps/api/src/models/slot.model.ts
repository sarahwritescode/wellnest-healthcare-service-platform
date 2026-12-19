import { Schema, model } from "mongoose";
import { SLOT_MODES } from "@wellnest/shared";

// One bookable time in a doctor's calendar.
const slotSchema = new Schema(
  {
    doctor: { type: Schema.Types.ObjectId, ref: "User", required: true },
    // Copied from the doctor's account and profile when the slot is saved.
    doctorName: { type: String, required: true },
    clinicName: String,
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    fee: { type: Number, required: true },
    mode: { type: String, enum: SLOT_MODES, required: true },
    // The booking step will set this to true. A booked slot cannot be changed or removed.
    isBooked: { type: Boolean, default: false },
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

// The database itself refuses two slots of one doctor with the same start time.
slotSchema.index({ doctor: 1, startTime: 1 }, { unique: true });

export const Slot = model("Slot", slotSchema);
