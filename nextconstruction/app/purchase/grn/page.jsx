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
  Truck,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  Download,
  FileCheck,
  AlertTriangle,
  Clipboard
} from "lucide-react";
import { addGRN } from "@/store/slices/purchaseSlice";
import { toast } from "sonner";

export default function GRNPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [formData, setFormData] = useState({
    grnNumber: "",
    poReference: "",
    supplier: "",
    material: "",
    orderedQty: "",
    receivedQty: "",
    acceptedQty: "",
    rejectedQty: "",
    unit: "",
    receiptDate: "",
    inspectionStatus: "",
    inspectionReport: "",
    storageLocation: "",
    remarks: "",
  });

  // Sample GRN data
  const [grns] = useState([
    {
      id: 1,
      grnNumber: "GRN-2024-001",
      poReference: "PO-2024-001",
      supplier: "Steel Solutions Pvt Ltd",
      material: "TMT Steel Bars Fe500D",
      orderedQty: "500 MT",
      receivedQty: "495 MT",
      acceptedQty: "492 MT",
      rejectedQty: "3 MT",
      receiptDate: "2024-12-10",
      inspectionStatus: "completed",
    },
    {
      id: 2,
      grnNumber: "GRN-2024-002",
      poReference: "PO-2024-002",
      supplier: "Cement Corp India",
      material: "OPC Cement Grade 53",
      orderedQty: "2000 Bags",
      receivedQty: "2000 Bags",
      acceptedQty: "1985 Bags",
      rejectedQty: "15 Bags",
      receiptDate: "2024-12-12",
      inspectionStatus: "completed",
    },
    {
      id: 3,
      grnNumber: "GRN-2024-003",
      poReference: "PO-2024-003",
      supplier: "ElectroPower Systems",
      material: "Main Distribution Panel",
      orderedQty: "5 Units",
      receivedQty: "5 Units",
      acceptedQty: "5 Units",
      rejectedQty: "0",
      receiptDate: "2024-12-14",
      inspectionStatus: "pending",
    },
    {
      id: 4,
      grnNumber: "GRN-2024-004",
      poReference: "PO-2024-005",
      supplier: "PlumbPro Solutions",
      material: "CPVC Pipes 2inch",
      orderedQty: "500 Pcs",
      receivedQty: "500 Pcs",
      acceptedQty: "498 Pcs",
      rejectedQty: "2 Pcs",
      receiptDate: "2024-12-15",
      inspectionStatus: "issues",
    },
  ]);

  const handleInputChange = (field, value) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      // Auto-calculate rejected quantity
      if (field === "receivedQty" || field === "acceptedQty") {
        const received = parseFloat(updated.receivedQty) || 0;
        const accepted = parseFloat(updated.acceptedQty) || 0;
        updated.rejectedQty = Math.max(0, received - accepted).toString();
      }
      return updated;
    });
  };

  const handleSubmit = () => {
    const newGRN = {
      id: Date.now(),
      ...formData,
      createdAt: new Date().toISOString(),
    };
    
    dispatch(addGRN(newGRN));
    toast.success("Goods Receipt Note created successfully!");
    setIsDialogOpen(false);
    setFormData({
      grnNumber: "",
      poReference: "",
      supplier: "",
      material: "",
      orderedQty: "",
      receivedQty: "",
      acceptedQty: "",
      rejectedQty: "",
      unit: "",
      receiptDate: "",
      inspectionStatus: "",
      inspectionReport: "",
      storageLocation: "",
      remarks: "",
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      issues: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    };
    const icons = {
      pending: <Clock className="h-3 w-3 mr-1" />,
      completed: <CheckCircle className="h-3 w-3 mr-1" />,
      issues: <AlertTriangle className="h-3 w-3 mr-1" />,
    };
    return (
      <Badge className={`${styles[status]} flex items-center`}>
        {icons[status]}
        {status === "issues" ? "Quality Issues" : status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const filteredGRNs = grns.filter(grn => {
    const matchesSearch = grn.grnNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      grn.material.toLowerCase().includes(searchQuery.toLowerCase()) ||
      grn.supplier.toLowerCase().includes(searchQuery.toLowerCase()) ||
      grn.poReference.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || grn.inspectionStatus === filterStatus;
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
              <Truck className="h-6 w-6 text-orange-600" />
              Goods Receipt Note
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              Record and verify received materials against purchase orders
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-orange-600 hover:bg-orange-700">
                <Plus className="h-4 w-4 mr-2" />
                Create GRN
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Goods Receipt Note</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label>GRN Number</Label>
                  <Input 
                    placeholder="GRN-2024-XXX"
                    value={formData.grnNumber}
                    onChange={(e) => handleInputChange("grnNumber", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>PO Reference</Label>
                  <Input 
                    placeholder="PO-2024-XXX"
                    value={formData.poReference}
                    onChange={(e) => handleInputChange("poReference", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Supplier</Label>
                  <Select value={formData.supplier} onValueChange={(v) => handleInputChange("supplier", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="steel-solutions">Steel Solutions Pvt Ltd</SelectItem>
                      <SelectItem value="cement-corp">Cement Corp India</SelectItem>
                      <SelectItem value="electropower">ElectroPower Systems</SelectItem>
                      <SelectItem value="plumbpro">PlumbPro Solutions</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Receipt Date</Label>
                  <Input 
                    type="date"
                    value={formData.receiptDate}
                    onChange={(e) => handleInputChange("receiptDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Material Description</Label>
                  <Input 
                    placeholder="Material name and specifications"
                    value={formData.material}
                    onChange={(e) => handleInputChange("material", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Ordered Quantity</Label>
                  <Input 
                    type="number"
                    placeholder="As per PO"
                    value={formData.orderedQty}
                    onChange={(e) => handleInputChange("orderedQty", e.target.value)}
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
                      <SelectItem value="bags">Bags</SelectItem>
                      <SelectItem value="units">Units</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Received Quantity</Label>
                  <Input 
                    type="number"
                    placeholder="Actual received"
                    value={formData.receivedQty}
                    onChange={(e) => handleInputChange("receivedQty", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Accepted Quantity</Label>
                  <Input 
                    type="number"
                    placeholder="After inspection"
                    value={formData.acceptedQty}
                    onChange={(e) => handleInputChange("acceptedQty", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Rejected Quantity</Label>
                  <Input 
                    type="number"
                    placeholder="Auto-calculated"
                    value={formData.rejectedQty}
                    readOnly
                    className="bg-red-50"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Storage Location</Label>
                  <Input 
                    placeholder="Warehouse/Site location"
                    value={formData.storageLocation}
                    onChange={(e) => handleInputChange("storageLocation", e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Inspection Status</Label>
                  <Select value={formData.inspectionStatus} onValueChange={(v) => handleInputChange("inspectionStatus", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending Inspection</SelectItem>
                      <SelectItem value="in-progress">Inspection In Progress</SelectItem>
                      <SelectItem value="completed">Inspection Completed</SelectItem>
                      <SelectItem value="issues">Quality Issues Found</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Inspection Report / Remarks</Label>
                  <Textarea 
                    placeholder="Inspection findings, quality remarks, rejection reasons if any"
                    rows={3}
                    value={formData.inspectionReport}
                    onChange={(e) => handleInputChange("inspectionReport", e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit} className="bg-orange-600 hover:bg-orange-700">
                  <Clipboard className="h-4 w-4 mr-2" />
                  Create GRN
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
                  <p className="text-sm text-gray-500">Total GRNs</p>
                  <p className="text-2xl font-bold text-orange-600">84</p>
                </div>
                <Truck className="h-8 w-8 text-orange-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Pending Inspection</p>
                  <p className="text-2xl font-bold text-yellow-600">6</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Completed</p>
                  <p className="text-2xl font-bold text-green-600">75</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Quality Issues</p>
                  <p className="text-2xl font-bold text-red-600">3</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-600 opacity-80" />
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
                  placeholder="Search by GRN No, PO No, material, or supplier..."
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
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="issues">Quality Issues</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* GRN Table */}
        <Card>
          <CardHeader>
            <CardTitle>GRN Records</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>GRN No</TableHead>
                  <TableHead>PO Reference</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Material</TableHead>
                  <TableHead>Ordered</TableHead>
                  <TableHead>Received</TableHead>
                  <TableHead>Accepted</TableHead>
                  <TableHead>Rejected</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGRNs.map((grn) => (
                  <TableRow key={grn.id}>
                    <TableCell className="font-medium">{grn.grnNumber}</TableCell>
                    <TableCell>{grn.poReference}</TableCell>
                    <TableCell>{grn.supplier}</TableCell>
                    <TableCell className="max-w-xs truncate">{grn.material}</TableCell>
                    <TableCell>{grn.orderedQty}</TableCell>
                    <TableCell>{grn.receivedQty}</TableCell>
                    <TableCell className="text-green-600 font-medium">{grn.acceptedQty}</TableCell>
                    <TableCell className="text-red-600 font-medium">{grn.rejectedQty}</TableCell>
                    <TableCell>{grn.receiptDate}</TableCell>
                    <TableCell>{getStatusBadge(grn.inspectionStatus)}</TableCell>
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
