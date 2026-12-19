import type { Request, Response } from "express";
import { Types } from "mongoose";
import { Appointment } from "../models/appointment.model";
import { DoctorProfile } from "../models/doctor-profile.model";
import { Payment } from "../models/payment.model";
import { Review } from "../models/review.model";
import { User } from "../models/user.model";

// An aggregation pipeline is a list of steps that the database runs in order:
//   $match   keeps only the documents we want
//   $group   combines them and adds up totals
//   $project chooses and renames what is returned

// Money that arrived and was not refunded, per month.
const revenueByMonth = (match: Record<string, unknown>) =>
  Payment.aggregate<{ month: string; revenue: number }>([
    { $match: { ...match, status: "paid" } },
    { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$paidAt" } }, revenue: { $sum: "$amount" } } },
    { $project: { _id: 0, month: "$_id", revenue: 1 } },
    { $sort: { month: 1 } },
  ]);

// Number of appointments per month, not counting cancelled ones. Months are in UTC.
const appointmentsByMonth = (match: Record<string, unknown>) =>
  Appointment.aggregate<{ month: string; appointments: number }>([
    { $match: { ...match, status: { $ne: "cancelled" } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$startTime" } }, appointments: { $sum: 1 } } },
    { $project: { _id: 0, month: "$_id", appointments: 1 } },
    { $sort: { month: 1 } },
  ]);

const total = <T>(rows: T[], value: (row: T) => number) => rows.reduce((sum, row) => sum + value(row), 0);

// A doctor's own numbers.
export async function operatorAnalytics(req: Request, res: Response): Promise<void> {
  // Aggregation does not convert text to an id by itself, so we do it here.
  const doctor = new Types.ObjectId(req.user!.id);

  const [revenue, appointments, ratings] = await Promise.all([
    revenueByMonth({ doctor }),
    appointmentsByMonth({ doctor }),
    Review.aggregate<{ average: number; count: number }>([
      { $match: { doctor } },
      { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
      { $project: { _id: 0, average: { $round: ["$average", 1] }, count: 1 } },
    ]),
  ]);

  res.json({
    success: true,
    message: "Your statistics",
    data: {
      totalRevenue: total(revenue, (r) => r.revenue),
      totalAppointments: total(appointments, (a) => a.appointments),
      averageRating: ratings[0]?.average ?? null,
      reviewCount: ratings[0]?.count ?? 0,
      revenueByMonth: revenue,
      appointmentsByMonth: appointments,
    },
  });
}

// Numbers for the whole platform.
export async function adminAnalytics(_req: Request, res: Response): Promise<void> {
  const [revenue, appointments, totalUsers, activeAppointments, topSpecialties] = await Promise.all([
    revenueByMonth({}),
    appointmentsByMonth({}),
    User.countDocuments(),
    Appointment.countDocuments({ status: { $in: ["pending", "confirmed", "in-progress"] } }),
    Appointment.aggregate<{ department: string; appointments: number }>([
      { $match: { status: { $ne: "cancelled" } } },
      // $lookup joins each appointment to its doctor's profile to find the department.
      { $lookup: { from: DoctorProfile.collection.name, localField: "doctor", foreignField: "user", as: "profile" } },
      { $unwind: "$profile" },
      { $group: { _id: "$profile.department", appointments: { $sum: 1 } } },
      { $project: { _id: 0, department: "$_id", appointments: 1 } },
      { $sort: { appointments: -1, department: 1 } },
    ]),
  ]);

  res.json({
    success: true,
    message: "Platform statistics",
    data: {
      totalRevenue: total(revenue, (r) => r.revenue),
      totalUsers,
      activeAppointments,
      topSpecialties,
      revenueByMonth: revenue,
      appointmentsByMonth: appointments,
    },
  });
}
