"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PatientForm } from "@/components/patients/patient-form";
import { createClient } from "@/supabase/client";

export default function NewPatientPage() {
  const router = useRouter();
  const [doctorId, setDoctorId] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (data.user) setDoctorId(data.user.id);
    };
    void load();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Patient</CardTitle>
      </CardHeader>
      <CardContent>
        {doctorId && <PatientForm doctorId={doctorId} onSaved={(id) => router.push(`/doctor/patients/${id}`)} />}
      </CardContent>
    </Card>
  );
}
