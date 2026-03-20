"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  ArrowLeft, 
  Plus, 
  Receipt,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  Download,
  Upload,
  Calculator,
  FileText,
  IndianRupee,
  AlertCircle
} from "lucide-react";
import { addRunningBill } from "@/store/slices/purchaseSlice";
import { toast } from "sonner";

export default function RunningBillPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [formData, setFormData] = useState({
    raBillNumber: "",
    contractWoId: "",
    contractor: "",
    billPeriodStart: "",
    billPeriodEnd: "",
    amountClaimed: "",
    retentionAmount: "",
    holdingDeduction: "",
    tdsDeduction: "",
    gstAmount: "",
    netAmountPayable: "",
    paymentAdvice: "",
  });

  // Sample running bills data
  const [runningBills] = useState([
    {
      id: 1,
      raBillNumber: "RA-2024-001",
      contractWoId: "WO-2024-001",
      contractor: "BuildTech Services",
      billPeriod: "01 Dec - 15 Dec 2024",
      amountClaimed: "₹12,50,000",
      retention: "₹62,500",
      holdingDeduction: "₹25,000",
      netPayable: "₹11,62,500",
      status: "approved",
      submittedDate: "2024-12-16",
    },
    {
      id: 2,
      raBillNumber: "RA-2024-002",
      contractWoId: "WO-2024-002",
      contractor: "ElectroPro Contractors",
      billPeriod: "01 Dec - 10 Dec 2024",
      amountClaimed: "₹8,75,000",
      retention: "₹43,750",
      holdingDeduction: "₹15,000",
      netPayable: "₹8,16,250",
      status: "pending",
      submittedDate: "2024-12-11",
    },
    {
      id: 3,
      raBillNumber: "RA-2024-003",
      contractWoId: "WO-2024-003",
      contractor: "AquaFlow Plumbers",
      billPeriod: "15 Nov - 30 Nov 2024",
      amountClaimed: "₹6,25,000",
      retention: "₹31,250",
      holdingDeduction: "₹0",
      netPayable: "₹5,93,750",
      status: "paid",
      submittedDate: "2024-12-01",
    },
    {
      id: 4,
      raBillNumber: "RA-2024-004",
      contractWoId: "WO-2024-004",
      contractor: "SafetyFirst Contractors",
      billPeriod: "01 Dec - 12 Dec 2024",
      amountClaimed: "₹15,00,000",
      retention: "₹75,000",
      holdingDeduction: "₹50,000",
      netPayable: "₹13,75,000",
      status: "under-review",
      submittedDate: "2024-12-13",
    },
    {
      id: 5,
      raBillNumber: "RA-2024-005",
      contractWoId: "WO-2024-001",
      contractor: "BuildTech Services",
      billPeriod: "16 Dec - 31 Dec 2024",
      amountClaimed: "₹18,50,000",
      retention: "₹92,500",
      holdingDeduction: "₹35,000",
      netPayable: "₹17,22,500",
      status: "rejected",
      submittedDate: "2024-12-31",
    },
  ]);

  const handleInputChange = (field, value) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      // Auto-calculate net payable
      if (["amountClaimed", "retentionAmount", "holdingDeduction", "tdsDeduction", "gstAmount"].includes(field)) {
        const claimed = parseFloat(updated.amountClaimed) || 0;
        const retention = parseFloat(updated.retentionAmount) || 0;
        const holding = parseFloat(updated.holdingDeduction) || 0;
        const tds = parseFloat(updated.tdsDeduction) || 0;
        const gst = parseFloat(updated.gstAmount) || 0;
        updated.netAmountPayable = (claimed - retention - holding - tds + gst).toFixed(2);
      }
      return updated;
    });
  };

  const handleSubmit = () => {
    const newBill = {
      id: Date.now(),
      ...formData,
      status: "pending",
      submittedDate: new Date().toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
    };
    
    dispatch(addRunningBill(newBill));
    toast.success("RA Bill submitted successfully!");
    setIsDialogOpen(false);
    setFormData({
      raBillNumber: "",
      contractWoId: "",
      contractor: "",
      billPeriodStart: "",
      billPeriodEnd: "",
      amountClaimed: "",
      retentionAmount: "",
      holdingDeduction: "",
      tdsDeduction: "",
      gstAmount: "",
      netAmountPayable: "",
      paymentAdvice: "",
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      "under-review": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      paid: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
      rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    };
    const icons = {
      pending: <Clock className="h-3 w-3 mr-1" />,
      "under-review": <AlertCircle className="h-3 w-3 mr-1" />,
      approved: <CheckCircle className="h-3 w-3 mr-1" />,
      paid: <IndianRupee className="h-3 w-3 mr-1" />,
      rejected: <XCircle className="h-3 w-3 mr-1" />,
    };
    return (
      <Badge className={`${styles[status]} flex items-center`}>
        {icons[status]}
        {status.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
      </Badge>
    );
  };

  const filteredBills = runningBills.filter(bill => {
    const matchesSearch = bill.raBillNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bill.contractor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bill.contractWoId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || bill.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Calculate totals
  const totalClaimed = runningBills.reduce((acc, bill) => {
    const amount = parseFloat(bill.amountClaimed.replace(/[₹,]/g, "")) || 0;
    return acc + amount;
  }, 0);

  const totalPaid = runningBills
    .filter(bill => bill.status === "paid")
    .reduce((acc, bill) => {
      const amount = parseFloat(bill.netPayable.replace(/[₹,]/g, "")) || 0;
      return acc + amount;
    }, 0);

  return (
    <MainLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/purchase")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Receipt className="h-6 w-6 text-teal-600" />
              Vendor Running Bill (RA)
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              Process RA bills with retention and deduction management
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700">
                <Plus className="h-4 w-4 mr-2" />
                Submit RA Bill
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Submit Vendor Running Bill (RA)</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label>RA Bill Number</Label>
                  <Input 
                    placeholder="RA-2024-XXX"
                    value={formData.raBillNumber}
                    onChange={(e) => handleInputChange("raBillNumber", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contract/WO ID</Label>
                  <Input 
                    placeholder="WO-2024-XXX"
                    value={formData.contractWoId}
                    onChange={(e) => handleInputChange("contractWoId", e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Contractor</Label>
                  <Select value={formData.contractor} onValueChange={(v) => handleInputChange("contractor", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Contractor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="buildtech">BuildTech Services</SelectItem>
                      <SelectItem value="electropro">ElectroPro Contractors</SelectItem>
                      <SelectItem value="aquaflow">AquaFlow Plumbers</SelectItem>
                      <SelectItem value="paintpro">PaintPro Services</SelectItem>
                      <SelectItem value="safetyfirst">SafetyFirst Contractors</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Bill Period Start</Label>
                  <Input 
                    type="date"
                    value={formData.billPeriodStart}
                    onChange={(e) => handleInputChange("billPeriodStart", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Bill Period End</Label>
                  <Input 
                    type="date"
                    value={formData.billPeriodEnd}
                    onChange={(e) => handleInputChange("billPeriodEnd", e.target.value)}
                  />
                </div>

                <div className="md:col-span-2 pt-4 border-t">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <Calculator className="h-4 w-4" />
                    Bill Calculation
                  </Label>
                </div>

                <div className="space-y-2">
                  <Label>Amount Claimed (Gross) ₹</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.amountClaimed}
                    onChange={(e) => handleInputChange("amountClaimed", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>GST Amount ₹</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.gstAmount}
                    onChange={(e) => handleInputChange("gstAmount", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Retention Amount (JMS/RFI) ₹</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.retentionAmount}
                    onChange={(e) => handleInputChange("retentionAmount", e.target.value)}
                    className="border-orange-300"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Holding Deduction (Snags) ₹</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.holdingDeduction}
                    onChange={(e) => handleInputChange("holdingDeduction", e.target.value)}
                    className="border-red-300"
                  />
                </div>
                <div className="space-y-2">
                  <Label>TDS Deduction ₹</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.tdsDeduction}
                    onChange={(e) => handleInputChange("tdsDeduction", e.target.value)}
                    className="border-purple-300"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold">Net Amount Payable ₹</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    placeholder="Auto-calculated"
                    value={formData.netAmountPayable}
                    readOnly
                    className="bg-teal-50 font-bold text-teal-800 border-teal-300"
                  />
                </div>

                <div className="md:col-span-2 flex items-center gap-4 py-2">
                  <input type="file" id="bill-attachment" className="hidden" accept=".pdf,.doc,.xlsx" />
                  <label 
                    htmlFor="bill-attachment" 
                    className="bg-teal-100 text-teal-700 flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-teal-200 transition-all cursor-pointer"
                  >
                    <Upload size={18} /> Upload Contractor Invoice
                  </label>
                  <p className="text-sm text-gray-500">Attach cumulative sheets, checklist, reconciliation docs.</p>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>Payment Advice / Audit Remarks</Label>
                  <Textarea 
                    placeholder="Any remarks for payment processing or audit notes"
                    rows={3}
                    value={formData.paymentAdvice}
                    onChange={(e) => handleInputChange("paymentAdvice", e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit} className="bg-teal-600 hover:bg-teal-700">
                  <Receipt className="h-4 w-4 mr-2" />
                  Submit RA Bill
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Bills</p>
                  <p className="text-2xl font-bold text-teal-600">78</p>
                </div>
                <Receipt className="h-8 w-8 text-teal-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">11</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Under Review</p>
                  <p className="text-2xl font-bold text-blue-600">8</p>
                </div>
                <AlertCircle className="h-8 w-8 text-blue-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Claimed</p>
                  <p className="text-2xl font-bold text-gray-600">₹61L</p>
                </div>
                <FileText className="h-8 w-8 text-gray-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Paid</p>
                  <p className="text-2xl font-bold text-green-600">₹45L</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by RA Bill No, contractor, or WO ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="under-review">Under Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Running Bills Table */}
        <Card>
          <CardHeader>
            <CardTitle>RA Bill Records</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>RA Bill No</TableHead>
                  <TableHead>Contract/WO</TableHead>
                  <TableHead>Contractor</TableHead>
                  <TableHead>Bill Period</TableHead>
                  <TableHead>Amount Claimed</TableHead>
                  <TableHead>Retention</TableHead>
                  <TableHead>Holding</TableHead>
                  <TableHead>Net Payable</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBills.map((bill) => (
                  <TableRow key={bill.id}>
                    <TableCell className="font-medium">{bill.raBillNumber}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="flex items-center gap-1 w-fit">
                        <FileText className="h-3 w-3" />
                        {bill.contractWoId}
                      </Badge>
                    </TableCell>
                    <TableCell>{bill.contractor}</TableCell>
                    <TableCell className="text-sm">{bill.billPeriod}</TableCell>
                    <TableCell className="font-medium">{bill.amountClaimed}</TableCell>
                    <TableCell className="text-orange-600">{bill.retention}</TableCell>
                    <TableCell className="text-red-600">{bill.holdingDeduction}</TableCell>
                    <TableCell className="font-bold text-teal-700">{bill.netPayable}</TableCell>
                    <TableCell>{getStatusBadge(bill.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" title="View">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Edit">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-600" title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
