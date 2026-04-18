import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/supabase/config";
import { createClient } from "@/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const requestedRole = requestUrl.searchParams.get("role") as "doctor" | "patient" | null;
  const origin = requestUrl.origin;

  if (!isSupabaseConfigured) {
    return NextResponse.redirect(`${origin}/login?error=missing_supabase_env`);
  }

  if (code) {
    const supabase = await createClient();
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    if (exchangeError) {
      return NextResponse.redirect(`${origin}/login?error=auth_callback`);
    }

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (user) {
      let role: "doctor" | "patient" =
        (user.user_metadata?.role as "doctor" | "patient" | undefined) ?? requestedRole ?? "patient";

      const { data: profile, error: profileLookupError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileLookupError) {
        return NextResponse.redirect(`${origin}/login?error=profile_lookup`);
      }

      if (profile?.role) role = profile.role;

      const { error: upsertProfileError } = await supabase.from("profiles").upsert({
        id: user.id,
        role,
        full_name: user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "Clinico User",
        phone: null
      });
      if (upsertProfileError) {
        return NextResponse.redirect(`${origin}/login?error=profile_upsert`);
      }

      if (role === "patient") {
        const { data: existingPatient, error: existingPatientError } = await supabase
          .from("patients")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (existingPatientError) {
          return NextResponse.redirect(`${origin}/login?error=patient_lookup`);
        }

        if (!existingPatient) {
          const fullName = (user.user_metadata?.full_name as string | undefined) ?? "Patient User";
          const nameParts = fullName.split(" ");

          const { error: insertPatientError } = await supabase.from("patients").insert({
            user_id: user.id,
            doctor_id: null,
            first_name: nameParts[0] ?? "Patient",
            last_name: nameParts.slice(1).join(" ") || "User",
            email: user.email ?? "",
            date_of_birth: "1990-01-01",
            gender: "other",
            phone: "",
            allergies: []
          });

          if (insertPatientError) {
            return NextResponse.redirect(`${origin}/login?error=patient_insert`);
          }
        }
      }

      return NextResponse.redirect(`${origin}${role === "doctor" ? "/doctor/dashboard" : "/patient/dashboard"}`);
    }
  }

  return NextResponse.redirect(`${origin}/login`);
}
