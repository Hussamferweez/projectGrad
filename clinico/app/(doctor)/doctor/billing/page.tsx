"use client";

import { useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createClient } from "@/supabase/client";

interface PaymentRow {
  id: string;
  amount: number;
  method: string;
  status: string;
  paid_at: string | null;
  patient: { first_name: string; last_name: string };
  appointment: { service: string };
}

export default function DoctorBillingPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData.user?.id;
      if (!userId) return;

      const { data } = await supabase
        .from("payments")
        .select("id,amount,method,status,paid_at, patient:patients(first_name,last_name), appointment:appointments(service)")
        .eq("doctor_id", userId)
        .order("created_at", { ascending: false });

      const normalizedPayments: PaymentRow[] = (data ?? []).map((payment) => {
        const patientRelation = Array.isArray(payment.patient) ? payment.patient[0] : payment.patient;
        const appointmentRelation = Array.isArray(payment.appointment) ? payment.appointment[0] : payment.appointment;

        return {
          id: payment.id,
          amount: payment.amount,
          method: payment.method,
          status: payment.status,
          paid_at: payment.paid_at,
          patient: {
            first_name: patientRelation?.first_name ?? "",
            last_name: patientRelation?.last_name ?? ""
          },
          appointment: {
            service: appointmentRelation?.service ?? "-"
          }
        };
      });

      setPayments(normalizedPayments);
    };

    void load();
  }, []);

  const handleStripeDemo = () => {
    toast.success("Stripe demo checkout simulated successfully.");
  };

  return (
    <div className="space-y-6">
      <Card className="border-primary/20">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Billing & Payments</CardTitle>
            <CardDescription>Track collected amounts and payment statuses.</CardDescription>
          </div>
          <Button onClick={handleStripeDemo}>
            <CreditCard className="mr-2 h-4 w-4" />
            Mock Stripe Payment
          </Button>
        </CardHeader>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">
                    {payment.patient?.first_name} {payment.patient?.last_name}
                  </TableCell>
                  <TableCell>{payment.appointment?.service || "-"}</TableCell>
                  <TableCell className="capitalize">{payment.method}</TableCell>
                  <TableCell>
                    <Badge variant={payment.status === "paid" ? "success" : "warning"}>{payment.status}</Badge>
                  </TableCell>
                  <TableCell>{payment.paid_at ? format(parseISO(payment.paid_at), "MMM d, yyyy") : "-"}</TableCell>
                  <TableCell>${Number(payment.amount).toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
