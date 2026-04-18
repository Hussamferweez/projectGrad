import { startOfDay, endOfDay, startOfWeek, endOfWeek } from "date-fns";
import { resolveUserRole } from "@/lib/auth-role";
import { isSupabaseConfigured } from "@/supabase/config";
import { createClient } from "@/supabase/server";

export async function getCurrentUserRole() {
  if (!isSupabaseConfigured) return null;

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", userData.user.id)
    .maybeSingle();

  return {
    user: userData.user,
    role: resolveUserRole(profile?.role, userData.user.user_metadata?.role),
    fullName: profile?.full_name ?? userData.user.user_metadata?.full_name ?? ""
  };
}

export async function getDoctorDashboardData(doctorId: string) {
  if (!isSupabaseConfigured) {
    return {
      totalPatients: 0,
      todayAppointments: 0,
      pendingAppointments: 0,
      completedAppointments: 0,
      weekAppointments: [],
      recentAppointments: [],
      upcomingAppointments: []
    };
  }

  const supabase = await createClient();
  const now = new Date();

  const { count: totalPatients } = await supabase
    .from("patients")
    .select("*", { count: "exact", head: true })
    .eq("doctor_id", doctorId);

  const { count: todayAppointments } = await supabase
    .from("appointments")
    .select("*", { count: "exact", head: true })
    .eq("doctor_id", doctorId)
    .gte("scheduled_at", startOfDay(now).toISOString())
    .lte("scheduled_at", endOfDay(now).toISOString());

  const { count: pendingAppointments } = await supabase
    .from("appointments")
    .select("*", { count: "exact", head: true })
    .eq("doctor_id", doctorId)
    .in("status", ["scheduled", "in_progress"]);

  const { count: completedAppointments } = await supabase
    .from("appointments")
    .select("*", { count: "exact", head: true })
    .eq("doctor_id", doctorId)
    .eq("status", "completed");

  const { data: weekAppointments } = await supabase
    .from("appointments")
    .select("scheduled_at,status")
    .eq("doctor_id", doctorId)
    .gte("scheduled_at", startOfWeek(now).toISOString())
    .lte("scheduled_at", endOfWeek(now).toISOString());

  const { data: recentAppointments } = await supabase
    .from("appointments")
    .select("*, patient:patients(id,first_name,last_name,phone)")
    .eq("doctor_id", doctorId)
    .order("scheduled_at", { ascending: false })
    .limit(7);

  const { data: upcomingAppointments } = await supabase
    .from("appointments")
    .select("*, patient:patients(id,first_name,last_name,phone)")
    .eq("doctor_id", doctorId)
    .gte("scheduled_at", now.toISOString())
    .order("scheduled_at", { ascending: true })
    .limit(5);

  return {
    totalPatients: totalPatients ?? 0,
    todayAppointments: todayAppointments ?? 0,
    pendingAppointments: pendingAppointments ?? 0,
    completedAppointments: completedAppointments ?? 0,
    weekAppointments: weekAppointments ?? [],
    recentAppointments: recentAppointments ?? [],
    upcomingAppointments: upcomingAppointments ?? []
  };
}

export async function getDoctorPatients(doctorId: string) {
  if (!isSupabaseConfigured) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("patients")
    .select("*")
    .eq("doctor_id", doctorId)
    .order("created_at", { ascending: false });

  return data ?? [];
}

export async function getDoctorAppointments(doctorId: string) {
  if (!isSupabaseConfigured) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("appointments")
    .select("*, patient:patients(id,first_name,last_name,phone,email)")
    .eq("doctor_id", doctorId)
    .order("scheduled_at", { ascending: true });
  return data ?? [];
}

export async function getDoctorPayments(doctorId: string) {
  if (!isSupabaseConfigured) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("payments")
    .select("*, patient:patients(first_name,last_name), appointment:appointments(service)")
    .eq("doctor_id", doctorId)
    .order("paid_at", { ascending: false });
  return data ?? [];
}

export async function getPatientById(id: string) {
  if (!isSupabaseConfigured) {
    return {
      patient: null,
      appointments: [],
      payments: []
    };
  }

  const supabase = await createClient();

  const [patientResult, appointmentsResult, paymentsResult] = await Promise.all([
    supabase.from("patients").select("*").eq("id", id).single(),
    supabase
      .from("appointments")
      .select("*")
      .eq("patient_id", id)
      .order("scheduled_at", { ascending: false }),
    supabase.from("payments").select("*").eq("patient_id", id).order("paid_at", { ascending: false })
  ]);

  return {
    patient: patientResult.data,
    appointments: appointmentsResult.data ?? [],
    payments: paymentsResult.data ?? []
  };
}

export async function getPatientByUserId(userId: string) {
  if (!isSupabaseConfigured) return null;

  const supabase = await createClient();
  const { data } = await supabase.from("patients").select("*").eq("user_id", userId).maybeSingle();
  return data;
}
