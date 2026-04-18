"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Bell, Menu } from "lucide-react";
import { Role } from "@/types";
import { doctorSidebarItems, patientSidebarItems } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/common/theme-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

const titleMap: Record<string, string> = {
  dashboard: "Dashboard",
  patients: "Patients",
  appointments: "Appointments",
  "medical-records": "Medical Records",
  billing: "Billing & Payments",
  calendar: "Calendar",
  settings: "Settings",
  profile: "Profile"
};

export function Topbar({ role }: { role: Role }) {
  const pathname = usePathname();
  const menuItems = role === "doctor" ? doctorSidebarItems : patientSidebarItems;
  const title = useMemo(() => {
    const segment = pathname.split("/").filter(Boolean).at(-1) ?? "dashboard";
    return titleMap[segment] ?? (role === "doctor" ? "Doctor Portal" : "Patient Portal");
  }, [pathname, role]);

  return (
    <motion.header
      initial={{ y: -8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-30 border-b bg-background/70 px-4 py-3 backdrop-blur-xl supports-[backdrop-filter]:bg-background/55 md:px-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-xl font-semibold text-transparent">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">Welcome back to Clinico</p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="rounded-full lg:hidden">
                <Menu className="h-4 w-4" />
                <span className="sr-only">Menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {menuItems.map((item) => (
                <DropdownMenuItem key={item.href} asChild>
                  <Link href={item.href}>{item.label}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="icon" className="rounded-full">
            <Bell className="h-4 w-4" />
            <span className="sr-only">Notifications</span>
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </motion.header>
  );
}
