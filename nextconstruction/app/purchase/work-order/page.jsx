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
  Wrench,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  Download,
  FileText,
  PlayCircle,
  PauseCircle,
  AlertTriangle
} from "lucide-react";
import { addWorkOrder } from "@/store/slices/purchaseSlice";
import { toast } from "sonner";

export default function WorkOrderPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [formData, setFormData] = useState({
    workOrderNo: "",
    boqReference: "",
    workOrderType: "",
    contractorVendor: "",
    startDate: "",
    targetCompletionDate: "",
    triggerType: "",
    initialValue: "",
    scopeDetails: "",
    projectReference: "",
    location: "",
  });

  // Sample work orders data
  const [workOrders] = useState([
    {
      id: 1,
      workOrderNo: "WO-2024-001",
      boqReference: "BOQ-CIVIL-001",
      workOrderType: "Material & Labour",
      contractorVendor: "BuildTech Services",
      startDate: "2024-12-01",
      targetCompletionDate: "2024-12-31",
      triggerType: "Manual",
      initialValue: "₹45,00,000",
      status: "in-progress",
      progress: 65,
    },
    {
      id: 2,
      workOrderNo: "WO-2024-002",
      boqReference: "BOQ-ELEC-002",
      workOrderType: "Labour Only",
      contractorVendor: "ElectroPro Contractors",
      startDate: "2024-12-05",
      targetCompletionDate: "2025-01-15",
      triggerType: "Automatic",
      initialValue: "₹22,50,000",
      status: "approved",
      progress: 0,
    },
    {
      id: 3,
      workOrderNo: "WO-2024-003",
      boqReference: "BOQ-PLUMB-003",
      workOrderType: "Material & Labour",
      contractorVendor: "AquaFlow Plumbers",
      startDate: "2024-11-15",
      targetCompletionDate: "2024-12-20",
      triggerType: "Manual",
      initialValue: "₹18,75,000",
      status: "completed",
      progress: 100,
    },
    {
      id: 4,
      workOrderNo: "WO-2024-004",
      boqReference: "BOQ-CIVIL-004",
      workOrderType: "Labour Only",
      contractorVendor: "SafetyFirst Contractors",
      startDate: "2024-12-10",
      targetCompletionDate: "2025-01-30",
      triggerType: "Manual",
      initialValue: "₹35,00,000",
      status: "pending",
      progress: 0,
    },
    {
      id: 5,
      workOrderNo: "WO-2024-005",
      boqReference: "BOQ-FINISH-005",
      workOrderType: "Material & Labour",
      contractorVendor: "PaintPro Services",
      startDate: "2024-12-08",
      targetCompletionDate: "2024-12-25",
      triggerType: "Automatic",
      initialValue: "₹12,50,000",
      status: "on-hold",
      progress: 25,
    },
  ]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    const newWorkOrder = {
      id: Date.now(),
      ...formData,
      status: "pending",
      progress: 0,
      createdAt: new Date().toISOString(),
    };
    
    dispatch(addWorkOrder(newWorkOrder));
    toast.success("Work Order created successfully!");
    setIsDialogOpen(false);
    setFormData({
      workOrderNo: "",
      boqReference: "",
      workOrderType: "",
      contractorVendor: "",
      startDate: "",
      targetCompletionDate: "",
      triggerType: "",
      initialValue: "",
      scopeDetails: "",
      projectReference: "",
      location: "",
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
      approved: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      "in-progress": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      "on-hold": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
      cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    };
    const icons = {
      pending: <Clock className="h-3 w-3 mr-1" />,
      approved: <CheckCircle className="h-3 w-3 mr-1" />,
      "in-progress": <PlayCircle className="h-3 w-3 mr-1" />,
      completed: <CheckCircle className="h-3 w-3 mr-1" />,
      "on-hold": <PauseCircle className="h-3 w-3 mr-1" />,
      cancelled: <XCircle className="h-3 w-3 mr-1" />,
    };
    return (
      <Badge className={`${styles[status]} flex items-center`}>
        {icons[status]}
        {status.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
      </Badge>
    );
  };

  const filteredWorkOrders = workOrders.filter(wo => {
    const matchesSearch = wo.workOrderNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      wo.contractorVendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      wo.boqReference.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || wo.status === filterStatus;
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
              <Wrench className="h-6 w-6 text-amber-600" />
              Work Order Request
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              Create work orders linked to BOQ for contractors and vendors
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-amber-600 hover:bg-amber-700">
                <Plus className="h-4 w-4 mr-2" />
                Create Work Order
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Work Order</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label>Work Order No</Label>
                  <Input 
                    placeholder="WO-2024-XXX"
                    value={formData.workOrderNo}
                    onChange={(e) => handleInputChange("workOrderNo", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>BOQ Reference ID</Label>
                  <Input 
                    placeholder="BOQ-XXX-XXX"
                    value={formData.boqReference}
                    onChange={(e) => handleInputChange("boqReference", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Work Order Type</Label>
                  <Select value={formData.workOrderType} onValueChange={(v) => handleInputChange("workOrderType", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="material-labour">Material & Labour</SelectItem>
                      <SelectItem value="labour-only">Labour Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Contractor/Vendor</Label>
                  <Select value={formData.contractorVendor} onValueChange={(v) => handleInputChange("contractorVendor", v)}>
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
                  <Label>Project Reference</Label>
                  <Input 
                    placeholder="Project name or ID"
                    value={formData.projectReference}
                    onChange={(e) => handleInputChange("projectReference", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input 
                    placeholder="Work location/site"
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input 
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleInputChange("startDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Target Completion Date</Label>
                  <Input 
                    type="date"
                    value={formData.targetCompletionDate}
                    onChange={(e) => handleInputChange("targetCompletionDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Trigger Type</Label>
                  <Select value={formData.triggerType} onValueChange={(v) => handleInputChange("triggerType", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Trigger" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manual (Admin)</SelectItem>
                      <SelectItem value="automatic">Automatic (Approval Trigger)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Initial Value (₹)</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.initialValue}
                    onChange={(e) => handleInputChange("initialValue", e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Scope / Customization Details / Amendments</Label>
                  <Textarea 
                    placeholder="Detailed scope of work, specifications, any amendments to standard BOQ items"
                    rows={4}
                    value={formData.scopeDetails}
                    onChange={(e) => handleInputChange("scopeDetails", e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit} className="bg-amber-600 hover:bg-amber-700">
                  Create Work Order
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
                  <p className="text-sm text-gray-500">Total WOs</p>
                  <p className="text-2xl font-bold text-amber-600">43</p>
                </div>
                <Wrench className="h-8 w-8 text-amber-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Pending</p>
                  <p className="text-2xl font-bold text-gray-600">9</p>
                </div>
                <Clock className="h-8 w-8 text-gray-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">In Progress</p>
                  <p className="text-2xl font-bold text-yellow-600">18</p>
                </div>
                <PlayCircle className="h-8 w-8 text-yellow-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">On Hold</p>
                  <p className="text-2xl font-bold text-orange-600">3</p>
                </div>
                <PauseCircle className="h-8 w-8 text-orange-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Completed</p>
                  <p className="text-2xl font-bold text-green-600">13</p>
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
                  placeholder="Search by WO No, contractor, or BOQ reference..."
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
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="on-hold">On Hold</SelectItem>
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

        {/* Work Orders Table */}
        <Card>
          <CardHeader>
            <CardTitle>Work Order Records</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>WO Number</TableHead>
                  <TableHead>BOQ Ref</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Contractor</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>Target Date</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWorkOrders.map((wo) => (
                  <TableRow key={wo.id}>
                    <TableCell className="font-medium">{wo.workOrderNo}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="flex items-center gap-1 w-fit">
                        <FileText className="h-3 w-3" />
                        {wo.boqReference}
                      </Badge>
                    </TableCell>
                    <TableCell>{wo.workOrderType}</TableCell>
                    <TableCell>{wo.contractorVendor}</TableCell>
                    <TableCell>{wo.startDate}</TableCell>
                    <TableCell>{wo.targetCompletionDate}</TableCell>
                    <TableCell className="font-semibold">{wo.initialValue}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              wo.progress === 100 ? 'bg-green-500' : 
                              wo.progress > 0 ? 'bg-amber-500' : 'bg-gray-300'
                            }`}
                            style={{ width: `${wo.progress}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-600">{wo.progress}%</span>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(wo.status)}</TableCell>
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
