"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Plus,
  DollarSign,
  AlertTriangle,
  Clock,
  CheckCircle,
  Bell,
} from "lucide-react";
import { toast } from "sonner";
import { addPayment } from "@/store/slices/salesSlice";

const initialPayments = [
  {
    id: "PAY-001",
    client: "Skyline Builders",
    amount: 45000,
    dueDate: "2026-03-20",
    status: "Paid",
    invoice: "INV-1024",
    paidDate: "2026-03-15",
    mode: "Bank Transfer",
  },
  {
    id: "PAY-002",
    client: "Urban Estate Pvt Ltd",
    amount: 90000,
    dueDate: "2026-03-05",
    status: "Overdue",
    invoice: "INV-1025",
    paidDate: null,
    mode: null,
  },
  {
    id: "PAY-003",
    client: "Metro Builders",
    amount: 125000,
    dueDate: "2026-03-25",
    status: "Pending",
    invoice: "INV-1026",
    paidDate: null,
    mode: null,
  },
  {
    id: "PAY-004",
    client: "Global Infra",
    amount: 78000,
    dueDate: "2026-03-02",
    status: "Overdue",
    invoice: "INV-1027",
    paidDate: null,
    mode: null,
  },
  {
    id: "PAY-005",
    client: "City Developers",
    amount: 200000,
    dueDate: "2026-03-10",
    status: "Paid",
    invoice: "INV-1028",
    paidDate: "2026-03-08",
    mode: "Cheque",
  },
];

const paymentModes = ["Bank Transfer", "Cheque", "Cash", "UPI", "RTGS/NEFT"];

export default function PaymentTrackingPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { activeProject } = useSelector((state) => state.projects);

  const [payments, setPayments] = useState(initialPayments);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newPayment, setNewPayment] = useState({
    client: "",
    amount: "",
    invoice: "",
    dueDate: "",
    mode: "",
  });

  const formatCurrency = (amount) => {
    return amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Paid":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            <CheckCircle className="h-3 w-3 mr-1" />
            Paid
          </Badge>
        );
      case "Overdue":
        return (
          <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Overdue
          </Badge>
        );
      case "Pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Summary calculations
  const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
  const paidAmount = payments.filter((p) => p.status === "Paid").reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = payments.filter((p) => p.status === "Pending").reduce((sum, p) => sum + p.amount, 0);
  const overdueAmount = payments.filter((p) => p.status === "Overdue").reduce((sum, p) => sum + p.amount, 0);

  const handleAddPayment = () => {
    if (!newPayment.client || !newPayment.amount || !newPayment.invoice) {
      toast.error("Please fill all required fields");
      return;
    }

    const payment = {
      id: `PAY-${Date.now().toString().slice(-4)}`,
      ...newPayment,
      amount: parseFloat(newPayment.amount),
      status: "Pending",
      paidDate: null,
    };

    setPayments([...payments, payment]);
    dispatch(addPayment(payment));
    setIsAddDialogOpen(false);
    setNewPayment({ client: "", amount: "", invoice: "", dueDate: "", mode: "" });
    toast.success("Payment record added successfully!");
  };

  const handleSendReminder = (client) => {
    toast.success(`Payment reminder sent to ${client}`);
  };

  if (!activeProject) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <Card className="w-full max-w-md text-center">
            <CardHeader>
              <CardTitle>No Project Selected</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Please select a project to track payments.
              </p>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-6 border-b pb-4 flex flex-col sm:flex-row justify-between sm:items-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-0">
            Payment Tracking
          </h1>
          <Button
            variant="outline"
            onClick={() => router.push("/sales")}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Sales Dashboard
          </Button>
        </header>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <Card className="border-l-4 border-blue-500">
            <CardContent className="p-5">
              <p className="text-sm font-medium text-gray-600">Total Outstanding</p>
              <p className="text-2xl font-bold text-blue-800">{formatCurrency(totalAmount)}</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-green-500">
            <CardContent className="p-5">
              <p className="text-sm font-medium text-gray-600">Paid</p>
              <p className="text-2xl font-bold text-green-800">{formatCurrency(paidAmount)}</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-yellow-500">
            <CardContent className="p-5">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-800">{formatCurrency(pendingAmount)}</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-red-500">
            <CardContent className="p-5">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-gray-600">Overdue</p>
                {overdueAmount > 0 && <AlertTriangle className="h-4 w-4 text-red-500" />}
              </div>
              <p className="text-2xl font-bold text-red-800">{formatCurrency(overdueAmount)}</p>
            </CardContent>
          </Card>
        </div>

        {/* Payments Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <CardTitle className="text-xl">Payment Records</CardTitle>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 bg-lime-600 hover:bg-lime-700">
                    <Plus className="h-4 w-4" />
                    Add Payment
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Payment Record</DialogTitle>
                    <DialogDescription>
                      Record a new payment entry for tracking.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Client Name *</Label>
                      <Input
                        value={newPayment.client}
                        onChange={(e) =>
                          setNewPayment({ ...newPayment, client: e.target.value })
                        }
                        placeholder="Enter client name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Invoice Number *</Label>
                      <Input
                        value={newPayment.invoice}
                        onChange={(e) =>
                          setNewPayment({ ...newPayment, invoice: e.target.value })
                        }
                        placeholder="INV-XXXX"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Amount (₹) *</Label>
                      <Input
                        type="number"
                        value={newPayment.amount}
                        onChange={(e) =>
                          setNewPayment({ ...newPayment, amount: e.target.value })
                        }
                        placeholder="0"
                        min="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Due Date</Label>
                      <Input
                        type="date"
                        value={newPayment.dueDate}
                        onChange={(e) =>
                          setNewPayment({ ...newPayment, dueDate: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Payment Mode</Label>
                      <Select
                        value={newPayment.mode}
                        onValueChange={(value) =>
                          setNewPayment({ ...newPayment, mode: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select mode" />
                        </SelectTrigger>
                        <SelectContent>
                          {paymentModes.map((mode) => (
                            <SelectItem key={mode} value={mode}>
                              {mode}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddPayment} className="bg-lime-600 hover:bg-lime-700">
                      Add Payment
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-100">
                    <TableHead>Client</TableHead>
                    <TableHead>Invoice</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Mode</TableHead>
                    <TableHead className="text-center">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">{payment.client}</TableCell>
                      <TableCell className="text-indigo-600">{payment.invoice}</TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatCurrency(payment.amount)}
                      </TableCell>
                      <TableCell>{payment.dueDate}</TableCell>
                      <TableCell>{getStatusBadge(payment.status)}</TableCell>
                      <TableCell>{payment.mode || "-"}</TableCell>
                      <TableCell className="text-center">
                        {payment.status === "Overdue" && (
                          <Button
                            size="sm"
                            variant="destructive"
                            className="gap-1"
                            onClick={() => handleSendReminder(payment.client)}
                          >
                            <Bell className="h-3 w-3" />
                            Remind
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
