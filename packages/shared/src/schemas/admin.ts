import { z } from "zod";
import { APPOINTMENT_STATUSES, DOCTOR_STATUSES, USER_ROLES } from "../constants";

const paging = {
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
};

export const pageSchema = z.object(paging);
export const adminDoctorListSchema = z.object({ status: z.enum(DOCTOR_STATUSES).optional(), ...paging });
export const adminUserListSchema = z.object({
  role: z.enum(USER_ROLES).optional(),
  search: z.string().trim().max(80).optional(), // part of a name or email
  ...paging,
});

export const adminAppointmentListSchema = z.object({ status: z.enum(APPOINTMENT_STATUSES).optional(), ...paging });

export const doctorReviewSchema = z.object({ status: z.enum(["approved", "rejected"]) });

// Suspend or reactivate (isActive), and/or change the role.
export const userUpdateSchema = z
  .object({ isActive: z.boolean().optional(), role: z.enum(USER_ROLES).optional() })
  .refine((u) => u.isActive !== undefined || u.role !== undefined, { message: "Nothing to change" });

export type PageQuery = z.infer<typeof pageSchema>;
export type AdminDoctorList = z.infer<typeof adminDoctorListSchema>;
export type AdminAppointmentList = z.infer<typeof adminAppointmentListSchema>;
export type AdminUserList = z.infer<typeof adminUserListSchema>;
export type DoctorReview = z.infer<typeof doctorReviewSchema>;
export type UserUpdate = z.infer<typeof userUpdateSchema>;
