"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppointmentFormDialog } from "@/components/appointments/appointment-form-dialog";
import { AppointmentsTable } from "@/components/appointments/appointments-table";
import { createClient } from "@/supabase/client";

interface PatientOption {
  id: string;
  first_name: string;
  last_name: string;
}

interface AppointmentRow {
  id: string;
  patient_id: string;
  service: string;
  treatment_type: string;
  scheduled_at: string;
  status: string;
  payment_method: string;
  payment_status: string;
  amount: number;
  booked_by: string;
  notes: string | null;
  patient: { first_name: string; last_name: string };
}

export default function DoctorAppointmentsPage() {
  const [doctorId, setDoctorId] = useState("");
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [patients, setPatients] = useState<PatientOption[]>([]);

  const loadData = useCallback(async () => {
    const supabase = createClient();
    const { data: authData } = await supabase.auth.getUser();
    const userId = authData.user?.id;
    if (!userId) return;
    setDoctorId(userId);

    const [{ data: patientData }, { data: appointmentsData }] = await Promise.all([
      supabase.from("patients").select("id, first_name, last_name").eq("doctor_id", userId).order("first_name"),
      supabase
        .from("appointments")
        .select("id,patient_id,service,treatment_type,scheduled_at,status,payment_method,payment_status,amount,booked_by,notes, patient:patients(first_name,last_name)")
        .eq("doctor_id", userId)
        .order("scheduled_at")
    ]);

    const normalizedPatients: PatientOption[] = (patientData ?? []).map((patient) => ({
      id: patient.id,
      first_name: patient.first_name,
      last_name: patient.last_name
    }));

    const normalizedAppointments: AppointmentRow[] = (appointmentsData ?? []).map((appointment) => {
      const patientRelation = Array.isArray(appointment.patient) ? appointment.patient[0] : appointment.patient;

      return {
        id: appointment.id,
        patient_id: appointment.patient_id,
        service: appointment.service,
        treatment_type: appointment.treatment_type,
        scheduled_at: appointment.scheduled_at,
        status: appointment.status,
        payment_method: appointment.payment_method,
        payment_status: appointment.payment_status,
        amount: appointment.amount,
        booked_by: appointment.booked_by,
        notes: appointment.notes,
        patient: {
          first_name: patientRelation?.first_name ?? "",
          last_name: patientRelation?.last_name ?? ""
        }
      };
    });

    setPatients(normalizedPatients);
    setAppointments(normalizedAppointments);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Appointments</CardTitle>
        {doctorId && <AppointmentFormDialog doctorId={doctorId} patients={patients} onCreated={loadData} />}
      </CardHeader>
      <CardContent>
        <AppointmentsTable appointments={appointments} onUpdated={loadData} />
      </CardContent>
    </Card>
  );
}
