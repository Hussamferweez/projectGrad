export type Role = "doctor" | "patient";

export type AppointmentStatus = "scheduled" | "completed" | "cancelled" | "in_progress";
export type PaymentStatus = "paid" | "pending" | "failed";
export type PaymentMethod = "cash" | "card" | "insurance";

export interface Profile {
  id: string;
  role: Role;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Patient {
  id: string;
  doctor_id: string | null;
  user_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  date_of_birth: string;
  gender: "male" | "female" | "other";
  phone: string;
  notes: string | null;
  allergies: string[] | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  medical_alerts: string | null;
  last_visit: string | null;
  visits_count: number;
  created_at: string;
}

export interface Appointment {
  id: string;
  doctor_id: string;
  patient_id: string;
  service: string;
  treatment_type: string;
  scheduled_at: string;
  status: AppointmentStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  amount: number;
  booked_by: string;
  notes: string | null;
  created_at: string;
  patient?: Pick<Patient, "id" | "first_name" | "last_name" | "phone" | "email">;
}

export interface Payment {
  id: string;
  appointment_id: string | null;
  doctor_id: string;
  patient_id: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paid_at: string | null;
  created_at: string;
}
