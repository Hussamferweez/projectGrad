"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/supabase/client";

export default function PatientProfilePage() {
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState("");
  const [patientId, setPatientId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: authData } = await supabase.auth.getUser();
      const user = authData.user;
      if (!user) return;
      setUserId(user.id);
      setEmail(user.email ?? "");

      const [{ data: profile }, { data: patient }] = await Promise.all([
        supabase.from("profiles").select("full_name,phone").eq("id", user.id).maybeSingle(),
        supabase.from("patients").select("id,first_name,last_name,phone").eq("user_id", user.id).maybeSingle()
      ]);

      if (profile) {
        setFullName(profile.full_name ?? "");
        setPhone(profile.phone ?? "");
      }

      if (patient) {
        setPatientId(patient.id);
        setFullName(`${patient.first_name} ${patient.last_name}`);
        setPhone(patient.phone ?? "");
      }
    };
    void load();
  }, []);

  const saveProfile = async () => {
    if (!userId) return;
    setLoading(true);

    const supabase = createClient();
    const [firstName, ...rest] = fullName.split(" ");
    const lastName = rest.join(" ");

    const [{ error: profileError }, { error: patientError }] = await Promise.all([
      supabase.from("profiles").update({ full_name: fullName, phone }).eq("id", userId),
      patientId
        ? supabase.from("patients").update({ first_name: firstName || "Patient", last_name: lastName || "User", phone }).eq("id", patientId)
        : Promise.resolve({ error: null })
    ]);

    setLoading(false);

    if (profileError || patientError) {
      toast.error(profileError?.message || patientError?.message || "Unable to update profile");
      return;
    }

    toast.success("Profile updated");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Full Name</Label>
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Email</Label>
          <Input value={email} disabled />
        </div>
        <div className="space-y-2">
          <Label>Phone</Label>
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <Button onClick={saveProfile} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
        </Button>
      </CardContent>
    </Card>
  );
}
