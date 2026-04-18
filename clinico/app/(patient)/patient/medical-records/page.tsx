"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/supabase/client";

interface PatientRecord {
  allergies: string[] | null;
  medical_alerts: string | null;
  notes: string | null;
}

export default function PatientMedicalRecordsPage() {
  const [record, setRecord] = useState<PatientRecord | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData.user?.id;
      if (!userId) return;

      const { data } = await supabase
        .from("patients")
        .select("allergies,medical_alerts,notes")
        .eq("user_id", userId)
        .maybeSingle();
      if (data) setRecord(data);
    };
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Allergies</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {record?.allergies?.length ? (
              record.allergies.map((allergy) => (
                <Badge key={allergy} variant="warning">
                  {allergy}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No allergies recorded.</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Medical Alerts</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">{record?.medical_alerts || "No medical alerts available."}</CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Clinical Notes</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">{record?.notes || "No clinical notes available."}</CardContent>
      </Card>
    </div>
  );
}
