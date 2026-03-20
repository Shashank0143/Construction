"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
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
import { ArrowLeft, Edit, Save, X, Calendar, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { updateTdsRate, updateTdsCompliance } from "@/store/slices/salesSlice";

const initialTdsRates = [
  {
    section: "194C",
    description: "Payment to Contractors (Individual/HUF)",
    rate: 1.0,
    threshold: 30000,
    type: "Vendor",
  },
  {
    section: "194C",
    description: "Payment to Contractors (Company/Firm)",
    rate: 2.0,
    threshold: 30000,
    type: "Vendor",
  },
  {
    section: "194J",
    description: "Professional or Technical Services",
    rate: 10.0,
    threshold: 30000,
    type: "Sub-Contractor",
  },
  {
    section: "194I",
    description: "Rent for Plant & Machinery",
    rate: 2.0,
    threshold: 240000,
    type: "Vendor",
  },
  {
    section: "194H",
    description: "Commission or Brokerage",
    rate: 5.0,
    threshold: 15000,
    type: "Agent",
  },
];

export default function TDSManagementPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { activeProject } = useSelector((state) => state.projects);

  const [tdsRates, setTdsRates] = useState(initialTdsRates);
  const [complianceData, setComplianceData] = useState({
    deducted: 155000,
    deposited: 140000,
    pendingChallans: 3,
    nextDueDate: "10/04/2026",
  });
  const [isEditing, setIsEditing] = useState(false);

  const handleRateChange = (index, newRate) => {
    const updatedRates = [...tdsRates];
    updatedRates[index].rate = newRate;
    setTdsRates(updatedRates);
  };

  const handleSaveRates = () => {
    dispatch(updateTdsRate(tdsRates));
    setIsEditing(false);
    toast.success("TDS configuration updated successfully!");
  };

  const formatCurrency = (amount) => {
    return amount.toLocaleString("en-IN");
  };

  const pendingDeposit = complianceData.deducted - complianceData.deposited;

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
                Please select a project to manage TDS.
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
            TDS Management & Compliance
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

        {/* Compliance Summary Dashboard */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Compliance Status (Current Period)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {/* Total Deducted */}
            <Card className="border-l-4 border-indigo-500">
              <CardContent className="p-5">
                <p className="text-sm font-medium text-gray-600">Total TDS Deducted (₹)</p>
                <p className="text-2xl font-bold text-indigo-800">
                  {formatCurrency(complianceData.deducted)}
                </p>
              </CardContent>
            </Card>

            {/* Total Deposited */}
            <Card className="border-l-4 border-green-500">
              <CardContent className="p-5">
                <p className="text-sm font-medium text-gray-600">Total TDS Deposited (₹)</p>
                <p className="text-2xl font-bold text-green-800">
                  {formatCurrency(complianceData.deposited)}
                </p>
              </CardContent>
            </Card>

            {/* Pending Deposit */}
            <Card className="border-l-4 border-red-500">
              <CardContent className="p-5">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-gray-600">Pending Deposit (₹)</p>
                  {pendingDeposit > 0 && (
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                  )}
                </div>
                <p className="text-2xl font-bold text-red-800">
                  {formatCurrency(pendingDeposit)}
                </p>
              </CardContent>
            </Card>

            {/* Next Due Date */}
            <Card className="border-l-4 border-yellow-500">
              <CardContent className="p-5">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-gray-600">Next Filing/Deposit Due</p>
                  <Calendar className="h-4 w-4 text-yellow-600" />
                </div>
                <p className="text-2xl font-bold text-yellow-800">
                  {complianceData.nextDueDate}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* TDS Rate Configuration */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <CardTitle className="text-xl">TDS Rate Configuration (Section-wise)</CardTitle>
              <Button
                variant={isEditing ? "destructive" : "default"}
                onClick={() => setIsEditing(!isEditing)}
                className="gap-2"
              >
                {isEditing ? (
                  <>
                    <X className="h-4 w-4" />
                    Cancel Edit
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
                    <TableHead className="min-w-[100px]">Section</TableHead>
                    <TableHead className="min-w-[150px]">Recipient Type</TableHead>
                    <TableHead className="min-w-[250px]">Description</TableHead>
                    <TableHead className="text-right min-w-[120px]">Threshold (₹)</TableHead>
                    <TableHead className="text-center min-w-[100px]">Rate (%)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tdsRates.map((item, index) => (
                    <TableRow key={index} className="hover:bg-gray-50">
                      <TableCell>
                        <Badge variant="outline" className="text-indigo-600 border-indigo-300">
                          {item.section}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{item.type}</TableCell>
                      <TableCell className="text-gray-600">{item.description}</TableCell>
                      <TableCell className="text-right text-gray-500">
                        {item.threshold.toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-center">
                        {isEditing ? (
                          <Input
                            type="number"
                            value={item.rate}
                            onChange={(e) =>
                              handleRateChange(index, parseFloat(e.target.value) || 0)
                            }
                            className="w-20 text-center bg-yellow-50 border-yellow-300 font-bold mx-auto"
                            step="0.1"
                            min="0"
                          />
                        ) : (
                          <span className="font-bold">{item.rate}</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Save Button */}
            {isEditing && (
              <div className="flex justify-end mt-6">
                <Button onClick={handleSaveRates} className="gap-2 bg-indigo-600 hover:bg-indigo-700">
                  <Save className="h-4 w-4" />
                  Save New TDS Rates
                </Button>
              </div>
            )}

            <p className="mt-4 text-sm text-gray-500">
              *Note: This configuration drives the automatic TDS calculation in the Invoice
              generation form.
            </p>
          </CardContent>
        </Card>

        {/* TDS Guidelines */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-lg text-blue-800">TDS Compliance Guidelines</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-blue-700 space-y-2">
            <ul className="list-disc list-inside space-y-1">
              <li>TDS must be deposited by the 7th of the following month</li>
              <li>Quarterly returns (Form 26Q) must be filed within 31 days of quarter end</li>
              <li>Form 16A certificates must be issued to deductees quarterly</li>
              <li>Maintain proper records of all TDS deductions and deposits</li>
              <li>Non-compliance attracts interest at 1% per month</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
