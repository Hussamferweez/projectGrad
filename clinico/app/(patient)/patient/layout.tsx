import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/common/app-sidebar";
import { Topbar } from "@/components/common/topbar";
import { getCurrentUserRole } from "@/supabase/queries";

export default async function PatientLayout({ children }: { children: ReactNode }) {
  const auth = await getCurrentUserRole();

  if (!auth?.user) {
    redirect("/login");
  }

  if (auth.role !== "patient") {
    redirect("/doctor/dashboard");
  }

  return (
    <div className="min-h-screen bg-muted/20 lg:grid lg:grid-cols-[auto_1fr]">
      <AppSidebar role="patient" />
      <div className="min-w-0">
        <Topbar role="patient" />
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
