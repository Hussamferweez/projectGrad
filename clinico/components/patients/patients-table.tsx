"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Search, Trash2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface PatientsTableProps {
  patients: Array<{
    id: string;
    first_name: string;
    last_name: string;
    phone: string;
    last_visit: string | null;
    visits_count: number;
  }>;
  onUpdated?: () => void;
}

export function PatientsTable({ patients, onUpdated }: PatientsTableProps) {
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState(patients);

  useEffect(() => {
    setRows(patients);
  }, [patients]);

  const filteredPatients = useMemo(() => {
    if (!search.trim()) return rows;
    const query = search.toLowerCase();
    return rows.filter((patient) => {
      const fullName = `${patient.first_name} ${patient.last_name}`.toLowerCase();
      return fullName.includes(query) || patient.phone?.toLowerCase().includes(query);
    });
  }, [rows, search]);

  const deletePatient = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from("patients").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRows((current) => current.filter((patient) => patient.id !== id));
    toast.success("Patient removed");
    onUpdated?.();
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search by patient name or phone..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Last Visit</TableHead>
            <TableHead>Visits</TableHead>
            <TableHead className="w-[160px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredPatients.map((patient) => (
            <TableRow key={patient.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-primary/10 p-2 text-primary">
                    <UserRound className="h-4 w-4" />
                  </span>
                  <span className="font-medium">
                    {patient.first_name} {patient.last_name}
                  </span>
                </div>
              </TableCell>
              <TableCell>{patient.phone || "-"}</TableCell>
              <TableCell>{patient.last_visit ? new Date(patient.last_visit).toLocaleDateString() : "-"}</TableCell>
              <TableCell>{patient.visits_count}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/doctor/patients/${patient.id}`}>
                      <Eye className="mr-1 h-4 w-4" />
                      View
                    </Link>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => deletePatient(patient.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
