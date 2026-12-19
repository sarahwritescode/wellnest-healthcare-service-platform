import type { Request, Response } from "express";
import mongoose from "mongoose";
import type { DoctorSearch } from "@wellnest/shared";
import { DoctorProfile } from "../models/doctor-profile.model";
import { Slot } from "../models/slot.model";
import { User } from "../models/user.model";
import { AppError } from "../utils/app-error";

// Only these fields are shown to the public. License details stay private.
const PUBLIC_FIELDS = "user department city consultationFee experienceYears qualifications clinicName bio imageUrl";

const SORT_ORDERS = {
  newest: { createdAt: -1 },
  fee_asc: { consultationFee: 1 },
  fee_desc: { consultationFee: -1 },
  experience: { experienceYears: -1 },
} as const;

// Makes typed text safe to use in a pattern, so characters like ( or * have no special meaning.
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function searchDoctors(_req: Request, res: Response): Promise<void> {
  const { search, department, city, minFee, maxFee, sort, page, limit } = res.locals.query as DoctorSearch;

  // Suspended doctors are hidden.
  const suspended = await User.find({ role: "doctor", isActive: false }).distinct("_id");
  const conditions: Record<string, unknown>[] = [{ status: "approved" }, { user: { $nin: suspended } }];

  if (search) {
    const matches = await User.find({ role: "doctor", name: new RegExp(escapeRegex(search), "i") }).distinct("_id");
    conditions.push({ user: { $in: matches } });
  }
  if (department) conditions.push({ department });
  if (city) conditions.push({ city: new RegExp(`^${escapeRegex(city)}`, "i") });
  if (minFee !== undefined) conditions.push({ consultationFee: { $gte: minFee } });
  if (maxFee !== undefined) conditions.push({ consultationFee: { $lte: maxFee } });

  const filter = { $and: conditions };

  // skip = how many results the earlier pages used, limit = how many fit on one page.
  const [doctors, total] = await Promise.all([
    DoctorProfile.find(filter)
      .select(PUBLIC_FIELDS)
      .sort({ ...SORT_ORDERS[sort], _id: 1 }) // _id breaks ties, so pages never repeat a doctor
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "name"),
    DoctorProfile.countDocuments(filter),
  ]);

  res.json({
    success: true,
    message: "Doctors",
    data: { doctors, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } },
  });
}

// One doctor's public page, with the times that can still be booked.
export async function getDoctor(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const doctor = mongoose.isValidObjectId(id)
    ? await DoctorProfile.findOne({ _id: id, status: "approved" }).select(PUBLIC_FIELDS)
    : null;
  if (!doctor) throw new AppError(404, "Doctor not found");

  const user = await User.findOne({ _id: doctor.user, isActive: true }).select("name");
  if (!user) throw new AppError(404, "Doctor not found");

  const slots = await Slot.find({ doctor: user._id, isBooked: false, startTime: { $gt: new Date() } })
    .sort({ startTime: 1 })
    .limit(100);

  res.json({
    success: true,
    message: "Doctor",
    data: { doctor: { ...doctor.toJSON(), user: { id: user.id, name: user.name } }, slots },
  });
}
