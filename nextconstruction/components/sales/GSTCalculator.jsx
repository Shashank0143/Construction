"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calculator, ArrowRight, Info } from "lucide-react";

const STATE_OPTIONS = [
  { code: "MH", name: "Maharashtra" },
  { code: "GJ", name: "Gujarat" },
  { code: "DL", name: "Delhi" },
  { code: "HR", name: "Haryana" },
  { code: "KA", name: "Karnataka" },
  { code: "TN", name: "Tamil Nadu" },
  { code: "UP", name: "Uttar Pradesh" },
  { code: "RJ", name: "Rajasthan" },
  { code: "WB", name: "West Bengal" },
  { code: "PB", name: "Punjab" },
];

const GST_RATES = [
  { value: "0.18", label: "18% (Standard Rate)" },
  { value: "0.12", label: "12% (Construction Services)" },
  { value: "0.05", label: "5% (Special Cases)" },
  { value: "0", label: "0% (Exempt)" },
];

export default function GSTCalculator() {
  const [formData, setFormData] = useState({
    taxableAmount: 100000,
    gstRate: "0.18",
    supplyState: "MH",
    recipientState: "MH",
  });

  const amount = parseFloat(formData.taxableAmount) || 0;
  const rate = parseFloat(formData.gstRate) || 0;

  // Determine if Inter-State or Intra-State
  const isInterState = formData.supplyState !== formData.recipientState;

  // Calculate taxes
  const totalGST = amount * rate;
  let igst = 0;
  let cgst = 0;
  let sgst = 0;

  if (isInterState) {
    igst = totalGST;
  } else {
    cgst = totalGST / 2;
    sgst = totalGST / 2;
  }

  const grandTotal = amount + totalGST;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(value);
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-indigo-600" />
              Transaction Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="taxableAmount">Taxable Value (Base Amount)</Label>
              <Input
                id="taxableAmount"
                type="number"
                min="0"
                step="1000"
                value={formData.taxableAmount}
                onChange={(e) => handleChange("taxableAmount", e.target.value)}
                className="text-xl font-bold"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gstRate">GST Rate</Label>
              <Select
                value={formData.gstRate}
                onValueChange={(value) => handleChange("gstRate", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select GST rate" />
                </SelectTrigger>
                <SelectContent>
                  {GST_RATES.map((rate) => (
                    <SelectItem key={rate.value} value={rate.value}>
                      {rate.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Supply State (Your Location)</Label>
                <Select
                  value={formData.supplyState}
                  onValueChange={(value) => handleChange("supplyState", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATE_OPTIONS.map((state) => (
                      <SelectItem key={state.code} value={state.code}>
                        {state.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Recipient State (Client Location)</Label>
                <Select
                  value={formData.recipientState}
                  onValueChange={(value) =>
                    handleChange("recipientState", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATE_OPTIONS.map((state) => (
                      <SelectItem key={state.code} value={state.code}>
                        {state.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Transaction Type Indicator */}
            <div
              className={`p-3 rounded-lg flex items-center gap-2 ${
                isInterState
                  ? "bg-purple-50 border border-purple-200"
                  : "bg-green-50 border border-green-200"
              }`}
            >
              <ArrowRight
                className={`h-5 w-5 ${
                  isInterState ? "text-purple-600" : "text-green-600"
                }`}
              />
              <span
                className={`font-medium ${
                  isInterState ? "text-purple-700" : "text-green-700"
                }`}
              >
                {isInterState ? "Inter-State Transaction" : "Intra-State Transaction"}
              </span>
              <span
                className={`text-sm ${
                  isInterState ? "text-purple-600" : "text-green-600"
                }`}
              >
                ({isInterState ? "IGST applicable" : "CGST + SGST applicable"})
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Results Section */}
        <Card>
          <CardHeader>
            <CardTitle>Tax Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Taxable Amount */}
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Taxable Value</span>
                <span className="text-xl font-bold">
                  {formatCurrency(amount)}
                </span>
              </div>

              {/* Tax Breakdown */}
              {isInterState ? (
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                  <span className="text-purple-700">
                    IGST ({(rate * 100).toFixed(0)}%)
                  </span>
                  <span className="text-lg font-semibold text-purple-800">
                    {formatCurrency(igst)}
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-blue-700">
                      CGST ({((rate * 100) / 2).toFixed(0)}%)
                    </span>
                    <span className="text-lg font-semibold text-blue-800">
                      {formatCurrency(cgst)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <span className="text-green-700">
                      SGST ({((rate * 100) / 2).toFixed(0)}%)
                    </span>
                    <span className="text-lg font-semibold text-green-800">
                      {formatCurrency(sgst)}
                    </span>
                  </div>
                </>
              )}

              {/* Total Tax */}
              <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                <span className="text-yellow-700">Total GST</span>
                <span className="text-lg font-semibold text-yellow-800">
                  {formatCurrency(totalGST)}
                </span>
              </div>

              {/* Grand Total */}
              <div className="flex justify-between items-center p-4 bg-indigo-100 rounded-lg border-2 border-indigo-300">
                <span className="text-indigo-800 font-semibold text-lg">
                  Grand Total
                </span>
                <span className="text-2xl font-bold text-indigo-900">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5 text-blue-600" />
            GST Guidelines for Construction
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">
                Standard Rate (18%)
              </h4>
              <p className="text-sm text-blue-700">
                Applies to most construction services including civil work,
                electrical, plumbing, and finishing work.
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">
                Reduced Rate (12%)
              </h4>
              <p className="text-sm text-green-700">
                Applicable for works contracts involving construction of
                affordable housing projects.
              </p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-purple-800 mb-2">
                Input Tax Credit
              </h4>
              <p className="text-sm text-purple-700">
                ITC on inputs is available for contractors registered under GST.
                Maintain proper invoices for claiming credits.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
