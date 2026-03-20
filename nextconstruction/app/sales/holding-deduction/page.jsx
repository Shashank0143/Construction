"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Edit, Save, X, Wrench, AlertTriangle, CheckCircle } from "lucide-react";
import { toast } from "sonner";

const initialRates = [
  { type: "Vendor", rate: 5, description: "Standard vendor holding tax" },
  { type: "Sub-Contractor", rate: 7, description: "Sub-contractor withholding" },
  { type: "Professional", rate: 10, description: "Professional withholding" },
];

const initialRecords = [
  {
    id: 1,
    name: "Sharma Contractors",
    amount: 45000,
    rate: 5,
    deducted: 2250,
    dueDate: "2026-04-12",
    paid: false,
  },
  {
    id: 2,
    name: "Techno Solutions",
    amount: 82000,
    rate: 7,
    deducted: 5740,
    dueDate: "2026-03-28",
    paid: true,
  },
  {
    id: 3,
    name: "Elite Engineers",
    amount: 120000,
    rate: 10,
    deducted: 12000,
    dueDate: "2026-04-20",
    paid: false,
  },
  {
    id: 4,
    name: "Metro Electricals",
    amount: 55000,
    rate: 5,
    deducted: 2750,
    dueDate: "2026-03-25",
    paid: false,
  },
  {
    id: 5,
    name: "Global Plumbing Services",
    amount: 68000,
    rate: 7,
    deducted: 4760,
    dueDate: "2026-03-10",
    paid: true,
  },
];

export default function HoldingDeductionPage() {
  const router = useRouter();
  const { activeProject } = useSelector((state) => state.projects);

  const [rates, setRates] = useState(initialRates);
  const [records, setRecords] = useState(initialRecords);
  const [isEditing, setIsEditing] = useState(false);

  const today = new Date();

  const formatCurrency = (amount) => {
    return amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    });
  };

  const handleRateChange = (index, newValue) => {
    const updated = [...rates];
    updated[index].rate = parseFloat(newValue) || 0;
    setRates(updated);
  };

  const saveNewRates = () => {
    setIsEditing(false);
    toast.success("Holding deduction rates updated successfully!");
  };

  const getStatus = (item) => {
    if (item.paid) return "Paid";
    const due = new Date(item.dueDate);
    if (due < today) return "Overdue";
    return "Pending";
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
      default:
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
            Pending
          </Badge>
        );
    }
  };

  // Summary calculations
  const totalDeducted = records.reduce((a, b) => a + b.deducted, 0);
  const paidToGovt = records.filter((r) => r.paid).reduce((a, b) => a + b.deducted, 0);
  const overdueCount = records.filter((r) => getStatus(r) === "Overdue").length;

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
                Please select a project to manage holding deductions.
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
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-0 flex items-center gap-2">
            <Wrench className="h-7 w-7 text-pink-500" />
            Holding Deduction Management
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
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Summary</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <Card className="border-l-4 border-blue-500">
              <CardContent className="p-5">
                <p className="text-sm text-gray-600">Total Deducted</p>
                <p className="text-2xl font-bold text-blue-700">
                  {formatCurrency(totalDeducted)}
                </p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-green-500">
              <CardContent className="p-5">
                <p className="text-sm text-gray-600">Paid To Government</p>
                <p className="text-2xl font-bold text-green-700">
                  {formatCurrency(paidToGovt)}
                </p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-red-500">
              <CardContent className="p-5">
                <div className="flex items-center gap-2">
                  <p className="text-sm text-gray-600">Overdue Alerts</p>
                  {overdueCount > 0 && <AlertTriangle className="h-4 w-4 text-red-500" />}
                </div>
                <p className="text-2xl font-bold text-red-700">{overdueCount} Cases</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Rate Configuration */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <CardTitle className="text-xl">Holding Deduction Rates</CardTitle>
              <Button
                variant={isEditing ? "destructive" : "default"}
                onClick={() => setIsEditing(!isEditing)}
                className="gap-2"
              >
                {isEditing ? (
                  <>
                    <X className="h-4 w-4" />
                    Cancel
                  </>
                ) : (
                  <>
                    <Edit className="h-4 w-4" />
                    Edit Rates
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-100">
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-center">Rate (%)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rates.map((r, i) => (
                    <TableRow key={i} className="hover:bg-gray-50">
                      <TableCell className="font-medium">{r.type}</TableCell>
                      <TableCell className="text-gray-600">{r.description}</TableCell>
                      <TableCell className="text-center">
                        {isEditing ? (
                          <Input
                            type="number"
                            value={r.rate}
                            onChange={(e) => handleRateChange(i, e.target.value)}
                            className="w-20 text-center bg-yellow-50 border-yellow-300 mx-auto"
                            min="0"
                            max="100"
                          />
                        ) : (
                          <span className="font-bold">{r.rate}%</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {isEditing && (
              <div className="flex justify-end mt-6">
                <Button
                  onClick={saveNewRates}
                  className="gap-2 bg-indigo-700 hover:bg-indigo-800"
                >
                  <Save className="h-4 w-4" />
                  Save New Rates
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Deduction Records */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Holding Deduction Records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-100">
                    <TableHead>Vendor / Contractor</TableHead>
                    <TableHead className="text-right">Invoice Amount</TableHead>
                    <TableHead className="text-center">Rate (%)</TableHead>
                    <TableHead className="text-right">Amount Deducted</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((record) => {
                    const status = getStatus(record);
                    return (
                      <TableRow
                        key={record.id}
                        className={`hover:bg-gray-50 ${status === "Overdue" ? "bg-red-50" : ""}`}
                      >
                        <TableCell className="font-medium">{record.name}</TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(record.amount)}
                        </TableCell>
                        <TableCell className="text-center">{record.rate}%</TableCell>
                        <TableCell className="text-right font-semibold text-indigo-600">
                          {formatCurrency(record.deducted)}
                        </TableCell>
                        <TableCell>{record.dueDate}</TableCell>
                        <TableCell>{getStatusBadge(status)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="mt-6 bg-pink-50 border-pink-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-pink-800 mb-2">About Holding Deductions</h3>
            <ul className="text-sm text-pink-700 space-y-1 list-disc list-inside">
              <li>Holding deductions are amounts withheld from vendor payments</li>
              <li>Typically applied for snag points, defects, or pending deliverables</li>
              <li>Must be released upon satisfactory completion of work</li>
              <li>Overdue deductions should be deposited to avoid penalties</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
