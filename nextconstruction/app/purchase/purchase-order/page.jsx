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
  Package,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  Download,
  Printer,
  FileCheck
} from "lucide-react";
import { addPurchaseOrder } from "@/store/slices/purchaseSlice";
import { toast } from "sonner";

export default function PurchaseOrderPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [formData, setFormData] = useState({
    poNumber: "",
    supplier: "",
    rfqReference: "",
    itemDescription: "",
    quantity: "",
    unit: "",
    unitPrice: "",
    total: "",
    deliveryDate: "",
    deliveryLocation: "",
    paymentTerms: "",
    termsConditions: "",
  });

  // Sample PO data
  const [purchaseOrders] = useState([
    {
      id: 1,
      poNumber: "PO-2024-001",
      supplier: "Steel Solutions Pvt Ltd",
      itemDescription: "TMT Steel Bars Fe500D",
      quantity: "500 MT",
      unitPrice: "₹52,000/MT",
      total: "₹2,60,00,000",
      deliveryDate: "2024-12-25",
      status: "approved",
    },
    {
      id: 2,
      poNumber: "PO-2024-002",
      supplier: "Cement Corp India",
      itemDescription: "OPC Cement Grade 53",
      quantity: "2000 Bags",
      unitPrice: "₹380/Bag",
      total: "₹7,60,000",
      deliveryDate: "2024-12-20",
      status: "pending",
    },
    {
      id: 3,
      poNumber: "PO-2024-003",
      supplier: "ElectroPower Systems",
      itemDescription: "Main Distribution Panel",
      quantity: "5 Units",
      unitPrice: "₹1,50,000/Unit",
      total: "₹7,50,000",
      deliveryDate: "2024-12-28",
      status: "draft",
    },
    {
      id: 4,
      poNumber: "PO-2024-004",
      supplier: "BuildTech Services",
      itemDescription: "Waterproofing Material + Labour",
      quantity: "5000 Sqm",
      unitPrice: "₹450/Sqm",
      total: "₹22,50,000",
      deliveryDate: "2024-12-30",
      status: "completed",
    },
  ]);

  const handleInputChange = (field, value) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      // Auto-calculate total
      if (field === "quantity" || field === "unitPrice") {
        const qty = parseFloat(updated.quantity) || 0;
        const price = parseFloat(updated.unitPrice) || 0;
        updated.total = (qty * price).toFixed(2);
      }
      return updated;
    });
  };

  const handleSubmit = () => {
    const newPO = {
      id: Date.now(),
      ...formData,
      status: "draft",
      createdAt: new Date().toISOString(),
    };
    
    dispatch(addPurchaseOrder(newPO));
    toast.success("Purchase Order created successfully!");
    setIsDialogOpen(false);
    setFormData({
      poNumber: "",
      supplier: "",
      rfqReference: "",
      itemDescription: "",
      quantity: "",
      unit: "",
      unitPrice: "",
      total: "",
      deliveryDate: "",
      deliveryLocation: "",
      paymentTerms: "",
      termsConditions: "",
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      draft: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      completed: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    };
    const icons = {
      draft: <Clock className="h-3 w-3 mr-1" />,
      pending: <Clock className="h-3 w-3 mr-1" />,
      approved: <CheckCircle className="h-3 w-3 mr-1" />,
      completed: <FileCheck className="h-3 w-3 mr-1" />,
      cancelled: <XCircle className="h-3 w-3 mr-1" />,
    };
    return (
      <Badge className={`${styles[status]} flex items-center`}>
        {icons[status]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const filteredPOs = purchaseOrders.filter(po => {
    const matchesSearch = po.poNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      po.itemDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      po.supplier.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || po.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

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
              <Package className="h-6 w-6 text-green-600" />
              Purchase Order
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              Create, approve, and track purchase orders
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="h-4 w-4 mr-2" />
                Create PO
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Purchase Order</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label>PO Number</Label>
                  <Input 
                    placeholder="PO-2024-XXX"
                    value={formData.poNumber}
                    onChange={(e) => handleInputChange("poNumber", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>RFQ Reference</Label>
                  <Input 
                    placeholder="RFQ-2024-XXX"
                    value={formData.rfqReference}
                    onChange={(e) => handleInputChange("rfqReference", e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Supplier</Label>
                  <Select value={formData.supplier} onValueChange={(v) => handleInputChange("supplier", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="steel-solutions">Steel Solutions Pvt Ltd</SelectItem>
                      <SelectItem value="cement-corp">Cement Corp India</SelectItem>
                      <SelectItem value="electropower">ElectroPower Systems</SelectItem>
                      <SelectItem value="buildtech">BuildTech Services</SelectItem>
                      <SelectItem value="plumbpro">PlumbPro Solutions</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Item Description</Label>
                  <Input 
                    placeholder="Detailed item/service description"
                    value={formData.itemDescription}
                    onChange={(e) => handleInputChange("itemDescription", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Quantity</Label>
                  <Input 
                    type="number"
                    placeholder="Enter quantity"
                    value={formData.quantity}
                    onChange={(e) => handleInputChange("quantity", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Unit</Label>
                  <Select value={formData.unit} onValueChange={(v) => handleInputChange("unit", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pieces">Pieces</SelectItem>
                      <SelectItem value="kg">Kg</SelectItem>
                      <SelectItem value="mt">MT</SelectItem>
                      <SelectItem value="meters">Meters</SelectItem>
                      <SelectItem value="sqm">Sq. Meters</SelectItem>
                      <SelectItem value="cum">Cubic Meters</SelectItem>
                      <SelectItem value="bags">Bags</SelectItem>
                      <SelectItem value="units">Units</SelectItem>
                      <SelectItem value="lot">Lot</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Unit Price (₹)</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.unitPrice}
                    onChange={(e) => handleInputChange("unitPrice", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Total Amount (₹)</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    placeholder="Auto-calculated"
                    value={formData.total}
                    readOnly
                    className="bg-gray-50"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Delivery Date</Label>
                  <Input 
                    type="date"
                    value={formData.deliveryDate}
                    onChange={(e) => handleInputChange("deliveryDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Delivery Location</Label>
                  <Input 
                    placeholder="Site/Warehouse"
                    value={formData.deliveryLocation}
                    onChange={(e) => handleInputChange("deliveryLocation", e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Payment Terms</Label>
                  <Select value={formData.paymentTerms} onValueChange={(v) => handleInputChange("paymentTerms", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Payment Terms" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="immediate">Immediate on Delivery</SelectItem>
                      <SelectItem value="net15">Net 15 Days</SelectItem>
                      <SelectItem value="net30">Net 30 Days</SelectItem>
                      <SelectItem value="net45">Net 45 Days</SelectItem>
                      <SelectItem value="net60">Net 60 Days</SelectItem>
                      <SelectItem value="advance50">50% Advance, 50% on Delivery</SelectItem>
                      <SelectItem value="advance100">100% Advance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Terms & Conditions</Label>
                  <Textarea 
                    placeholder="Additional terms and conditions for this PO"
                    rows={3}
                    value={formData.termsConditions}
                    onChange={(e) => handleInputChange("termsConditions", e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
                  Create Purchase Order
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total POs</p>
                  <p className="text-2xl font-bold text-green-600">104</p>
                </div>
                <Package className="h-8 w-8 text-green-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Pending Approval</p>
                  <p className="text-2xl font-bold text-yellow-600">15</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Value</p>
                  <p className="text-2xl font-bold text-blue-600">₹4.5 Cr</p>
                </div>
                <FileCheck className="h-8 w-8 text-blue-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Completed</p>
                  <p className="text-2xl font-bold text-purple-600">78</p>
                </div>
                <CheckCircle className="h-8 w-8 text-purple-600 opacity-80" />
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
                  placeholder="Search by PO No, item, or supplier..."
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
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* PO Table */}
        <Card>
          <CardHeader>
            <CardTitle>Purchase Order Records</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>PO Number</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Item Description</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Unit Price</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Delivery Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPOs.map((po) => (
                  <TableRow key={po.id}>
                    <TableCell className="font-medium">{po.poNumber}</TableCell>
                    <TableCell>{po.supplier}</TableCell>
                    <TableCell className="max-w-xs truncate">{po.itemDescription}</TableCell>
                    <TableCell>{po.quantity}</TableCell>
                    <TableCell>{po.unitPrice}</TableCell>
                    <TableCell className="font-semibold">{po.total}</TableCell>
                    <TableCell>{po.deliveryDate}</TableCell>
                    <TableCell>{getStatusBadge(po.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" title="View">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Print">
                          <Printer className="h-4 w-4" />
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
