"use client";

import { useMemo, useState } from "react";
import { format, isSameDay, parseISO } from "date-fns";
import { DayPicker } from "react-day-picker";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AppointmentCalendarProps {
  appointments: Array<{
    id: string;
    scheduled_at: string;
    service: string;
    status: string;
    patient?: { first_name: string; last_name: string };
  }>;
}

function statusVariant(status: string) {
  if (status === "completed") return "success";
  if (status === "cancelled") return "danger";
  if (status === "in_progress") return "warning";
  return "secondary";
}

export function AppointmentCalendar({ appointments }: AppointmentCalendarProps) {
  const [selected, setSelected] = useState<Date | undefined>(new Date());
  const timeSlots = useMemo(() => Array.from({ length: 11 }, (_, index) => `${String(index + 8).padStart(2, "0")}:00`), []);

  const appointmentDates = useMemo(() => appointments.map((a) => parseISO(a.scheduled_at)), [appointments]);
  const selectedAppointments = useMemo(() => {
    if (!selected) return [];
    return appointments.filter((item) => isSameDay(parseISO(item.scheduled_at), selected));
  }, [appointments, selected]);

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <DayPicker
            mode="single"
            selected={selected}
            onSelect={setSelected}
            modifiers={{ booked: appointmentDates }}
            modifiersClassNames={{ booked: "bg-primary/20 rounded-full font-semibold text-primary" }}
            classNames={{ caption_label: "font-semibold" }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{selected ? format(selected, "EEEE, MMMM d, yyyy") : "Appointments"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {selectedAppointments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No appointments for this day.</p>
          ) : (
            <div className="space-y-2">
              {timeSlots.map((slot) => {
                const slotAppointments = selectedAppointments.filter(
                  (appointment) => format(parseISO(appointment.scheduled_at), "HH:00") === slot
                );
                return (
                  <div key={slot} className="grid gap-2 rounded-lg border p-3 md:grid-cols-[80px_1fr]">
                    <p className="text-sm font-medium text-muted-foreground">{slot}</p>
                    <div className="space-y-2">
                      {slotAppointments.length === 0 ? (
                        <p className="rounded-md border border-dashed px-3 py-2 text-sm text-muted-foreground">Available</p>
                      ) : (
                        slotAppointments.map((appointment) => (
                          <div key={appointment.id} className="rounded-md border bg-primary/5 p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="font-medium">
                                  {appointment.patient?.first_name} {appointment.patient?.last_name}
                                </p>
                                <p className="text-sm text-muted-foreground">{appointment.service}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-medium">{format(parseISO(appointment.scheduled_at), "h:mm a")}</p>
                                <Badge variant={statusVariant(appointment.status)}>{appointment.status.replace("_", " ")}</Badge>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
