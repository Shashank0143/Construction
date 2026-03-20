"use client";

import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addInvoice, updateInvoice } from "@/store/slices/salesSlice";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const TAX_RATE_OPTIONS = ["18% GST", "12% GST", "5% GST", "0% GST"];
const TAX_RATES = {
  "18% GST": 0.18,
  "12% GST": 0.12,
  "5% GST": 0.05,
  "0% GST": 0,
};

export default function CreateInvoiceModal({ open, onClose, editInvoice }) {
  const dispatch = useDispatch();
  const { customers } = useSelector((state) => state.sales);
  const { activeProject } = useSelector((state) => state.projects);

  const [formData, setFormData] = useState({
    type: "Tax Invoice",
    customerId: "",
    dueDate: "",
    tdsApplicable: false,
    tdsRate: 2,
  });

  const [lineItems, setLineItems] = useState([
    { description: "", hsnSac: "", quantity: 1, rate: 0, taxRate: "18% GST" },
  ]);

  const selectedCustomer = customers.find(
    (c) => c.id === Number(formData.customerId)
  );

  useEffect(() => {
    if (editInvoice) {
      setFormData({
        type: editInvoice.type,
        customerId: editInvoice.customerId.toString(),
        dueDate: editInvoice.dueDate,
        tdsApplicable: editInvoice.tdsApplicable,
        tdsRate: editInvoice.tdsRate,
      });
      setLineItems(editInvoice.lineItems || []);
    } else {
      setFormData({
        type: "Tax Invoice",
        customerId: "",
        dueDate: "",
        tdsApplicable: false,
        tdsRate: 2,
      });
      setLineItems([
        { description: "", hsnSac: "", quantity: 1, rate: 0, taxRate: "18% GST" },
      ]);
    }
  }, [editInvoice, open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...lineItems];
    newItems[index][field] = value;
    setLineItems(newItems);
  };

  const addItem = () => {
    setLineItems([
      ...lineItems,
      { description: "", hsnSac: "", quantity: 1, rate: 0, taxRate: "18% GST" },
    ]);
  };

  const removeItem = (index) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((_, i) => i !== index));
    }
  };

  const calculateTotals = () => {
    let subtotal = 0;
    let totalTax = 0;

    lineItems.forEach((item) => {
      const amount = Number(item.quantity) * Number(item.rate);
      subtotal += amount;
      const taxRate = TAX_RATES[item.taxRate] || 0;
      totalTax += amount * taxRate;
    });

    const grossTotal = subtotal + totalTax;
    const tdsAmount = formData.tdsApplicable
      ? grossTotal * (formData.tdsRate / 100)
      : 0;
    const totalAmount = grossTotal - tdsAmount;

    return { subtotal, totalTax, tdsAmount, totalAmount };
  };

  const { subtotal, totalTax, tdsAmount, totalAmount } = calculateTotals();

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.customerId) {
      toast.error("Please select a customer");
      return;
    }

    if (!formData.dueDate) {
      toast.error("Please select a due date");
      return;
    }

    const validItems = lineItems.filter(
      (item) => item.description && item.rate > 0
    );
    if (validItems.length === 0) {
      toast.error("Please add at least one line item");
      return;
    }

    const invoiceData = {
      type: formData.type,
      customerId: Number(formData.customerId),
      customerName: selectedCustomer?.name || "",
      projectName: selectedCustomer?.project || "",
      projectId: activeProject?.id || 1,
      lineItems: validItems,
      subtotal,
      taxAmount: totalTax,
      tdsApplicable: formData.tdsApplicable,
      tdsRate: formData.tdsRate,
      tdsAmount,
      totalAmount,
      status: formData.type === "Proforma" ? "Draft" : "Pending",
      dueDate: formData.dueDate,
      issueDate: new Date().toISOString().split("T")[0],
    };

    if (editInvoice) {
      dispatch(updateInvoice({ ...invoiceData, id: editInvoice.id }));
      toast.success("Invoice updated successfully");
    } else {
      dispatch(addInvoice(invoiceData));
      toast.success("Invoice created successfully");
    }

    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editInvoice ? "Edit Invoice" : "Create New Invoice"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Header Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-blue-50 rounded-lg">
            <div className="space-y-2">
              <Label>Invoice Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => handleChange("type", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Tax Invoice">Tax Invoice</SelectItem>
                  <SelectItem value="Proforma">Proforma Invoice</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Customer & Project</Label>
              <Select
                value={formData.customerId}
                onValueChange={(value) => handleChange("customerId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>
                      {c.name} ({c.project})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Due Date</Label>
              <Input
                type="date"
                value={formData.dueDate}
                onChange={(e) => handleChange("dueDate", e.target.value)}
              />
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-lg font-semibold">Line Items</Label>
              <Button type="button" variant="outline" size="sm" onClick={addItem}>
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>

            <div className="space-y-3">
              {lineItems.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-12 gap-2 items-end p-3 bg-gray-50 rounded-lg"
                >
                  <div className="col-span-4 space-y-1">
                    <Label className="text-xs">Description</Label>
                    <Input
                      value={item.description}
                      onChange={(e) =>
                        handleItemChange(index, "description", e.target.value)
                      }
                      placeholder="Service/Item description"
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <Label className="text-xs">HSN/SAC</Label>
                    <Input
                      value={item.hsnSac}
                      onChange={(e) =>
                        handleItemChange(index, "hsnSac", e.target.value)
                      }
                      placeholder="Code"
                    />
                  </div>
                  <div className="col-span-1 space-y-1">
                    <Label className="text-xs">Qty</Label>
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) =>
                        handleItemChange(index, "quantity", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <Label className="text-xs">Rate (₹)</Label>
                    <Input
                      type="number"
                      min="0"
                      value={item.rate}
                      onChange={(e) =>
                        handleItemChange(index, "rate", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <Label className="text-xs">Tax Rate</Label>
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
                        {TAX_RATE_OPTIONS.map((rate) => (
                          <SelectItem key={rate} value={rate}>
                            {rate}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(index)}
                      disabled={lineItems.length === 1}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* TDS Section */}
          <div className="flex items-center gap-4 p-4 bg-yellow-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Checkbox
                id="tdsApplicable"
                checked={formData.tdsApplicable}
                onCheckedChange={(checked) =>
                  handleChange("tdsApplicable", checked)
                }
              />
              <Label htmlFor="tdsApplicable">TDS Applicable</Label>
            </div>
            {formData.tdsApplicable && (
              <div className="flex items-center gap-2">
                <Label>Rate:</Label>
                <Select
                  value={formData.tdsRate.toString()}
                  onValueChange={(value) =>
                    handleChange("tdsRate", Number(value))
                  }
                >
                  <SelectTrigger className="w-[100px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1%</SelectItem>
                    <SelectItem value="2">2%</SelectItem>
                    <SelectItem value="5">5%</SelectItem>
                    <SelectItem value="10">10%</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Totals */}
          <div className="p-4 bg-gray-100 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-medium">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax Amount:</span>
              <span className="font-medium">{formatCurrency(totalTax)}</span>
            </div>
            {formData.tdsApplicable && (
              <div className="flex justify-between text-red-600">
                <span>TDS Deduction ({formData.tdsRate}%):</span>
                <span className="font-medium">-{formatCurrency(tdsAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold border-t pt-2">
              <span>Total Amount:</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {editInvoice ? "Update Invoice" : "Create Invoice"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
