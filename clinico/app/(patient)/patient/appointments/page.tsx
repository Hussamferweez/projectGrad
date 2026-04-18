"use client";

import { useCallback, useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import { AppointmentCalendar } from "@/components/appointments/appointment-calendar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createClient } from "@/supabase/client";

interface AppointmentRow {
  id: string;
  scheduled_at: string;
  service: string;
  treatment_type: string;
  status: string;
  patient: { first_name: string; last_name: string };
}

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [patientId, setPatientId] = useState("");

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: authData } = await supabase.auth.getUser();
    const userId = authData.user?.id;
    if (!userId) return;

    const { data: patient } = await supabase.from("patients").select("id,first_name,last_name").eq("user_id", userId).maybeSingle();
    if (!patient) return;
    setPatientId(patient.id);

    const { data } = await supabase
      .from("appointments")
      .select("id,scheduled_at,service,treatment_type,status")
      .eq("patient_id", patient.id)
      .order("scheduled_at", { ascending: true });

    const normalized: AppointmentRow[] = (data ?? []).map((item) => ({
      ...item,
      patient: {
        first_name: patient.first_name,
        last_name: patient.last_name
      }
    }));
    setAppointments(normalized);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!patientId) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`appointments:${patientId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "appointments", filter: `patient_id=eq.${patientId}` }, () => {
        void load();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [load, patientId]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>My Appointments Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <AppointmentCalendar appointments={appointments} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appointment List</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Treatment</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appointments.map((appointment) => (
                <TableRow key={appointment.id}>
                  <TableCell>{format(parseISO(appointment.scheduled_at), "MMM d, yyyy h:mm a")}</TableCell>
                  <TableCell>{appointment.service}</TableCell>
                  <TableCell>{appointment.treatment_type}</TableCell>
                  <TableCell>
                    <Badge variant={appointment.status === "completed" ? "success" : "secondary"}>{appointment.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
