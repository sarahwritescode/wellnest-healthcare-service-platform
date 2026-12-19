import type { Request, Response } from "express";
import type { DoctorProfileInput } from "@wellnest/shared";
import { DoctorProfile } from "../models/doctor-profile.model";
import { AppError } from "../utils/app-error";

export async function getMyProfile(req: Request, res: Response): Promise<void> {
  const profile = await DoctorProfile.findOne({ user: req.user!.id });
  if (!profile) throw new AppError(404, "You have not created your doctor profile yet");
  res.json({ success: true, message: "Your profile", data: { profile } });
}

// Creates the profile the first time, replaces its details after that.
// The owner always comes from the login cookie, never from the request body.
export async function saveMyProfile(req: Request, res: Response): Promise<void> {
  const input = req.body as DoctorProfileInput;
  const existing = await DoctorProfile.findOne({ user: req.user!.id });

  if (!existing) {
    const profile = await DoctorProfile.create({ ...input, user: req.user!.id });
    res.status(201).json({ success: true, message: "Profile created", data: { profile } });
    return;
  }

  // An admin approved a specific license. If it changes, it must be reviewed again.
  // A rejected doctor who saves again is also sent back for review.
  const needsReview =
    existing.status === "rejected" ||
    existing.licenseNumber !== input.licenseNumber ||
    (existing.licenseDocumentUrl ?? undefined) !== input.licenseDocumentUrl;

  existing.set({
    // Optional fields left out of the request are cleared.
    licenseDocumentUrl: undefined,
    clinicName: undefined,
    bio: undefined,
    imageUrl: undefined,
    ...input,
    ...(needsReview && { status: "pending" }),
  });
  await existing.save();
  res.json({ success: true, message: "Profile updated", data: { profile: existing } });
}
