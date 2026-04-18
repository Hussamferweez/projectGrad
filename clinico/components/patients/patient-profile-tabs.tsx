import { format, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface PatientProfileTabsProps {
  patient: {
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
  appointments: Array<{
    id: string;
    service: string;
    treatment_type: string;
    scheduled_at: string;
    status: string;
    amount: number;
  }>;
  payments: Array<{
    id: string;
    amount: number;
    method: string;
    status: string;
    paid_at: string | null;
  }>;
}

export function PatientProfileTabs({ patient, appointments, payments }: PatientProfileTabsProps) {
  return (
    <Tabs defaultValue="profile" className="space-y-4">
      <TabsList className="h-auto flex-wrap justify-start">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="medical">Medical</TabsTrigger>
        <TabsTrigger value="appointments">Appointments</TabsTrigger>
        <TabsTrigger value="documents">Documents</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
        <TabsTrigger value="communications">Communications</TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        <Card>
          <CardHeader>
            <CardTitle>Patient Profile</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Info label="Full Name" value={`${patient.first_name} ${patient.last_name}`} />
            <Info label="Email" value={patient.email} />
            <Info label="Phone" value={patient.phone || "-"} />
            <Info label="Date of Birth" value={patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : "-"} />
            <Info label="Visits Count" value={String(patient.visits_count)} />
            <Info label="Patient Since" value={new Date(patient.created_at).toLocaleDateString()} />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="medical">
        <Card>
          <CardHeader>
            <CardTitle>Medical Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-medium">Allergies</p>
              {patient.allergies?.length ? (
                <div className="flex flex-wrap gap-2">
                  {patient.allergies.map((allergy) => (
                    <Badge key={allergy} variant="warning">
                      {allergy}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No recorded allergies.</p>
              )}
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Medical Alerts</p>
              <p className="text-sm text-muted-foreground">{patient.medical_alerts || "No medical alerts recorded."}</p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Clinical Notes</p>
              <p className="text-sm text-muted-foreground">{patient.notes || "No clinical notes available."}</p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Emergency Contact</p>
              <p className="text-sm text-muted-foreground">
                {patient.emergency_contact_name || "-"} ({patient.emergency_contact_phone || "-"})
              </p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="appointments">
        <Card>
          <CardHeader>
            <CardTitle>Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Treatment</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.map((appointment) => (
                  <TableRow key={appointment.id}>
                    <TableCell>{format(parseISO(appointment.scheduled_at), "MMM d, yyyy h:mm a")}</TableCell>
                    <TableCell>{appointment.service}</TableCell>
                    <TableCell>{appointment.treatment_type}</TableCell>
                    <TableCell>
                      <Badge variant={appointment.status === "completed" ? "success" : "secondary"}>{appointment.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="documents">
        <Card>
          <CardHeader>
            <CardTitle>Documents</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">Upload and management are ready via Supabase Storage. Add document module as needed.</CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="billing">
        <Card>
          <CardHeader>
            <CardTitle>Billing</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{payment.paid_at ? format(parseISO(payment.paid_at), "MMM d, yyyy") : "-"}</TableCell>
                    <TableCell className="capitalize">{payment.method}</TableCell>
                    <TableCell>
                      <Badge variant={payment.status === "paid" ? "success" : "warning"}>{payment.status}</Badge>
                    </TableCell>
                    <TableCell>${Number(payment.amount).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="communications">
        <Card>
          <CardHeader>
            <CardTitle>Communications</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Communication feed placeholder ready for email/SMS integration. Add channel logs and templates to extend this section.
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}
