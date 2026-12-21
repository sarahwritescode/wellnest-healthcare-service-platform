import type { Request, Response } from "express";
import mongoose from "mongoose";
import type { AdminAppointmentList, AdminDoctorList, AdminUserList, DoctorReview, UserUpdate, PageQuery } from "@wellnest/shared";
import { Appointment } from "../models/appointment.model";
import { ContactMessage } from "../models/contact-message.model";
import { DoctorProfile } from "../models/doctor-profile.model";
import { Payment } from "../models/payment.model";
import { User } from "../models/user.model";
import { AppError } from "../utils/app-error";
import { escapeRegex } from "../utils/escape-regex";

const pageInfo = (page: number, limit: number, total: number) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

// Admins see everything, including license details, so they can check them.
export async function listDoctors(_req: Request, res: Response): Promise<void> {
  const { status, page, limit } = res.locals.query as AdminDoctorList;
  const filter = status ? { status } : {};
  const [doctors, total] = await Promise.all([
    DoctorProfile.find(filter)
      .sort({ createdAt: -1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "name email isActive"),
    DoctorProfile.countDocuments(filter),
  ]);
  res.json({ success: true, message: "Doctors", data: { doctors, pagination: pageInfo(page, limit, total) } });
}

export async function reviewDoctor(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const { status } = req.body as DoctorReview;
  const profile = mongoose.isValidObjectId(id)
    ? await DoctorProfile.findByIdAndUpdate(id, { status }, { returnDocument: "after" })
    : null;
  if (!profile) throw new AppError(404, "Doctor not found");
  res.json({ success: true, message: `Doctor ${status}`, data: { profile } });
}

export async function listUsers(_req: Request, res: Response): Promise<void> {
  const { role, search, page, limit } = res.locals.query as AdminUserList;
  const pattern = search ? new RegExp(escapeRegex(search), "i") : undefined;
  const filter = {
    ...(role && { role }),
    ...(pattern && { $or: [{ name: pattern }, { email: pattern }] }),
  };
  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, message: "Users", data: { users, pagination: pageInfo(page, limit, total) } });
}

export async function updateUser(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  // Stops an admin from locking themselves out by mistake.
  if (id === req.user!.id) throw new AppError(409, "You cannot change your own account");
  const user = mongoose.isValidObjectId(id)
    ? await User.findByIdAndUpdate(id, req.body as UserUpdate, { returnDocument: "after" })
    : null;
  if (!user) throw new AppError(404, "User not found");
  res.json({ success: true, message: "User updated", data: { user } });
}

// Transaction audit: every payment that reached Stripe.
export async function listPayments(_req: Request, res: Response): Promise<void> {
  const { page, limit } = res.locals.query as PageQuery;
  const filter = { status: { $ne: "unpaid" as const } };
  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .sort({ paidAt: -1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("patient", "name email")
      .populate("doctor", "name"),
    Payment.countDocuments(filter),
  ]);
  res.json({ success: true, message: "Payments", data: { payments, pagination: pageInfo(page, limit, total) } });
}

// Every appointment on the platform, newest first, optionally only one status.
export async function listAppointments(_req: Request, res: Response): Promise<void> {
  const { status, page, limit } = res.locals.query as AdminAppointmentList;
  const filter = status ? { status } : {};
  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .sort({ startTime: -1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Appointment.countDocuments(filter),
  ]);
  res.json({ success: true, message: "Appointments", data: { appointments, pagination: pageInfo(page, limit, total) } });
}

// Messages sent through the Contact page, newest first.
export async function listMessages(_req: Request, res: Response): Promise<void> {
  const { page, limit } = res.locals.query as PageQuery;
  const [messages, total] = await Promise.all([
    ContactMessage.find()
      .sort({ createdAt: -1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    ContactMessage.countDocuments(),
  ]);
  res.json({ success: true, message: "Messages", data: { messages, pagination: pageInfo(page, limit, total) } });
}
