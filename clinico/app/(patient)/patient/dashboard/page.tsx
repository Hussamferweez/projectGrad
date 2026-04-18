import { ReactNode } from "react";
import { format, parseISO } from "date-fns";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, ClipboardList, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/supabase/server";
import { getCurrentUserRole, getPatientByUserId } from "@/supabase/queries";

export const dynamic = "force-dynamic";

export default async function PatientDashboardPage() {
  const auth = await getCurrentUserRole();
  if (!auth?.user || auth.role !== "patient") {
    redirect("/login");
  }

  const patient = await getPatientByUserId(auth.user.id);
  const supabase = await createClient();

  const [{ data: upcomingAppointments }, { data: payments }] = await Promise.all([
    supabase
      .from("appointments")
      .select("id,service,treatment_type,status,scheduled_at")
      .eq("patient_id", patient?.id ?? "")
      .order("scheduled_at", { ascending: true })
      .limit(5),
    supabase.from("payments").select("id,amount,status").eq("patient_id", patient?.id ?? "")
  ]);

  const completed = (upcomingAppointments ?? []).filter((item) => item.status === "completed").length;
  const total = (upcomingAppointments ?? []).length;
  const progress = total ? Math.round((completed / total) * 100) : 0;
  const totalPaid = (payments ?? []).reduce((sum, row) => sum + Number(row.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-gradient-to-r from-primary/10 via-cyan-100/45 to-teal-100/50 p-5">
        <h2 className="text-lg font-semibold">Patient Overview</h2>
        <p className="text-sm text-muted-foreground">Track your next visits, treatment progress, and payment activity.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard title="Upcoming Appointments" value={String(total)} icon={<CalendarDays className="h-4 w-4" />} />
        <MetricCard title="Treatment Progress" value={`${progress}%`} icon={<ClipboardList className="h-4 w-4" />} />
        <MetricCard title="Payments Total" value={`$${totalPaid.toFixed(2)}`} icon={<CreditCard className="h-4 w-4" />} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Next Visits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(upcomingAppointments ?? []).map((appointment) => (
            <div key={appointment.id} className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-medium">{appointment.service}</p>
                <p className="text-sm text-muted-foreground">{appointment.treatment_type}</p>
              </div>
              <div className="text-right">
                <p className="text-sm">{format(parseISO(appointment.scheduled_at), "MMM d, h:mm a")}</p>
                <Badge variant={appointment.status === "completed" ? "success" : "secondary"}>{appointment.status}</Badge>
              </div>
            </div>
          ))}
          {!upcomingAppointments?.length && <p className="text-sm text-muted-foreground">No appointments yet.</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href="/patient/appointments">View Appointments</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/patient/medical-records">Open Medical Record</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/patient/payments">Check Payments</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ title, value, icon }: { title: string; value: string; icon: ReactNode }) {
  return (
    <Card className="card-lift">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm text-muted-foreground">{title}</CardTitle>
        <span className="rounded-lg bg-gradient-to-br from-primary/20 to-cyan-200/45 p-2 text-primary">{icon}</span>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}
