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
  FileText,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Send,
  Clock,
  CheckCircle,
  AlertCircle,
  Download,
  Mail
} from "lucide-react";
import { addRFQ } from "@/store/slices/purchaseSlice";
import { toast } from "sonner";

export default function RFQPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [formData, setFormData] = useState({
    rfqNo: "",
    targetVendor: "",
    materialService: "",
    quantity: "",
    unit: "",
    dueDate: "",
    formatType: "",
    scope: "",
    requisitionRef: "",
    deliveryLocation: "",
    paymentTerms: "",
  });

  // Sample RFQ data
  const [rfqs] = useState([
    {
      id: 1,
      rfqNo: "RFQ-2024-001",
      targetVendor: "Steel Solutions Pvt Ltd",
      materialService: "TMT Steel Bars Fe500D",
      quantity: "500 MT",
      dueDate: "2024-12-18",
      status: "sent",
      responses: 3,
      formatType: "Material",
    },
    {
      id: 2,
      rfqNo: "RFQ-2024-002",
      targetVendor: "Multiple Vendors",
      materialService: "Electrical Panel Installation",
      quantity: "1 Lot",
      dueDate: "2024-12-20",
      status: "pending",
      responses: 0,
      formatType: "Service",
    },
    {
      id: 3,
      rfqNo: "RFQ-2024-003",
      targetVendor: "Cement Corp India",
      materialService: "OPC Cement Grade 53",
      quantity: "2000 Bags",
      dueDate: "2024-12-15",
      status: "received",
      responses: 5,
      formatType: "Material",
    },
    {
      id: 4,
      rfqNo: "RFQ-2024-004",
      targetVendor: "BuildTech Services",
      materialService: "Waterproofing Works",
      quantity: "5000 Sqm",
      dueDate: "2024-12-22",
      status: "evaluated",
      responses: 4,
      formatType: "Service",
    },
  ]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    const newRFQ = {
      id: Date.now(),
      ...formData,
      status: "pending",
      responses: 0,
      createdAt: new Date().toISOString(),
    };
    
    dispatch(addRFQ(newRFQ));
    toast.success("RFQ created successfully!");
    setIsDialogOpen(false);
    setFormData({
      rfqNo: "",
      targetVendor: "",
      materialService: "",
      quantity: "",
      unit: "",
      dueDate: "",
      formatType: "",
      scope: "",
      requisitionRef: "",
      deliveryLocation: "",
      paymentTerms: "",
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
      sent: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      received: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      evaluated: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
    };
    const icons = {
      pending: <Clock className="h-3 w-3 mr-1" />,
      sent: <Send className="h-3 w-3 mr-1" />,
      received: <CheckCircle className="h-3 w-3 mr-1" />,
      evaluated: <AlertCircle className="h-3 w-3 mr-1" />,
    };
    return (
      <Badge className={`${styles[status]} flex items-center`}>
        {icons[status]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const filteredRFQs = rfqs.filter(rfq => {
    const matchesSearch = rfq.rfqNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rfq.materialService.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rfq.targetVendor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || rfq.status === filterStatus;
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
              <FileText className="h-6 w-6 text-purple-600" />
              Request for Quotation
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              Generate and track RFQs sent to vendors
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Plus className="h-4 w-4 mr-2" />
                Create RFQ
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Request for Quotation</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label>RFQ Number</Label>
                  <Input 
                    placeholder="RFQ-2024-XXX"
                    value={formData.rfqNo}
                    onChange={(e) => handleInputChange("rfqNo", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Requisition Reference</Label>
                  <Input 
                    placeholder="PR-2024-XXX"
                    value={formData.requisitionRef}
                    onChange={(e) => handleInputChange("requisitionRef", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Target Vendor(s)</Label>
                  <Input 
                    placeholder="Vendor name or 'Multiple Vendors'"
                    value={formData.targetVendor}
                    onChange={(e) => handleInputChange("targetVendor", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Format Type</Label>
                  <Select value={formData.formatType} onValueChange={(v) => handleInputChange("formatType", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="material">Material Supply</SelectItem>
                      <SelectItem value="service">Service/Labour</SelectItem>
                      <SelectItem value="both">Material + Service</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Material/Service Description</Label>
                  <Input 
                    placeholder="Detailed description of material or service required"
                    value={formData.materialService}
                    onChange={(e) => handleInputChange("materialService", e.target.value)}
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
                      <SelectItem value="lot">Lot</SelectItem>
                      <SelectItem value="job">Job</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Response Due Date</Label>
                  <Input 
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => handleInputChange("dueDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Delivery Location</Label>
                  <Input 
                    placeholder="Site/Warehouse location"
                    value={formData.deliveryLocation}
                    onChange={(e) => handleInputChange("deliveryLocation", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Payment Terms</Label>
                  <Select value={formData.paymentTerms} onValueChange={(v) => handleInputChange("paymentTerms", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Terms" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="immediate">Immediate</SelectItem>
                      <SelectItem value="net15">Net 15 Days</SelectItem>
                      <SelectItem value="net30">Net 30 Days</SelectItem>
                      <SelectItem value="net45">Net 45 Days</SelectItem>
                      <SelectItem value="net60">Net 60 Days</SelectItem>
                      <SelectItem value="advance">100% Advance</SelectItem>
                      <SelectItem value="partial">Partial Advance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Scope / Special Requirements</Label>
                  <Textarea 
                    placeholder="Detailed scope of work, specifications, and any special requirements"
                    rows={4}
                    value={formData.scope}
                    onChange={(e) => handleInputChange("scope", e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit} className="bg-purple-600 hover:bg-purple-700">
                  <Send className="h-4 w-4 mr-2" />
                  Create & Send RFQ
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
                  <p className="text-sm text-gray-500">Total RFQs</p>
                  <p className="text-2xl font-bold text-purple-600">40</p>
                </div>
                <FileText className="h-8 w-8 text-purple-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Pending Response</p>
                  <p className="text-2xl font-bold text-yellow-600">8</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Responses Received</p>
                  <p className="text-2xl font-bold text-green-600">25</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Under Evaluation</p>
                  <p className="text-2xl font-bold text-blue-600">7</p>
                </div>
                <AlertCircle className="h-8 w-8 text-blue-600 opacity-80" />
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
                  placeholder="Search by RFQ No, material, or vendor..."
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
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="received">Received</SelectItem>
                  <SelectItem value="evaluated">Evaluated</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* RFQ Table */}
        <Card>
          <CardHeader>
            <CardTitle>RFQ Records</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>RFQ No</TableHead>
                  <TableHead>Material/Service</TableHead>
                  <TableHead>Target Vendor</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Responses</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRFQs.map((rfq) => (
                  <TableRow key={rfq.id}>
                    <TableCell className="font-medium">{rfq.rfqNo}</TableCell>
                    <TableCell>{rfq.materialService}</TableCell>
                    <TableCell>{rfq.targetVendor}</TableCell>
                    <TableCell>{rfq.quantity}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{rfq.formatType}</Badge>
                    </TableCell>
                    <TableCell>{rfq.dueDate}</TableCell>
                    <TableCell>
                      <Badge className="bg-blue-100 text-blue-800">
                        {rfq.responses} received
                      </Badge>
                    </TableCell>
                    <TableCell>{getStatusBadge(rfq.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" title="View Details">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Resend">
                          <Mail className="h-4 w-4" />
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
