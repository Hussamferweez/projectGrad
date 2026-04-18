import { notFound, redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PatientForm } from "@/components/patients/patient-form";
import { PatientProfileTabs } from "@/components/patients/patient-profile-tabs";
import { getCurrentUserRole, getPatientById } from "@/supabase/queries";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PatientProfilePage({ params }: PageProps) {
  const auth = await getCurrentUserRole();
  if (!auth?.user || auth.role !== "doctor") {
    redirect("/login");
  }

  const { id } = await params;
  const result = await getPatientById(id);

  if (!result.patient) {
    notFound();
  }

  const patient = result.patient as {
    id: string;
    doctor_id: string | null;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    date_of_birth: string;
    allergies: string[] | null;
    emergency_contact_name: string | null;
    emergency_contact_phone: string | null;
    notes: string | null;
    medical_alerts: string | null;
    visits_count: number;
    created_at: string;
  };
  const appointments = result.appointments as Array<{
    id: string;
    service: string;
    treatment_type: string;
    scheduled_at: string;
    status: string;
    amount: number;
  }>;
  const payments = result.payments as Array<{
    id: string;
    amount: number;
    method: string;
    status: string;
    paid_at: string | null;
  }>;

  return (
    <div className="space-y-6">
      <PatientProfileTabs patient={patient} appointments={appointments} payments={payments} />

      <Card>
        <CardHeader>
          <CardTitle>Edit Patient Data</CardTitle>
        </CardHeader>
        <CardContent>
          <PatientForm doctorId={patient.doctor_id ?? auth.user.id} patient={patient} />
        </CardContent>
      </Card>
    </div>
  );
}
