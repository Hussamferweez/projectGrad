"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Patient } from "@/types";
import { patientSchema, PatientSchema } from "@/lib/validations";
import { createClient } from "@/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface PatientFormProps {
  doctorId: string;
  patient?: Partial<Patient>;
  onSaved?: (id: string) => void;
}

export function PatientForm({ doctorId, patient, onSaved }: PatientFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<PatientSchema>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      first_name: patient?.first_name ?? "",
      last_name: patient?.last_name ?? "",
      email: patient?.email ?? "",
      date_of_birth: patient?.date_of_birth ?? "",
      gender: patient?.gender ?? "female",
      phone: patient?.phone ?? "",
      notes: patient?.notes ?? "",
      allergies: patient?.allergies?.join(", ") ?? "",
      emergency_contact_name: patient?.emergency_contact_name ?? "",
      emergency_contact_phone: patient?.emergency_contact_phone ?? "",
      medical_alerts: patient?.medical_alerts ?? ""
    }
  });

  const gender = watch("gender");

  const onSubmit = async (values: PatientSchema) => {
    const supabase = createClient();
    const payload = {
      doctor_id: doctorId,
      first_name: values.first_name,
      last_name: values.last_name,
      email: values.email,
      date_of_birth: values.date_of_birth,
      gender: values.gender,
      phone: values.phone,
      notes: values.notes || null,
      allergies: values.allergies ? values.allergies.split(",").map((item) => item.trim()) : [],
      emergency_contact_name: values.emergency_contact_name || null,
      emergency_contact_phone: values.emergency_contact_phone || null,
      medical_alerts: values.medical_alerts || null
    };

    if (patient?.id) {
      const { error } = await supabase.from("patients").update(payload).eq("id", patient.id);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Patient updated successfully");
      onSaved?.(patient.id);
      return;
    }

    const { data, error } = await supabase.from("patients").insert(payload).select("id").single();
    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Patient added successfully");
    onSaved?.(data.id);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>First Name</Label>
          <Input {...register("first_name")} />
          {errors.first_name && <p className="text-sm text-destructive">{errors.first_name.message}</p>}
        </div>
        <div className="space-y-2">
          <Label>Last Name</Label>
          <Input {...register("last_name")} />
          {errors.last_name && <p className="text-sm text-destructive">{errors.last_name.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Email</Label>
          <Input type="email" {...register("email")} />
          {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
        </div>
        <div className="space-y-2">
          <Label>Date of Birth</Label>
          <Input type="date" {...register("date_of_birth")} />
          {errors.date_of_birth && <p className="text-sm text-destructive">{errors.date_of_birth.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Gender</Label>
          <Select value={gender} onValueChange={(value: "male" | "female" | "other") => setValue("gender", value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Phone Number (with country code)</Label>
          <Input placeholder="+1 555 000 000" {...register("phone")} />
          {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Allergies</Label>
        <Input placeholder="Penicillin, Latex, NSAIDs" {...register("allergies")} />
      </div>

      <div className="space-y-2">
        <Label>Medical Alerts</Label>
        <Textarea rows={2} placeholder="Diabetes, blood thinners, hypertension..." {...register("medical_alerts")} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Emergency Contact Name</Label>
          <Input {...register("emergency_contact_name")} />
        </div>
        <div className="space-y-2">
          <Label>Emergency Contact Phone</Label>
          <Input placeholder="+1 555 000 001" {...register("emergency_contact_phone")} />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Clinical Notes</Label>
        <Textarea rows={4} placeholder="Clinical notes, concerns, and treatment plan..." {...register("notes")} />
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : patient?.id ? "Save Changes" : "Add Patient"}
      </Button>
    </form>
  );
}
