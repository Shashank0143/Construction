"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Plus, Trash2, FileText, Printer, Download } from "lucide-react";
import { toast } from "sonner";
import { addInvoice } from "@/store/slices/salesSlice";

const mockCustomers = [
  { id: "C1001", name: "City Development Corp", project: "High-Rise Tower A" },
  { id: "C1002", name: "Global Infrastructure Ltd", project: "Highway Segment 5" },
  { id: "C1003", name: "Metro Builders", project: "Commercial Complex B" },
];

const taxRates = {
  "18% GST (9% CGST + 9% SGST)": 0.18,
  "12% GST (6% CGST + 6% SGST)": 0.12,
  "5% GST (2.5% CGST + 2.5% SGST)": 0.05,
};

export default function NewInvoicePage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { activeProject } = useSelector((state) => state.projects);

  const [invoiceType, setInvoiceType] = useState("Proforma");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [lineItems, setLineItems] = useState([
    {
      description: "Foundation Work",
      hsnSac: "995411",
      quantity: 1,
      rate: 500000,
      taxRate: "18% GST (9% CGST + 9% SGST)",
    },
  ]);
  const [tdsApplicable, setTdsApplicable] = useState(false);
  const [tdsRate, setTdsRate] = useState(2);

  // Generate invoice number
  const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;

  const handleItemChange = (index, field, value) => {
    const newItems = [...lineItems];
    newItems[index][field] = value;
    setLineItems(newItems);
  };

  const addItem = () => {
    setLineItems([
      ...lineItems,
      {
        description: "",
        hsnSac: "",
        quantity: 1,
        rate: 0,
        taxRate: "18% GST (9% CGST + 9% SGST)",
      },
    ]);
  };

  const removeItem = (index) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((_, i) => i !== index));
    }
  };

  // Calculate totals
  const calculateTotals = () => {
    let subtotal = 0;
    let totalTax = 0;

    lineItems.forEach((item) => {
      const amount = item.quantity * item.rate;
      subtotal += amount;
      const rate = taxRates[item.taxRate] || 0;
      totalTax += amount * rate;
    });

    const grossTotal = subtotal + totalTax;
    const tdsDeduction = tdsApplicable ? grossTotal * (tdsRate / 100) : 0;
    const netPayable = grossTotal - tdsDeduction;

    return { subtotal, totalTax, tdsDeduction, grossTotal, netPayable };
  };

  const { subtotal, totalTax, tdsDeduction, grossTotal, netPayable } = calculateTotals();
  const cgst = totalTax / 2;
  const sgst = totalTax / 2;

  const formatCurrency = (amount) => {
    return amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!selectedCustomer) {
      toast.error("Please select a customer");
      return;
    }

    const customer = mockCustomers.find((c) => c.id === selectedCustomer);

    const newInvoice = {
      id: invoiceNumber,
      type: invoiceType,
      customerId: selectedCustomer,
      customerName: customer?.name,
      projectName: customer?.project,
      lineItems,
      subtotal,
      totalTax,
      cgst,
      sgst,
      tdsApplicable,
      tdsRate: tdsApplicable ? tdsRate : 0,
      tdsDeduction,
      grossTotal,
      netPayable,
      status: "draft",
      createdAt: new Date().toISOString(),
    };

    dispatch(addInvoice(newInvoice));
    toast.success(`${invoiceType} Invoice ${invoiceNumber} created successfully!`);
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
                Please select a project to create invoices.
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
            Create New Invoice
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

        <form onSubmit={handleSubmit}>
          {/* Invoice Header */}
          <Card className="mb-6 bg-indigo-50 border-indigo-200">
            <CardContent className="p-4 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label>Invoice Type</Label>
                  <Select value={invoiceType} onValueChange={setInvoiceType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Proforma">Proforma Invoice</SelectItem>
                      <SelectItem value="Tax">Tax Invoice</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Customer & Project</Label>
                  <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Customer/Project" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockCustomers.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name} ({c.project})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <div className="text-lg font-semibold text-gray-800 p-3 border border-dashed rounded-lg w-full text-center bg-white">
                    Invoice No: {invoiceNumber}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Line Items Table */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-xl">Construction & Service Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-100">
                      <TableHead className="min-w-[150px]">Description</TableHead>
                      <TableHead className="min-w-[100px]">HSN/SAC</TableHead>
                      <TableHead className="text-center min-w-[80px]">Qty</TableHead>
                      <TableHead className="text-right min-w-[120px]">Rate (₹)</TableHead>
                      <TableHead className="min-w-[180px]">Tax Rate</TableHead>
                      <TableHead className="text-right min-w-[120px]">Amount (₹)</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lineItems.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Input
                            value={item.description}
                            onChange={(e) =>
                              handleItemChange(index, "description", e.target.value)
                            }
                            placeholder="Description"
                            required
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={item.hsnSac}
                            onChange={(e) =>
                              handleItemChange(index, "hsnSac", e.target.value)
                            }
                            placeholder="HSN/SAC"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) =>
                              handleItemChange(index, "quantity", parseFloat(e.target.value) || 0)
                            }
                            min="0"
                            className="text-center"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={item.rate}
                            onChange={(e) =>
                              handleItemChange(index, "rate", parseFloat(e.target.value) || 0)
                            }
                            min="0"
                            className="text-right"
                          />
                        </TableCell>
                        <TableCell>
                          <Select
                            value={item.taxRate}
                            onValueChange={(value) =>
                              handleItemChange(index, "taxRate", value)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.keys(taxRates).map((rate) => (
                                <SelectItem key={rate} value={rate}>
                                  {rate}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(item.quantity * item.rate)}
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(index)}
                            disabled={lineItems.length === 1}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={addItem}
                className="mt-4 gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Line Item
              </Button>
            </CardContent>
          </Card>

          {/* TDS and Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* TDS Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">TDS Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="tds"
                    checked={tdsApplicable}
                    onCheckedChange={setTdsApplicable}
                  />
                  <Label htmlFor="tds">TDS Applicable at Source</Label>
                </div>
                {tdsApplicable && (
                  <div className="space-y-2">
                    <Label>TDS Rate (%)</Label>
                    <Select
                      value={String(tdsRate)}
                      onValueChange={(v) => setTdsRate(Number(v))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1% (194C - Individual/HUF)</SelectItem>
                        <SelectItem value="2">2% (194C - Company/Firm)</SelectItem>
                        <SelectItem value="10">10% (194J - Professional)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Summary */}
            <Card className="bg-gray-50">
              <CardHeader>
                <CardTitle className="text-lg">Invoice Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">CGST</span>
                  <span>{formatCurrency(cgst)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">SGST</span>
                  <span>{formatCurrency(sgst)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-gray-600">Total Tax</span>
                  <span className="font-semibold">{formatCurrency(totalTax)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Gross Total</span>
                  <span className="font-semibold">{formatCurrency(grossTotal)}</span>
                </div>
                {tdsApplicable && (
                  <div className="flex justify-between text-red-600">
                    <span>TDS Deduction ({tdsRate}%)</span>
                    <span>-{formatCurrency(tdsDeduction)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t-2 border-indigo-300 pt-3 mt-3">
                  <span className="text-xl font-bold text-indigo-800">Net Payable</span>
                  <span className="text-xl font-bold text-indigo-800">
                    {formatCurrency(netPayable)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-end">
            <Button type="button" variant="outline" className="gap-2">
              <Printer className="h-4 w-4" />
              Preview
            </Button>
            <Button type="button" variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Save as Draft
            </Button>
            <Button type="submit" className="gap-2 bg-green-600 hover:bg-green-700">
              <FileText className="h-4 w-4" />
              Generate Invoice
            </Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
