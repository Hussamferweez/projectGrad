"use client";

import { format, parseISO } from "date-fns";
import { MoreHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/supabase/client";
import { EditAppointmentDialog } from "@/components/appointments/edit-appointment-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface AppointmentsTableProps {
  appointments: Array<{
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
    patient?: { first_name: string; last_name: string };
  }>;
  onUpdated?: () => void;
}

function statusVariant(status: string) {
  if (status === "completed") return "success";
  if (status === "cancelled") return "danger";
  if (status === "in_progress") return "warning";
  return "secondary";
}

export function AppointmentsTable({ appointments, onUpdated }: AppointmentsTableProps) {
  const deleteAppointment = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from("appointments").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Appointment deleted");
    onUpdated?.();
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Patient</TableHead>
          <TableHead>Service</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Time</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Payment</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead className="w-[60px]">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {appointments.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-medium">
              {item.patient?.first_name} {item.patient?.last_name}
            </TableCell>
            <TableCell>
              <div>{item.service}</div>
              <div className="text-xs text-muted-foreground">{item.treatment_type}</div>
            </TableCell>
            <TableCell>{format(parseISO(item.scheduled_at), "MMM d, yyyy")}</TableCell>
            <TableCell>{format(parseISO(item.scheduled_at), "h:mm a")}</TableCell>
            <TableCell>
              <Badge variant={statusVariant(item.status)}>{item.status.replace("_", " ")}</Badge>
            </TableCell>
            <TableCell>
              <div className="capitalize">{item.payment_method}</div>
              <Badge variant={item.payment_status === "paid" ? "success" : "warning"} className="mt-1">
                {item.payment_status}
              </Badge>
            </TableCell>
            <TableCell>${Number(item.amount).toFixed(2)}</TableCell>
            <TableCell>
              <div className="flex items-center justify-end gap-1">
                <EditAppointmentDialog
                  appointment={{
                    id: item.id,
                    patient_id: item.patient_id,
                    service: item.service,
                    treatment_type: item.treatment_type,
                    scheduled_at: item.scheduled_at,
                    status: item.status as "scheduled" | "in_progress" | "completed" | "cancelled",
                    payment_method: item.payment_method as "cash" | "card" | "insurance",
                    payment_status: item.payment_status as "pending" | "paid" | "failed",
                    amount: item.amount,
                    booked_by: item.booked_by,
                    notes: item.notes
                  }}
                  onUpdated={onUpdated}
                />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="text-destructive" onClick={() => deleteAppointment(item.id)}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
