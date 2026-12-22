import { Schema, model } from "mongoose";
import { DEPARTMENTS, DOCTOR_STATUSES, GENDERS } from "@wellnest/shared";

// Extra information about a user whose role is "doctor".
// Name and email stay in the User collection, so they are not stored twice.
const doctorProfileSchema = new Schema(
  {
    // Link to the User. unique: one profile per doctor.
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    department: { type: String, enum: DEPARTMENTS, required: true },
    // gender and country are new: older profiles do not have them until the doctor saves again.
    gender: { type: String, enum: GENDERS },
    country: String,
    languages: [String],
    city: { type: String, required: true },
    consultationFee: { type: Number, required: true },
    experienceYears: { type: Number, required: true },
    qualifications: { type: String, required: true },
    licenseNumber: { type: String, required: true },
    licenseDocumentUrl: String,
    clinicName: String,
    bio: String,
    imageUrl: String,
    status: { type: String, enum: DOCTOR_STATUSES, default: "pending", required: true },
    // Counter used to make slot changes wait their turn (see slot.controller.ts).
    slotRevision: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        delete ret.slotRevision;
        return ret;
      },
    },
  },
);

// Makes the common searches faster.
doctorProfileSchema.index({ status: 1, department: 1, consultationFee: 1 });

export const DoctorProfile = model("DoctorProfile", doctorProfileSchema);
