"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppointmentCalendar } from "@/components/appointments/appointment-calendar";
import { createClient } from "@/supabase/client";

interface CalendarAppointment {
  id: string;
  scheduled_at: string;
  service: string;
  status: string;
  patient: { first_name: string; last_name: string };
}

export default function DoctorCalendarPage() {
  const [appointments, setAppointments] = useState<CalendarAppointment[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData.user?.id;
      if (!userId) return;

      const { data } = await supabase
        .from("appointments")
        .select("id,scheduled_at,service,status,patient:patients(first_name,last_name)")
        .eq("doctor_id", userId)
        .order("scheduled_at", { ascending: true });

      const normalizedAppointments: CalendarAppointment[] = (data ?? []).map((appointment) => {
        const patientRelation = Array.isArray(appointment.patient) ? appointment.patient[0] : appointment.patient;

        return {
          id: appointment.id,
          scheduled_at: appointment.scheduled_at,
          service: appointment.service,
          status: appointment.status,
          patient: {
            first_name: patientRelation?.first_name ?? "",
            last_name: patientRelation?.last_name ?? ""
          }
        };
      });

      setAppointments(normalizedAppointments);
    };

    void load();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Calendar View</CardTitle>
      </CardHeader>
      <CardContent>
        <AppointmentCalendar appointments={appointments} />
      </CardContent>
    </Card>
  );
}
