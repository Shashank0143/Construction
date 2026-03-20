"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, FileText, Plus, Minus } from "lucide-react";
import { toast } from "sonner";
import { addDebitCreditNote } from "@/store/slices/salesSlice";

const mockInvoices = [
  { id: "INV-2025-1001", amount: 550000, date: "2025-08-15" },
  { id: "INV-2025-1002", amount: 120000, date: "2025-09-01" },
  { id: "INV-2025-1003", amount: 800000, date: "2025-09-29" },
];

const reasons = [
  { value: "Sales Return", label: "Sales Return / Goods Returned" },
  { value: "Post-Sale Discount", label: "Post-Sale Discount" },
  { value: "Price Correction", label: "Correction in Taxable Value (Over/Under Charged)" },
  { value: "Change in GST Rate", label: "Change in GST Rate" },
];

export default function DebitCreditNotesPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { activeProject } = useSelector((state) => state.projects);

  const [noteType, setNoteType] = useState("Credit");
  const [formData, setFormData] = useState({
    originalInvoiceId: "",
    dateOfIssue: new Date().toISOString().slice(0, 10),
    reason: "",
    taxableAdjustment: 0,
    gstRate: 0.18,
    description: "",
  });

  const isCreditNote = noteType === "Credit";

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSelectChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const resetForm = () => {
    setFormData({
      originalInvoiceId: "",
      dateOfIssue: new Date().toISOString().slice(0, 10),
      reason: "",
      taxableAdjustment: 0,
      gstRate: 0.18,
      description: "",
    });
    setNoteType("Credit");
  };

  // Calculations
  const taxableAmount = parseFloat(formData.taxableAdjustment) || 0;
  const gstRate = parseFloat(formData.gstRate) || 0;
  const totalGST = taxableAmount * gstRate;
  const cgst = totalGST / 2;
  const sgst = totalGST / 2;
  const totalNoteValue = taxableAmount + totalGST;

  const formatCurrency = (amount) => {
    return amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.originalInvoiceId || !formData.reason || taxableAmount <= 0) {
      toast.error("Please select an invoice, provide a reason, and enter a valid amount.");
      return;
    }

    const noteId = `${noteType === "Credit" ? "CN" : "DN"}-${Date.now().toString().slice(-6)}`;

    const newNote = {
      id: noteId,
      type: noteType,
      originalInvoiceId: formData.originalInvoiceId,
      dateOfIssue: formData.dateOfIssue,
      reason: formData.reason,
      description: formData.description,
      taxableAdjustment: taxableAmount,
      gstRate: gstRate,
      totalGST,
      cgst,
      sgst,
      totalNoteValue,
      createdAt: new Date().toISOString(),
    };

    dispatch(addDebitCreditNote(newNote));
    toast.success(`${noteType} Note ${noteId} created successfully!`);
    resetForm();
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
                Please select a project to issue debit/credit notes.
              </p>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  const noteTheme = {
    cardBorder: isCreditNote ? "border-l-4 border-red-400" : "border-l-4 border-green-400",
    bgColor: isCreditNote ? "bg-red-50" : "bg-green-50",
    textColor: isCreditNote ? "text-red-700" : "text-green-700",
    buttonBg: isCreditNote ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700",
  };

  return (
    <MainLayout>
      <div className="p-4 sm:p-6 max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-6 border-b pb-4 flex flex-col sm:flex-row justify-between sm:items-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-0">
            Issue Debit / Credit Note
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

        {/* Main Form Card */}
        <form onSubmit={handleSubmit}>
          <Card className={`${noteTheme.cardBorder} ${noteTheme.bgColor}`}>
            <CardContent className="p-5 sm:p-6">
              {/* Type Toggle */}
              <div className="flex flex-wrap gap-4 mb-6">
                <Button
                  type="button"
                  variant={isCreditNote ? "default" : "outline"}
                  onClick={() => setNoteType("Credit")}
                  className={`gap-2 ${isCreditNote ? "bg-red-500 hover:bg-red-600" : "hover:bg-red-100 hover:text-red-500"}`}
                >
                  <Minus className="h-4 w-4" />
                  Credit Note (Decrease Value)
                </Button>
                <Button
                  type="button"
                  variant={!isCreditNote ? "default" : "outline"}
                  onClick={() => setNoteType("Debit")}
                  className={`gap-2 ${!isCreditNote ? "bg-green-500 hover:bg-green-600" : "hover:bg-green-100 hover:text-green-500"}`}
                >
                  <Plus className="h-4 w-4" />
                  Debit Note (Increase Value)
                </Button>
              </div>

              {/* Section Title */}
              <h2 className={`text-xl sm:text-2xl font-semibold mb-6 ${noteTheme.textColor}`}>
                {noteType} Note Details (Correction)
              </h2>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Invoice Selection */}
                <div className="space-y-2">
                  <Label>Original Tax Invoice *</Label>
                  <Select
                    value={formData.originalInvoiceId}
                    onValueChange={(value) => handleSelectChange("originalInvoiceId", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="-- Select Original Invoice --" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockInvoices.map((inv) => (
                        <SelectItem key={inv.id} value={inv.id}>
                          {inv.id} (₹ {inv.amount.toLocaleString("en-IN")})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Date */}
                <div className="space-y-2">
                  <Label>Date of Issue</Label>
                  <Input
                    type="date"
                    name="dateOfIssue"
                    value={formData.dateOfIssue}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              {/* Reason */}
              <div className="mb-6 space-y-2">
                <Label>Reason for {noteType} Note *</Label>
                <Select
                  value={formData.reason}
                  onValueChange={(value) => handleSelectChange("reason", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="-- Select Reason --" />
                  </SelectTrigger>
                  <SelectContent>
                    {reasons.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Adjustment Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="space-y-2">
                  <Label>
                    Taxable Value Adjustment ({isCreditNote ? "Decrease" : "Increase"}) *
                  </Label>
                  <Input
                    type="number"
                    name="taxableAdjustment"
                    value={formData.taxableAdjustment}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    placeholder="₹ 0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label>GST Rate (%)</Label>
                  <Select
                    value={String(formData.gstRate)}
                    onValueChange={(value) => handleSelectChange("gstRate", parseFloat(value))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0.18">18%</SelectItem>
                      <SelectItem value="0.12">12%</SelectItem>
                      <SelectItem value="0.05">5%</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Description (Optional)</Label>
                  <Input
                    type="text"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Brief description"
                  />
                </div>
              </div>

              {/* Tax Breakdown */}
              <Card className="bg-white mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">Tax Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Taxable Value</span>
                    <span className={`font-semibold ${noteTheme.textColor}`}>
                      {formatCurrency(taxableAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">CGST ({(gstRate * 100) / 2}%)</span>
                    <span>{formatCurrency(cgst)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">SGST ({(gstRate * 100) / 2}%)</span>
                    <span>{formatCurrency(sgst)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 mt-2">
                    <span className="text-lg font-bold">
                      Total {noteType} Note Value
                    </span>
                    <span className={`text-lg font-bold ${noteTheme.textColor}`}>
                      {formatCurrency(totalNoteValue)}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-end">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Reset Form
                </Button>
                <Button type="submit" className={`gap-2 ${noteTheme.buttonBg}`}>
                  <FileText className="h-4 w-4" />
                  Issue {noteType} Note
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </MainLayout>
  );
}
