"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, FileText, Download, CheckCircle } from "lucide-react";
import { toast } from "sonner";

const initialProjectScope = [
  {
    id: 1,
    milestone: "Excavation & Foundation",
    totalValue: 500000,
    completion: 100,
    billedPreviously: 500000,
    currentRA: 0,
  },
  {
    id: 2,
    milestone: "Superstructure (Columns & Beams)",
    totalValue: 1500000,
    completion: 70,
    billedPreviously: 600000,
    currentRA: 450000,
  },
  {
    id: 3,
    milestone: "Slab Casting (Floors 1-3)",
    totalValue: 800000,
    completion: 100,
    billedPreviously: 800000,
    currentRA: 0,
  },
  {
    id: 4,
    milestone: "MEP First Fix",
    totalValue: 900000,
    completion: 40,
    billedPreviously: 0,
    currentRA: 360000,
  },
  {
    id: 5,
    milestone: "Internal Finishings & Paint",
    totalValue: 1200000,
    completion: 5,
    billedPreviously: 0,
    currentRA: 60000,
  },
];

export default function RABillingPage() {
  const router = useRouter();
  const { activeProject } = useSelector((state) => state.projects);
  const [projectScope, setProjectScope] = useState(initialProjectScope);
  const [raBillNumber] = useState("RA-2025-004");

  const calculateCurrentRA = (item) => {
    const workDoneValue = item.totalValue * (item.completion / 100);
    return Math.max(0, workDoneValue - item.billedPreviously);
  };

  const handleCompletionChange = (id, newCompletion) => {
    const updatedScope = projectScope.map((item) => {
      if (item.id === id) {
        const updatedItem = {
          ...item,
          completion: Math.min(100, Math.max(0, Number(newCompletion) || 0)),
        };
        updatedItem.currentRA = calculateCurrentRA(updatedItem);
        return updatedItem;
      }
      return item;
    });
    setProjectScope(updatedScope);
  };

  const totalCurrentRA = projectScope.reduce((sum, item) => sum + item.currentRA, 0);
  const totalGrossProjectValue = projectScope.reduce((sum, item) => sum + item.totalValue, 0);
  const totalBilledPreviously = projectScope.reduce((sum, item) => sum + item.billedPreviously, 0);

  const retentionRate = 0.05;
  const retentionAmount = totalCurrentRA * retentionRate;
  const netBillableAmount = totalCurrentRA - retentionAmount;

  const formatCurrency = (amount) => {
    return amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    });
  };

  const handleFinalizeRA = () => {
    toast.success(`RA Bill ${raBillNumber} generated successfully!`);
    router.push("/sales");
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
                Please select a project to manage RA billing.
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
            Progress (RA) Billing - {raBillNumber}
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

        {/* Project Context */}
        <Card className="mb-6 bg-purple-50 border-purple-200">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-semibold text-gray-700">Client:</span>{" "}
                City Development Corp
              </div>
              <div>
                <span className="font-semibold text-gray-700">Project:</span>{" "}
                {activeProject.name}
              </div>
              <div>
                <span className="font-semibold text-gray-700">Total Contract Value:</span>{" "}
                {formatCurrency(totalGrossProjectValue)}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* RA Billing Details Table */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-xl">Milestone Completion Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-purple-100">
                    <TableHead className="min-w-[180px]">Milestone / Work Item</TableHead>
                    <TableHead className="text-right min-w-[120px]">Total Value</TableHead>
                    <TableHead className="text-center min-w-[200px]">Completion (%)</TableHead>
                    <TableHead className="text-right min-w-[120px]">Billed Previously</TableHead>
                    <TableHead className="text-right min-w-[140px] text-purple-700">
                      Current RA Value
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projectScope.map((item) => (
                    <TableRow key={item.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">{item.milestone}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.totalValue)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Slider
                            value={[item.completion]}
                            onValueChange={(value) =>
                              handleCompletionChange(item.id, value[0])
                            }
                            max={100}
                            step={5}
                            className="flex-1"
                          />
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={item.completion}
                            onChange={(e) =>
                              handleCompletionChange(item.id, e.target.value)
                            }
                            className="w-16 text-center"
                          />
                          <span className="text-gray-600">%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-gray-500">
                        {formatCurrency(item.billedPreviously)}
                      </TableCell>
                      <TableCell
                        className={`text-right font-bold ${
                          item.currentRA > 0 ? "text-purple-700" : "text-gray-400"
                        }`}
                      >
                        {formatCurrency(item.currentRA)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Summary and Document Generation Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Billing Summary */}
          <Card className="lg:col-span-2 bg-gray-50">
            <CardHeader>
              <CardTitle className="text-lg border-b pb-2">
                RA Bill Financial Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-700">Total Billed To Date (Previous RAs)</span>
                <span className="font-semibold">{formatCurrency(totalBilledPreviously)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Current Billable Value (Gross)</span>
                <span className="font-semibold">{formatCurrency(totalCurrentRA)}</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>Retention ({retentionRate * 100}%)</span>
                <span>-{formatCurrency(retentionAmount)}</span>
              </div>
              <div className="border-t border-purple-300 pt-3 mt-3">
                <div className="flex justify-between text-xl font-bold text-purple-800">
                  <span>Net Amount for RA Bill No. 4</span>
                  <span>{formatCurrency(netBillableAmount)}</span>
                </div>
              </div>
              <p className="mt-4 text-xs text-gray-500">
                *Taxes (GST/TDS) and further deductions must be applied to the net
                billable amount during final processing.
              </p>
            </CardContent>
          </Card>

          {/* Document Generation */}
          <Card className="bg-purple-100 border-purple-300">
            <CardHeader>
              <CardTitle className="text-lg text-purple-800">
                Generate Documents Package
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-purple-700">
                Ensure all required supporting formats are generated automatically for
                the client.
              </p>
              <ul className="text-sm space-y-2 text-purple-700 list-disc list-inside">
                <li>Customer RA Bill</li>
                <li>Payment Advice Note</li>
                <li>Cumulative Sheet</li>
                <li>Reconciliation Statement</li>
              </ul>
              <div className="flex flex-col gap-2">
                <Button variant="outline" className="gap-2">
                  <Download className="h-4 w-4" />
                  Preview Documents
                </Button>
                <Button
                  onClick={handleFinalizeRA}
                  className="gap-2 bg-purple-600 hover:bg-purple-700"
                >
                  <CheckCircle className="h-4 w-4" />
                  Finalize & Generate RA Bill
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
