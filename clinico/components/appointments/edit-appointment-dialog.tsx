"use client";

import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { appointmentSchema, AppointmentSchema } from "@/lib/validations";
import { dentalTreatments } from "@/lib/constants";
import { createClient } from "@/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface EditAppointmentDialogProps {
  appointment: {
    id: string;
    patient_id: string;
    service: string;
    treatment_type: string;
    scheduled_at: string;
    status: "scheduled" | "in_progress" | "completed" | "cancelled";
    payment_method: "cash" | "card" | "insurance";
    payment_status: "pending" | "paid" | "failed";
    amount: number;
    booked_by: string;
    notes: string | null;
  };
  onUpdated?: () => void;
}

export function EditAppointmentDialog({ appointment, onUpdated }: EditAppointmentDialogProps) {
  const [open, setOpen] = useState(false);
  const defaults = useMemo(
    () => ({
      patient_id: appointment.patient_id,
      service: appointment.service,
      treatment_type: appointment.treatment_type,
      date: format(parseISO(appointment.scheduled_at), "yyyy-MM-dd"),
      time: format(parseISO(appointment.scheduled_at), "HH:mm"),
      status: appointment.status,
      payment_method: appointment.payment_method,
      payment_status: appointment.payment_status,
      amount: appointment.amount,
      booked_by: appointment.booked_by,
      notes: appointment.notes ?? ""
    }),
    [appointment]
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<AppointmentSchema>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: defaults
  });

  const values = watch();

  useEffect(() => {
    reset(defaults);
  }, [defaults, reset]);

  const onSubmit = async (values: AppointmentSchema) => {
    const supabase = createClient();
    const scheduledAt = new Date(`${values.date}T${values.time}`).toISOString();

    const { error } = await supabase
      .from("appointments")
      .update({
        service: values.service,
        treatment_type: values.treatment_type,
        scheduled_at: scheduledAt,
        status: values.status,
        payment_method: values.payment_method,
        payment_status: values.payment_status,
        amount: values.amount,
        booked_by: values.booked_by,
        notes: values.notes || null
      })
      .eq("id", appointment.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    await supabase
      .from("payments")
      .update({
        amount: values.amount,
        method: values.payment_method,
        status: values.payment_status,
        paid_at: values.payment_status === "paid" ? new Date().toISOString() : null
      })
      .eq("appointment_id", appointment.id);

    toast.success("Appointment updated");
    setOpen(false);
    onUpdated?.();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Pencil className="mr-1 h-4 w-4" />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Appointment</DialogTitle>
          <DialogDescription>Update appointment details and payment status.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Service</Label>
              <Input {...register("service")} />
              {errors.service && <p className="text-sm text-destructive">{errors.service.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Treatment Type</Label>
              <Input list="edit-treatments-list" {...register("treatment_type")} />
              <datalist id="edit-treatments-list">
                {dentalTreatments.map((treatment) => (
                  <option key={treatment} value={treatment} />
                ))}
              </datalist>
              {errors.treatment_type && <p className="text-sm text-destructive">{errors.treatment_type.message}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" {...register("date")} />
            </div>
            <div className="space-y-2">
              <Label>Time</Label>
              <Input type="time" {...register("time")} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={values.status} onValueChange={(v: AppointmentSchema["status"]) => setValue("status", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Booked By</Label>
              <Input {...register("booked_by")} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Payment Method</Label>
              <Select value={values.payment_method} onValueChange={(v: AppointmentSchema["payment_method"]) => setValue("payment_method", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="insurance">Insurance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Payment Status</Label>
              <Select value={values.payment_status} onValueChange={(v: AppointmentSchema["payment_status"]) => setValue("payment_status", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input type="number" step="0.01" {...register("amount")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea rows={3} {...register("notes")} />
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
