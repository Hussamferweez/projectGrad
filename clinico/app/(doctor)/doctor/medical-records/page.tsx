"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/supabase/client";

interface PatientRecord {
  id: string;
  first_name: string;
  last_name: string;
  allergies: string[] | null;
  notes: string | null;
  medical_alerts: string | null;
}

export default function DoctorMedicalRecordsPage() {
  const [loading, setLoading] = useState(false);
  const [doctorId, setDoctorId] = useState("");
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [allergies, setAllergies] = useState("");
  const [medicalAlerts, setMedicalAlerts] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData.user?.id;
      if (!userId) return;
      setDoctorId(userId);

      const { data } = await supabase
        .from("patients")
        .select("id,first_name,last_name,allergies,notes,medical_alerts")
        .eq("doctor_id", userId)
        .order("first_name");

      const normalizedPatients: PatientRecord[] = (data ?? []).map((patient) => ({
        id: patient.id,
        first_name: patient.first_name,
        last_name: patient.last_name,
        allergies: patient.allergies,
        notes: patient.notes,
        medical_alerts: patient.medical_alerts
      }));

      setPatients(normalizedPatients);
    };
    void load();
  }, []);

  const selectedPatient = patients.find((patient) => patient.id === selectedPatientId);

  useEffect(() => {
    if (!selectedPatient) return;
    setAllergies((selectedPatient.allergies ?? []).join(", "));
    setMedicalAlerts(selectedPatient.medical_alerts ?? "");
    setNotes(selectedPatient.notes ?? "");
  }, [selectedPatient]);

  const saveRecord = async () => {
    if (!selectedPatientId || !doctorId) return;
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("patients")
      .update({
        allergies: allergies ? allergies.split(",").map((item) => item.trim()) : [],
        medical_alerts: medicalAlerts || null,
        notes: notes || null
      })
      .eq("id", selectedPatientId)
      .eq("doctor_id", doctorId);
    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Medical record updated");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Medical Records</CardTitle>
        <CardDescription>Update allergies, alerts, and clinical notes.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Patient</Label>
          <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
            <SelectTrigger>
              <SelectValue placeholder="Select a patient" />
            </SelectTrigger>
            <SelectContent>
              {patients.map((patient) => (
                <SelectItem key={patient.id} value={patient.id}>
                  {patient.first_name} {patient.last_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Allergies (comma separated)</Label>
          <Textarea value={allergies} onChange={(e) => setAllergies(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>Medical Alerts</Label>
          <Textarea value={medicalAlerts} onChange={(e) => setMedicalAlerts(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>Clinical Notes</Label>
          <Textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <Button onClick={saveRecord} disabled={loading || !selectedPatientId}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Medical Record"}
        </Button>
      </CardContent>
    </Card>
  );
}
