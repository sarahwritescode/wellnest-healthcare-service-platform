import type { Request, Response } from "express";
import mongoose from "mongoose";
import type { BookingInput, ProgressInput } from "@wellnest/shared";
import { Appointment } from "../models/appointment.model";
import { DoctorProfile } from "../models/doctor-profile.model";
import { Slot } from "../models/slot.model";
import { User } from "../models/user.model";
import { closeOpenCheckouts } from "../services/payment.service";
import { AppError } from "../utils/app-error";

const NOT_FOUND = "Appointment not found";

export async function bookAppointment(req: Request, res: Response): Promise<void> {
  const { slotId, symptoms } = req.body as BookingInput;
  const patient = req.user!;

  // A transaction: either BOTH the slot is taken and the appointment is saved, or neither.
  let appointment;
  await mongoose.connection.transaction(async (session) => {
    // Find a free future slot and mark it booked in ONE step, so two patients cannot both get it.
    const slot = await Slot.findOneAndUpdate(
      { _id: slotId, isBooked: false, startTime: { $gt: new Date() } },
      { isBooked: true },
      { session, returnDocument: "after" },
    );
    if (!slot) throw new AppError(409, "This time slot is no longer available");

    const approved = await DoctorProfile.exists({ user: slot.doctor, status: "approved" }).session(session);
    const active = await User.exists({ _id: slot.doctor, role: "doctor", isActive: true }).session(session);
    // Throwing cancels the transaction, so the slot becomes free again.
    if (!approved || !active) throw new AppError(409, "This doctor is not accepting bookings");

    [appointment] = await Appointment.create(
      [
        {
          patient: patient.id,
          patientName: patient.name,
          doctor: slot.doctor,
          doctorName: slot.doctorName,
          clinicName: slot.clinicName,
          slot: slot._id,
          startTime: slot.startTime,
          endTime: slot.endTime,
          fee: slot.fee,
          mode: slot.mode,
          symptoms,
        },
      ],
      { session },
    );
  });

  res.status(201).json({ success: true, message: "Appointment booked", data: { appointment } });
}

// The patient's own appointments, newest first.
export async function listMyAppointments(req: Request, res: Response): Promise<void> {
  const appointments = await Appointment.find({ patient: req.user!.id }).sort({ startTime: -1 }).limit(200);
  res.json({ success: true, message: "Your appointments", data: { appointments } });
}

export async function listQueue(req: Request, res: Response): Promise<void> {
  const appointments = await Appointment.find({ doctor: req.user!.id, status: { $ne: "cancelled" } })
    .sort({ startTime: 1 })
    .limit(200);
  res.json({ success: true, message: "Your patient queue", data: { appointments } });
}

export async function cancelAppointment(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  if (!mongoose.isValidObjectId(id)) throw new AppError(404, NOT_FOUND);
  const mine = { _id: id, patient: req.user!.id };
  if (await Appointment.exists(mine)) await closeOpenCheckouts(id);

  let appointment;
  await mongoose.connection.transaction(async (session) => {
    appointment = await Appointment.findOneAndUpdate(
      { ...mine, status: "pending" },
      { status: "cancelled" },
      { session, returnDocument: "after" },
    );
    if (!appointment) {
      const exists = await Appointment.exists(mine).session(session);
      throw exists
        ? new AppError(409, "Only pending appointments can be cancelled")
        : new AppError(404, NOT_FOUND);
    }
    // Free the slot so someone else can book it.
    await Slot.updateOne({ _id: appointment.slot }, { isBooked: false }, { session });
  });

  res.json({ success: true, message: "Appointment cancelled", data: { appointment } });
}

// confirmed -> in-progress -> completed. No step can be skipped.
export async function updateProgress(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  if (!mongoose.isValidObjectId(id)) throw new AppError(404, NOT_FOUND);
  const { status } = req.body as ProgressInput;
  const mine = { _id: id, doctor: req.user!.id };
  const requiredNow = status === "in-progress" ? "confirmed" : "in-progress";

  const appointment = await Appointment.findOneAndUpdate(
    { ...mine, status: requiredNow },
    { status },
    { returnDocument: "after" },
  );
  if (!appointment) {
    throw (await Appointment.exists(mine))
      ? new AppError(409, `The appointment must be ${requiredNow} before it can be marked ${status}`)
      : new AppError(404, NOT_FOUND);
  }
  res.json({ success: true, message: "Appointment updated", data: { appointment } });
}
