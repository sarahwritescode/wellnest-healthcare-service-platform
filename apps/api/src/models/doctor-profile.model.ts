import { Schema, model } from "mongoose";
import { DEPARTMENTS, DOCTOR_STATUSES } from "@wellnest/shared";

// Extra information about a user whose role is "doctor".
// Name and email stay in the User collection, so they are not stored twice.
const doctorProfileSchema = new Schema(
  {
    // Link to the User. unique: one profile per doctor.
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    department: { type: String, enum: DEPARTMENTS, required: true },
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

export const DoctorProfile = model("DoctorProfile", doctorProfileSchema);
