import type { Request, Response } from "express";
import mongoose, { type ClientSession } from "mongoose";
import type { SlotInput } from "@wellnest/shared";
import { DoctorProfile } from "../models/doctor-profile.model";
import { Slot } from "../models/slot.model";
import { AppError } from "../utils/app-error";

const NOT_FOUND = "Slot not found";

// Checking for overlap and then saving are two steps. Two requests arriving together could both
// pass the check. So both steps run in a transaction that first writes to the doctor's profile:
// MongoDB lets only one transaction write it at a time, and the other one is run again afterwards.
async function withDoctorLock<T>(
  doctorId: string,
  work: (clinicName: string | undefined, session: ClientSession) => Promise<T>,
): Promise<T> {
  let result!: T;
  await mongoose.connection.transaction(async (session) => {
    const profile = await DoctorProfile.findOneAndUpdate(
      { user: doctorId },
      { $inc: { slotRevision: 1 } },
      { session, returnDocument: "after" },
    );
    if (!profile) throw new AppError(409, "Create your doctor profile before adding slots");
    result = await work(profile.clinicName ?? undefined, session);
  });
  return result;
}

// Two times overlap when each one starts before the other ends.
// 10:00-10:30 and 10:30-11:00 only touch, so that is allowed.
async function assertNoOverlap(
  doctorId: string,
  start: Date,
  end: Date,
  session: ClientSession,
  ignoreSlotId?: string,
): Promise<void> {
  const clash = await Slot.exists({
    doctor: doctorId,
    startTime: { $lt: end },
    endTime: { $gt: start },
    ...(ignoreSlotId && { _id: { $ne: ignoreSlotId } }),
  }).session(session);
  if (clash) throw new AppError(409, "This time overlaps another of your slots");
}

// Finds a slot only if it belongs to this doctor and is not booked.
async function findEditableSlot(slotId: string, doctorId: string, session?: ClientSession) {
  if (!mongoose.isValidObjectId(slotId)) throw new AppError(404, NOT_FOUND);
  const slot = await Slot.findOne({ _id: slotId, doctor: doctorId }).session(session ?? null);
  if (!slot) throw new AppError(404, NOT_FOUND);
  if (slot.isBooked) throw new AppError(409, "A booked slot cannot be changed or removed");
  return slot;
}

export async function listMySlots(req: Request, res: Response): Promise<void> {
  // Only slots that have not ended yet, soonest first.
  const slots = await Slot.find({ doctor: req.user!.id, endTime: { $gt: new Date() } })
    .sort({ startTime: 1 })
    .limit(200);
  res.json({ success: true, message: "Your slots", data: { slots } });
}

export async function createSlot(req: Request, res: Response): Promise<void> {
  const input = req.body as SlotInput;
  const doctor = req.user!;
  const startTime = new Date(input.startTime);
  const endTime = new Date(input.endTime);

  const slot = await withDoctorLock(doctor.id, async (clinicName, session) => {
    await assertNoOverlap(doctor.id, startTime, endTime, session);
    const [created] = await Slot.create(
      [{ doctor: doctor.id, doctorName: doctor.name, clinicName, startTime, endTime, fee: input.fee, mode: input.mode }],
      { session },
    );
    return created;
  });

  res.status(201).json({ success: true, message: "Slot created", data: { slot } });
}

export async function updateSlot(req: Request, res: Response): Promise<void> {
  const input = req.body as SlotInput;
  const doctor = req.user!;
  const slotId = String(req.params.id);
  const startTime = new Date(input.startTime);
  const endTime = new Date(input.endTime);

  const slot = await withDoctorLock(doctor.id, async (clinicName, session) => {
    const existing = await findEditableSlot(slotId, doctor.id, session);
    await assertNoOverlap(doctor.id, startTime, endTime, session, slotId);
    existing.set({ doctorName: doctor.name, clinicName, startTime, endTime, fee: input.fee, mode: input.mode });
    return existing.save({ session });
  });

  res.json({ success: true, message: "Slot updated", data: { slot } });
}

export async function deleteSlot(req: Request, res: Response): Promise<void> {
  const slot = await findEditableSlot(String(req.params.id), req.user!.id);
  // isBooked is checked again inside the delete, in case someone booked it a moment ago.
  const result = await Slot.deleteOne({ _id: slot._id, isBooked: false });
  if (result.deletedCount === 0) throw new AppError(409, "A booked slot cannot be changed or removed");
  res.json({ success: true, message: "Slot removed" });
}
