import { BarChart3, CalendarDays, CreditCard, FileText, LayoutDashboard, Settings, Users } from "lucide-react";

export const dentalTreatments = [
  "Cleaning",
  "Cavities",
  "Gum Disease",
  "Root Canal",
  "Teeth Whitening",
  "Dental Implants",
  "Orthodontics",
  "Tooth Extraction",
  "Crown",
  "Veneers"
];

export const services = [
  "General Checkup",
  "Cleaning",
  "Filling",
  "Root Canal",
  "Whitening",
  "Orthodontic Consultation",
  "Extraction",
  "Implant Consultation"
];

export const doctorSidebarItems = [
  { label: "Dashboard", href: "/doctor/dashboard", icon: LayoutDashboard },
  { label: "Patients", href: "/doctor/patients", icon: Users },
  { label: "Appointments", href: "/doctor/appointments", icon: CalendarDays },
  { label: "Medical Records", href: "/doctor/medical-records", icon: FileText },
  { label: "Billing", href: "/doctor/billing", icon: CreditCard },
  { label: "Settings", href: "/doctor/settings", icon: Settings }
];

export const patientSidebarItems = [
  { label: "Dashboard", href: "/patient/dashboard", icon: LayoutDashboard },
  { label: "My Appointments", href: "/patient/appointments", icon: CalendarDays },
  { label: "My Medical Record", href: "/patient/medical-records", icon: FileText },
  { label: "Payment History", href: "/patient/payments", icon: CreditCard },
  { label: "Profile Settings", href: "/patient/profile", icon: BarChart3 }
];
