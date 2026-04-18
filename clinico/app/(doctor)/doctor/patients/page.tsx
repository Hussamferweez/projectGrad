import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PatientsTable } from "@/components/patients/patients-table";
import { getCurrentUserRole, getDoctorPatients } from "@/supabase/queries";

export const dynamic = "force-dynamic";

export default async function DoctorPatientsPage() {
  const auth = await getCurrentUserRole();
  if (!auth?.user || auth.role !== "doctor") {
    redirect("/login");
  }

  const patients = await getDoctorPatients(auth.user.id);
  const rows = patients as Array<{
    id: string;
    first_name: string;
    last_name: string;
    phone: string;
    last_visit: string | null;
    visits_count: number;
  }>;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Patients</CardTitle>
        <Button asChild>
          <Link href="/doctor/patients/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Patient
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <PatientsTable patients={rows} />
      </CardContent>
    </Card>
  );
}
