"use client";

import { useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createClient } from "@/supabase/client";

interface PaymentRow {
  id: string;
  amount: number;
  method: string;
  status: string;
  paid_at: string | null;
}

export default function PatientPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData.user?.id;
      if (!userId) return;

      const { data: patient } = await supabase.from("patients").select("id").eq("user_id", userId).maybeSingle();
      if (!patient) return;

      const { data } = await supabase
        .from("payments")
        .select("id,amount,method,status,paid_at")
        .eq("patient_id", patient.id)
        .order("created_at", { ascending: false });

      const normalizedPayments: PaymentRow[] = (data ?? []).map((payment) => ({
        id: payment.id,
        amount: payment.amount,
        method: payment.method,
        status: payment.status,
        paid_at: payment.paid_at
      }));

      setPayments(normalizedPayments);
    };
    void load();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment History</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell>{payment.paid_at ? format(parseISO(payment.paid_at), "MMM d, yyyy") : "-"}</TableCell>
                <TableCell className="capitalize">{payment.method}</TableCell>
                <TableCell>
                  <Badge variant={payment.status === "paid" ? "success" : "warning"}>{payment.status}</Badge>
                </TableCell>
                <TableCell>${Number(payment.amount).toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
