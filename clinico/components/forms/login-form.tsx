"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { loginSchema, LoginSchema } from "@/lib/validations";
import { createClient } from "@/supabase/client";
import { isSupabaseConfigured, missingSupabaseEnvMessage } from "@/supabase/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const router = useRouter();
  const [googleLoading, setGoogleLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const onSubmit = async (values: LoginSchema) => {
    if (!isSupabaseConfigured) {
      toast.error(missingSupabaseEnvMessage);
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword(values);

    if (error) {
      const isEmailNotConfirmed = error.message.toLowerCase().includes("not confirmed");
      if (isEmailNotConfirmed) {
        toast.error("Email not confirmed. Please verify your email, then try again.");
        return;
      }

      toast.error(error.message);
      return;
    }

    const metadataRole = data.user?.user_metadata?.role as "doctor" | "patient" | undefined;
    let role = metadataRole;

    if (!role && data.user) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
      role = profile?.role;
    }

    if (data.user) {
      const resolvedRole = role ?? "patient";
      role = resolvedRole;
      const fullName = (data.user.user_metadata?.full_name as string | undefined) ?? data.user.email?.split("@")[0] ?? "Clinico User";

      const { error: profileError } = await supabase.from("profiles").upsert({
        id: data.user.id,
        role: resolvedRole,
        full_name: fullName,
        phone: null
      });

      if (profileError) {
        toast.error(profileError.message);
        return;
      }

      if (resolvedRole === "patient") {
        const { data: existingPatient, error: findPatientError } = await supabase
          .from("patients")
          .select("id")
          .eq("user_id", data.user.id)
          .maybeSingle();

        if (findPatientError) {
          toast.error(findPatientError.message);
          return;
        }

        if (!existingPatient) {
          const nameParts = fullName.split(" ");
          const { error: insertPatientError } = await supabase.from("patients").insert({
            user_id: data.user.id,
            doctor_id: null,
            first_name: nameParts[0] ?? "Patient",
            last_name: nameParts.slice(1).join(" ") || "User",
            email: data.user.email ?? values.email,
            date_of_birth: "1990-01-01",
            gender: "other",
            phone: "",
            allergies: []
          });

          if (insertPatientError) {
            toast.error(insertPatientError.message);
            return;
          }
        }
      }
    }

    toast.success("Welcome back!");
    router.push(role === "doctor" ? "/doctor/dashboard" : "/patient/dashboard");
    router.refresh();
  };

  const signInWithGoogle = async () => {
    if (!isSupabaseConfigured) {
      toast.error(missingSupabaseEnvMessage);
      return;
    }

    setGoogleLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` }
      });
      if (error) toast.error(error.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="doctor@clinico.com" {...register("email")} />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" placeholder="••••••••" {...register("password")} />
        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign In"}
      </Button>

      <Button type="button" variant="outline" className="w-full" disabled={googleLoading} onClick={signInWithGoogle}>
        {googleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Continue with Google"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        No account?{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          Create one
        </Link>
      </p>
    </form>
  );
}
