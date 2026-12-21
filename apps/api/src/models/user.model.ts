import { Schema, model, type InferSchemaType } from "mongoose";
import { USER_ROLES } from "@wellnest/shared";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    // unique: true creates a unique index, so two accounts can never share an email,
    // even if two registration requests arrive at the same moment.
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false means queries do NOT return the hash unless we explicitly ask for it.
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, default: "patient", required: true },
    // Lets an admin suspend an account later without deleting it.
    isActive: { type: Boolean, default: true },
    avatarUrl: String,
    phone: String,
  },
  {
    timestamps: true,
    toJSON: {
      // Controls what res.json(user) sends: rename _id to id, drop internal fields.
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        return ret;
      },
    },
  },
);

export type UserDoc = InferSchemaType<typeof userSchema>;
export const User = model("User", userSchema);
