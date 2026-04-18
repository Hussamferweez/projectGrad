import { format, parseISO } from "date-fns";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { WeeklyAppointmentsChart } from "@/components/dashboard/weekly-appointments-chart";
import { RecentAppointments } from "@/components/dashboard/recent-appointments";
import { getCurrentUserRole, getDoctorDashboardData } from "@/supabase/queries";

export default async function DoctorDashboardPage() {
  const auth = await getCurrentUserRole();
  if (!auth?.user || auth.role !== "doctor") {
    redirect("/login");
  }

  const data = await getDoctorDashboardData(auth.user.id);
  const upcomingAppointments = data.upcomingAppointments as Array<{
    id: string;
    service: string;
    status: string;
    scheduled_at: string;
    patient?: { first_name?: string; last_name?: string };
  }>;
  const recentAppointments = data.recentAppointments as Array<{
    id: string;
    service: string;
    status: string;
    scheduled_at: string;
    patient?: { first_name: string; last_name: string; phone: string };
  }>;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-gradient-to-r from-primary/10 via-cyan-100/40 to-emerald-100/40 p-5">
        <h2 className="text-lg font-semibold">Today at a Glance</h2>
        <p className="text-sm text-muted-foreground">A quick snapshot of appointments, pending tasks, and patient load.</p>
      </div>
      <StatsCards
        todayAppointments={data.todayAppointments}
        pendingAppointments={data.pendingAppointments}
        completedAppointments={data.completedAppointments}
        totalPatients={data.totalPatients}
      />

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <WeeklyAppointmentsChart appointments={data.weekAppointments} />
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Appointments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingAppointments.length ? (
              upcomingAppointments.map((appointment) => (
                <div key={appointment.id} className="rounded-lg border p-3">
                  <p className="font-medium">
                    {appointment.patient?.first_name} {appointment.patient?.last_name}
                  </p>
                  <p className="text-sm text-muted-foreground">{appointment.service}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-sm">{format(parseISO(appointment.scheduled_at), "MMM d, h:mm a")}</p>
                    <Badge variant={appointment.status === "completed" ? "success" : "secondary"}>{appointment.status}</Badge>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No upcoming appointments.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <RecentAppointments appointments={recentAppointments} />
    </div>
  );
}
