"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function DoctorSettingsPage() {
  const [clinicName, setClinicName] = useState("Clinico Dental Center");
  const [clinicAddress, setClinicAddress] = useState("123 Smile Street, Medical City");
  const [signature, setSignature] = useState("Dr. Sarah Johnson, DDS");

  const saveSettings = () => {
    toast.success("Settings saved");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Clinic Settings</CardTitle>
        <CardDescription>Configure clinic profile and default appointment preferences.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Clinic Name</Label>
          <Input value={clinicName} onChange={(e) => setClinicName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Clinic Address</Label>
          <Textarea value={clinicAddress} onChange={(e) => setClinicAddress(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Doctor Signature</Label>
          <Input value={signature} onChange={(e) => setSignature(e.target.value)} />
        </div>
        <Button onClick={saveSettings}>Save Settings</Button>
      </CardContent>
    </Card>
  );
}
