import { format, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

function statusVariant(status: string) {
  if (status === "completed") return "success";
  if (status === "cancelled") return "danger";
  if (status === "in_progress") return "warning";
  return "secondary";
}

interface RecentAppointmentsProps {
  appointments: Array<{
    id: string;
    service: string;
    status: string;
    scheduled_at: string;
    patient?: { first_name: string; last_name: string; phone: string };
  }>;
}

export function RecentAppointments({ appointments }: RecentAppointmentsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Appointments</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patient</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.map((appointment) => (
              <TableRow key={appointment.id}>
                <TableCell className="font-medium">
                  {appointment.patient?.first_name} {appointment.patient?.last_name}
                </TableCell>
                <TableCell>{appointment.service}</TableCell>
                <TableCell>{format(parseISO(appointment.scheduled_at), "MMM d, yyyy h:mm a")}</TableCell>
                <TableCell>
                  <Badge variant={statusVariant(appointment.status)}>{appointment.status.replace("_", " ")}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
