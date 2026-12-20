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
