// The shape of the data the API sends back.
export type Doctor = {
  id: string;
  user: { id: string; name: string };
  department: string;
  city: string;
  consultationFee: number;
  experienceYears: number;
  qualifications: string;
  clinicName?: string;
  bio?: string;
  imageUrl?: string;
  gender?: "male" | "female" | "other";
  country?: string;
  languages?: string[];
};

export type Slot = { id: string; startTime: string; endTime: string; fee: number; mode: "online" | "in-person" };

export type Pagination = { page: number; limit: number; total: number; totalPages: number };

export type Appointment = {
  id: string;
  doctorName: string;
  clinicName?: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "online" | "in-person";
  status: "pending" | "confirmed" | "in-progress" | "completed" | "cancelled";
  paymentStatus: "unpaid" | "paid";
};

// What a doctor sees in their patient queue: an appointment plus the patient's details.
export type QueueAppointment = Appointment & { patientName: string; symptoms?: string };

// A doctor's own slot. "isBooked" slots can no longer be changed or removed.
export type MySlot = Slot & { isBooked: boolean };

// A doctor's own professional profile. "status" is decided by an admin, never by the doctor.
export type OwnProfile = {
  id: string;
  department: string;
  city: string;
  consultationFee: number;
  experienceYears: number;
  qualifications: string;
  licenseNumber: string;
  licenseDocumentUrl?: string;
  clinicName?: string;
  bio?: string;
  imageUrl?: string;
  gender?: "male" | "female" | "other";
  country?: string;
  languages?: string[];
  status: "pending" | "approved" | "rejected";
};

export type OperatorStats = {
  totalRevenue: number;
  totalAppointments: number;
  averageRating: number | null;
  reviewCount: number;
  revenueByMonth: { month: string; revenue: number }[];
  appointmentsByMonth: { month: string; appointments: number }[];
};

// ---- Admin ----
export type AdminDoctor = Omit<OwnProfile, "bio" | "imageUrl"> & { user: { id: string; name: string; email: string; isActive: boolean } };

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "patient" | "doctor" | "admin";
  isActive: boolean;
  createdAt: string;
};

export type AdminPayment = {
  id: string;
  amount: number;
  currency: string;
  status: "unpaid" | "paid" | "refund_due" | "refunded";
  paidAt?: string;
  receiptUrl?: string;
  patient: { name: string; email: string } | null;
  doctor: { name: string } | null;
};

export type AdminAppointment = Appointment & { patientName: string };

export type AdminStats = {
  totalRevenue: number;
  totalUsers: number;
  activeAppointments: number;
  topSpecialties: { department: string; appointments: number }[];
  revenueByMonth: { month: string; revenue: number }[];
  appointmentsByMonth: { month: string; appointments: number }[];
};

export type AdminMessage = { id: string; name: string; email: string; subject: string; message: string; createdAt: string };

// What the health assistant sends back.
export type AssistantResult = {
  emergency: boolean;
  understood: boolean; // false = no keyword matched, so General Medicine is suggested as a first stop
  department: string;
  matches: { department: string; matched: string[] }[];
  alsoConsider: string | null;
  doctors: Doctor[];
};
