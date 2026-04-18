import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

export const registerSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["doctor", "patient"])
});

export const patientSchema = z.object({
  first_name: z.string().min(2, "First name is required"),
  last_name: z.string().min(2, "Last name is required"),
  email: z.string().email("Enter a valid email"),
  date_of_birth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["male", "female", "other"]),
  phone: z.string().min(7, "Phone is required"),
  notes: z.string().optional(),
  allergies: z.string().optional(),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
  medical_alerts: z.string().optional()
});

export const appointmentSchema = z.object({
  patient_id: z.string().uuid("Select a patient"),
  service: z.string().min(2, "Service is required"),
  treatment_type: z.string().min(2, "Treatment type is required"),
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  status: z.enum(["scheduled", "in_progress", "completed", "cancelled"]),
  payment_method: z.enum(["cash", "card", "insurance"]),
  payment_status: z.enum(["pending", "paid", "failed"]),
  amount: z.coerce.number().min(0, "Amount is required"),
  booked_by: z.string().min(2, "Booked by is required"),
  notes: z.string().optional()
});

export type LoginSchema = z.infer<typeof loginSchema>;
export type RegisterSchema = z.infer<typeof registerSchema>;
export type PatientSchema = z.infer<typeof patientSchema>;
export type AppointmentSchema = z.infer<typeof appointmentSchema>;
