// Constants used by both the web app and the API.

export const USER_ROLES = ["patient", "doctor", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

// Only these roles may be chosen on the public registration form.
// "admin" is deliberately missing: admins are never created through the public API.
export const REGISTRABLE_ROLES = ["patient", "doctor"] as const;
export type RegistrableRole = (typeof REGISTRABLE_ROLES)[number];

export const AUTH_COOKIE_NAME = "wellnest_token";

export const DEPARTMENTS = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "Dentistry",
  "General Medicine",
] as const;
export type Department = (typeof DEPARTMENTS)[number];

// A doctor profile starts as "pending" until an admin reviews it.
export const DOCTOR_STATUSES = ["pending", "approved", "rejected"] as const;
export type DoctorStatus = (typeof DOCTOR_STATUSES)[number];

export const SLOT_MODES = ["online", "in-person"] as const;
export type SlotMode = (typeof SLOT_MODES)[number];

// pending = booked but not paid, confirmed = paid.
export const APPOINTMENT_STATUSES = ["pending", "confirmed", "in-progress", "completed", "cancelled"] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];
export const PAYMENT_STATUSES = ["unpaid", "paid"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const GENDERS = ["male", "female", "other"] as const;
export type Gender = (typeof GENDERS)[number];
export const GENDER_LABELS: Record<Gender, string> = { male: "Male", female: "Female", other: "Other" };

// Suggestions only: they speed up typing in the doctor profile form. Doctors can still type anything else.
export const COUNTRY_SUGGESTIONS = [
  "Bangladesh", "India", "Pakistan", "Nepal", "Sri Lanka", "United Kingdom", "United States", "Canada",
  "Australia", "United Arab Emirates", "Saudi Arabia", "Malaysia", "Singapore",
] as const;
export const CITY_SUGGESTIONS = [
  "Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna", "Barishal", "Rangpur", "Mymensingh", "Cumilla", "Gazipur", "Narayanganj",
] as const;
export const QUALIFICATION_SUGGESTIONS = ["MBBS", "BDS", "MD", "MS", "FCPS", "MRCP", "FRCS", "DCH", "DDV", "PhD"] as const;
export const LANGUAGE_SUGGESTIONS = ["Bengali", "English", "Hindi", "Urdu", "Arabic"] as const;
