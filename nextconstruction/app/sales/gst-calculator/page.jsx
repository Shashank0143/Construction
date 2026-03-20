"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Calculator, ArrowRight, ArrowLeftRight } from "lucide-react";

const stateOptions = [
  { code: "MH", name: "Maharashtra" },
  { code: "GJ", name: "Gujarat" },
  { code: "DL", name: "Delhi" },
  { code: "HR", name: "Haryana" },
  { code: "KA", name: "Karnataka" },
  { code: "PB", name: "Punjab" },
  { code: "UP", name: "Uttar Pradesh" },
  { code: "TN", name: "Tamil Nadu" },
  { code: "RJ", name: "Rajasthan" },
  { code: "WB", name: "West Bengal" },
  { code: "CH", name: "Chandigarh (UT)" },
];

const gstRates = [
  { value: 0.05, label: "5% GST" },
  { value: 0.12, label: "12% GST" },
  { value: 0.18, label: "18% GST (Construction Services)" },
  { value: 0.28, label: "28% GST" },
];

export default function GSTCalculatorPage() {
  const router = useRouter();
  const { activeProject } = useSelector((state) => state.projects);

  const [formData, setFormData] = useState({
    taxableAmount: 100000,
    gstRate: 0.18,
    supplyState: "MH",
    recipientState: "MH",
  });

  const { taxableAmount, gstRate, supplyState, recipientState } = formData;
  const amount = parseFloat(taxableAmount) || 0;
  const rate = parseFloat(gstRate) || 0;
  const isInterState = supplyState !== recipientState;
  const totalGST = amount * rate;

  let igst = 0,
    cgst = 0,
    sgst = 0;

  if (isInterState) {
    igst = totalGST;
  } else {
    cgst = totalGST / 2;
    sgst = totalGST / 2;
  }

  const grandTotal = amount + totalGST;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const formatCurrency = (value) => {
    return value.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    });
  };

  const getStateName = (code) => {
    return stateOptions.find((s) => s.code === code)?.name || code;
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
                Please select a project to use the GST calculator.
              </p>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-4 sm:p-6 max-w-5xl mx-auto">
        {/* Header */}
        <header className="mb-6 border-b pb-4 flex flex-col sm:flex-row justify-between sm:items-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-0">
            GST Calculation Tool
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Input Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-indigo-700 flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Transaction Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Taxable Amount */}
              <div className="space-y-2">
                <Label htmlFor="taxableAmount">Taxable Value (Base Amount)</Label>
                <Input
                  type="number"
                  id="taxableAmount"
                  name="taxableAmount"
                  value={formData.taxableAmount}
                  onChange={handleInputChange}
                  min="0"
                  step="1000"
                  className="text-xl font-bold"
                />
              </div>

              {/* GST Rate */}
              <div className="space-y-2">
                <Label>Applicable GST Rate</Label>
                <Select
                  value={String(formData.gstRate)}
                  onValueChange={(value) => handleSelectChange("gstRate", parseFloat(value))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {gstRates.map((r) => (
                      <SelectItem key={r.value} value={String(r.value)}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500">
                  Rate is typically based on HSN/SAC code of goods/services.
                </p>
              </div>

              {/* State Selection */}
              <div className="space-y-4">
                <h3 className="text-md font-medium text-gray-700 flex items-center gap-2">
                  <ArrowLeftRight className="h-4 w-4" />
                  Location for GST Determination
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="supplyState" className="text-xs">
                      State of Supply (Your Location)
                    </Label>
                    <Select
                      value={formData.supplyState}
                      onValueChange={(value) => handleSelectChange("supplyState", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {stateOptions.map((state) => (
                          <SelectItem key={state.code} value={state.code}>
                            {state.name} ({state.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="recipientState" className="text-xs">
                      State of Recipient/Project
                    </Label>
                    <Select
                      value={formData.recipientState}
                      onValueChange={(value) => handleSelectChange("recipientState", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {stateOptions.map((state) => (
                          <SelectItem key={state.code} value={state.code}>
                            {state.name} ({state.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Result Card */}
          <Card className="bg-indigo-50 border-indigo-200">
            <CardHeader>
              <CardTitle className="text-xl text-indigo-700">GST Calculation Result</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Transaction Type Badge */}
              <div className="p-4 bg-indigo-100 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-bold text-lg text-indigo-800">Transaction Type:</span>
                  <Badge
                    variant={isInterState ? "destructive" : "default"}
                    className={`text-sm font-extrabold ${
                      isInterState ? "bg-red-200 text-red-800 hover:bg-red-200" : "bg-green-200 text-green-800 hover:bg-green-200"
                    }`}
                  >
                    {isInterState ? "Inter-State (IGST)" : "Intra-State (CGST + SGST)"}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">
                  {isInterState
                    ? `Since State of Supply (${getStateName(supplyState)}) ≠ Recipient State (${getStateName(recipientState)}), IGST is applied.`
                    : `Since State of Supply (${getStateName(supplyState)}) = Recipient State (${getStateName(recipientState)}), CGST and SGST are applied.`}
                </p>
              </div>

              {/* Detailed Breakdown */}
              <div className="space-y-2">
                <div className="flex justify-between py-1">
                  <span className="text-gray-900 font-bold">Taxable Value</span>
                  <span className="font-bold">{formatCurrency(amount)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-500">GST Rate</span>
                  <span>{rate * 100}%</span>
                </div>

                <div className="border-t my-3 border-dashed border-indigo-300"></div>

                {/* IGST Row */}
                <div className="flex justify-between py-1">
                  <span className={isInterState ? "text-red-600 font-bold" : "text-gray-400"}>
                    IGST @ {rate * 100}%
                  </span>
                  <span className={isInterState ? "text-red-600 font-bold" : "text-gray-400"}>
                    {formatCurrency(igst)}
                  </span>
                </div>

                {/* CGST/SGST Rows */}
                <div className="flex justify-between py-1">
                  <span className={!isInterState ? "text-green-600" : "text-gray-400"}>
                    CGST @ {(rate * 100) / 2}%
                  </span>
                  <span className={!isInterState ? "text-green-600" : "text-gray-400"}>
                    {formatCurrency(cgst)}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className={!isInterState ? "text-green-600" : "text-gray-400"}>
                    SGST @ {(rate * 100) / 2}%
                  </span>
                  <span className={!isInterState ? "text-green-600" : "text-gray-400"}>
                    {formatCurrency(sgst)}
                  </span>
                </div>

                <div className="border-t my-3 border-dashed border-indigo-300"></div>

                {/* Totals */}
                <div className="flex justify-between py-1">
                  <span className="text-indigo-800 font-extrabold">Total Tax Payable</span>
                  <span className="text-indigo-800 font-extrabold">{formatCurrency(totalGST)}</span>
                </div>

                <div className="border-t-2 border-indigo-300 pt-3 mt-2">
                  <div className="flex justify-between">
                    <span className="text-xl font-bold text-indigo-900">
                      GRAND TOTAL (Inclusive of GST)
                    </span>
                    <span className="text-xl font-bold text-indigo-900">
                      {formatCurrency(grandTotal)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Info Card */}
        <Card className="mt-6 bg-gray-50">
          <CardContent className="p-4 text-sm text-gray-600">
            <p className="font-medium mb-2">Important Notes:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>
                <strong>Inter-State Supply:</strong> When goods/services move between different states (IGST applies)
              </li>
              <li>
                <strong>Intra-State Supply:</strong> When goods/services are supplied within the same state (CGST + SGST applies)
              </li>
              <li>For construction services, the standard rate is 18% GST</li>
              <li>Actual rates may vary based on specific HSN/SAC codes</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
