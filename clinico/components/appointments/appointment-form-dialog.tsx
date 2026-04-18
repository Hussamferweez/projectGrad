"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { appointmentSchema, AppointmentSchema } from "@/lib/validations";
import { dentalTreatments, services } from "@/lib/constants";
import { createClient } from "@/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface AppointmentFormDialogProps {
  doctorId: string;
  patients: Array<{ id: string; first_name: string; last_name: string }>;
  onCreated?: () => void;
}

export function AppointmentFormDialog({ doctorId, patients, onCreated }: AppointmentFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [patientQuery, setPatientQuery] = useState("");
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<AppointmentSchema>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      service: "General Checkup",
      treatment_type: "Cleaning",
      status: "scheduled",
      payment_method: "cash",
      payment_status: "pending",
      amount: 0,
      booked_by: "Front Desk",
      notes: ""
    }
  });

  const values = watch();
  const filteredPatients = useMemo(() => {
    if (!patientQuery.trim()) return patients;
    const q = patientQuery.toLowerCase();
    return patients.filter((patient) => `${patient.first_name} ${patient.last_name}`.toLowerCase().includes(q));
  }, [patientQuery, patients]);

  const onSubmit = async (data: AppointmentSchema) => {
    const supabase = createClient();
    const scheduledAt = new Date(`${data.date}T${data.time}`).toISOString();

    const { data: appointment, error } = await supabase
      .from("appointments")
      .insert({
        doctor_id: doctorId,
        patient_id: data.patient_id,
        service: data.service,
        treatment_type: data.treatment_type,
        scheduled_at: scheduledAt,
        status: data.status,
        payment_method: data.payment_method,
        payment_status: data.payment_status,
        amount: data.amount,
        booked_by: data.booked_by,
        notes: data.notes ?? null
      })
      .select("id")
      .single();

    if (error) {
      toast.error(error.message);
      return;
    }

    await supabase.from("payments").insert({
      appointment_id: appointment.id,
      doctor_id: doctorId,
      patient_id: data.patient_id,
      amount: data.amount,
      method: data.payment_method,
      status: data.payment_status,
      paid_at: data.payment_status === "paid" ? new Date().toISOString() : null
    });

    toast.success("Appointment created successfully");
    reset();
    setOpen(false);
    onCreated?.();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add New Appointment
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Appointment</DialogTitle>
          <DialogDescription>Schedule treatment, payment, and status details.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Patient</Label>
              <Link href="/doctor/patients/new" className="text-xs text-primary hover:underline">
                Add patient
              </Link>
            </div>
            <Input
              placeholder="Search patient..."
              value={patientQuery}
              onChange={(e) => setPatientQuery(e.target.value)}
            />
            <Select value={values.patient_id} onValueChange={(v) => setValue("patient_id", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select patient" />
              </SelectTrigger>
              <SelectContent>
                {filteredPatients.map((patient) => (
                  <SelectItem key={patient.id} value={patient.id}>
                    {patient.first_name} {patient.last_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.patient_id && <p className="text-sm text-destructive">{errors.patient_id.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Service</Label>
              <Select value={values.service} onValueChange={(v) => setValue("service", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {services.map((service) => (
                    <SelectItem key={service} value={service}>
                      {service}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          <div className="space-y-2">
            <Label>Treatment Type</Label>
            <Input list="treatments-list" value={values.treatment_type} onChange={(e) => setValue("treatment_type", e.target.value)} />
            <datalist id="treatments-list">
              {dentalTreatments.map((treatment) => (
                <option key={treatment} value={treatment} />
              ))}
            </datalist>
          </div>
        </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" {...register("date")} />
              {errors.date && <p className="text-sm text-destructive">{errors.date.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Time</Label>
              <Input type="time" {...register("time")} />
              {errors.time && <p className="text-sm text-destructive">{errors.time.message}</p>}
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
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Appointment"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
