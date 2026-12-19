import type { Request, Response } from "express";
import type { ReviewInput } from "@wellnest/shared";
import { Appointment } from "../models/appointment.model";
import { Review } from "../models/review.model";
import { AppError } from "../utils/app-error";

export async function createReview(req: Request, res: Response): Promise<void> {
  const { appointmentId, rating, comment } = req.body as ReviewInput;

  // Only your own visit, and only after it happened. This prevents fake reviews.
  const appointment = await Appointment.findOne({ _id: appointmentId, patient: req.user!.id });
  if (!appointment) throw new AppError(404, "Appointment not found");
  if (appointment.status !== "completed") throw new AppError(409, "You can review only a completed appointment");

  try {
    const review = await Review.create({
      appointment: appointment._id,
      patient: req.user!.id,
      doctor: appointment.doctor,
      rating,
      comment,
    });
    res.status(201).json({ success: true, message: "Thank you for your review", data: { review } });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) throw new AppError(409, "You already reviewed this appointment");
    throw err;
  }
}
