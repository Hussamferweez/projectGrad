"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { registerSchema, RegisterSchema } from "@/lib/validations";
import { createClient } from "@/supabase/client";
import { isSupabaseConfigured, missingSupabaseEnvMessage } from "@/supabase/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function RegisterForm() {
  const router = useRouter();
  const [googleLoading, setGoogleLoading] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      role: "patient"
    }
  });

  const role = watch("role");

  const ensurePatientRecord = async (userId: string, firstName: string, lastName: string, email: string) => {
    const supabase = createClient();
    const { data: existingPatient, error: findError } = await supabase
      .from("patients")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();

    if (findError) {
      throw new Error(findError.message);
    }

    if (!existingPatient) {
      const { error: insertError } = await supabase.from("patients").insert({
        user_id: userId,
        doctor_id: null,
        first_name: firstName,
        last_name: lastName,
        email,
        date_of_birth: "1990-01-01",
        gender: "other",
        phone: "",
        allergies: []
      });

      if (insertError) {
        throw new Error(insertError.message);
      }
    }
  };

  const onSubmit = async (values: RegisterSchema) => {
    if (!isSupabaseConfigured) {
      toast.error(missingSupabaseEnvMessage);
      return;
    }

    const supabase = createClient();
    const fullName = `${values.firstName} ${values.lastName}`;

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          role: values.role,
          full_name: fullName
        }
      }
    });

    if (error) {
      toast.error(error.message);
      return;
    }

    if (data.session) {
      if (data.user) {
        const { error: profileError } = await supabase.from("profiles").upsert({
          id: data.user.id,
          role: values.role,
          full_name: fullName,
          phone: null
        });

        if (profileError) {
          toast.error(profileError.message);
          return;
        }

        if (values.role === "patient") {
          try {
            await ensurePatientRecord(data.user.id, values.firstName, values.lastName, values.email);
          } catch (recordError) {
            toast.error(recordError instanceof Error ? recordError.message : "Failed to create patient profile");
            return;
          }
        }
      }

      toast.success("Account created successfully");
      router.push(values.role === "doctor" ? "/doctor/dashboard" : "/patient/dashboard");
      router.refresh();
      return;
    }

    toast.success("Check your email to verify your account.");
    router.push("/login");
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
        options: {
          redirectTo: `${window.location.origin}/auth/callback?role=${role}`
        }
      });
      if (error) toast.error(error.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstName">First Name</Label>
          <Input id="firstName" {...register("firstName")} />
          {errors.firstName && <p className="text-sm text-destructive">{errors.firstName.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Last Name</Label>
          <Input id="lastName" {...register("lastName")} />
          {errors.lastName && <p className="text-sm text-destructive">{errors.lastName.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" {...register("email")} />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" {...register("password")} />
        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>Role</Label>
        <Select value={role} onValueChange={(value: "doctor" | "patient") => setValue("role", value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="doctor">Doctor</SelectItem>
            <SelectItem value="patient">Patient</SelectItem>
          </SelectContent>
        </Select>
        {errors.role && <p className="text-sm text-destructive">{errors.role.message}</p>}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Account"}
      </Button>

      <Button type="button" variant="outline" className="w-full" disabled={googleLoading} onClick={signInWithGoogle}>
        {googleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Continue with Google"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
