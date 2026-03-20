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
  ClipboardList,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  Download
} from "lucide-react";
import { addRequisition } from "@/store/slices/purchaseSlice";
import { toast } from "sonner";

export default function PurchaseRequisitionPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [formData, setFormData] = useState({
    requisitionNo: "",
    requestedBy: "",
    department: "",
    materialName: "",
    quantity: "",
    unit: "",
    requiredDate: "",
    purpose: "",
    priority: "normal",
    estimatedCost: "",
    projectReference: "",
  });

  // Sample requisitions data
  const [requisitions] = useState([
    {
      id: 1,
      requisitionNo: "PR-2024-001",
      requestedBy: "John Smith",
      department: "Site Engineering",
      materialName: "Steel Reinforcement Bars",
      quantity: "500",
      unit: "MT",
      requiredDate: "2024-12-20",
      status: "approved",
      priority: "high",
      estimatedCost: "₹25,00,000",
    },
    {
      id: 2,
      requisitionNo: "PR-2024-002",
      requestedBy: "Sarah Johnson",
      department: "Electrical",
      materialName: "Copper Cables 4mm",
      quantity: "2000",
      unit: "Meters",
      requiredDate: "2024-12-18",
      status: "pending",
      priority: "normal",
      estimatedCost: "₹3,50,000",
    },
    {
      id: 3,
      requisitionNo: "PR-2024-003",
      requestedBy: "Mike Chen",
      department: "Plumbing",
      materialName: "PVC Pipes 4inch",
      quantity: "300",
      unit: "Pieces",
      requiredDate: "2024-12-22",
      status: "rejected",
      priority: "low",
      estimatedCost: "₹1,20,000",
    },
    {
      id: 4,
      requisitionNo: "PR-2024-004",
      requestedBy: "Emily Davis",
      department: "Civil",
      materialName: "Ready Mix Concrete M30",
      quantity: "150",
      unit: "Cum",
      requiredDate: "2024-12-19",
      status: "approved",
      priority: "high",
      estimatedCost: "₹9,75,000",
    },
  ]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    const newRequisition = {
      id: Date.now(),
      ...formData,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    
    dispatch(addRequisition(newRequisition));
    toast.success("Purchase Requisition created successfully!");
    setIsDialogOpen(false);
    setFormData({
      requisitionNo: "",
      requestedBy: "",
      department: "",
      materialName: "",
      quantity: "",
      unit: "",
      requiredDate: "",
      purpose: "",
      priority: "normal",
      estimatedCost: "",
      projectReference: "",
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    };
    const icons = {
      approved: <CheckCircle className="h-3 w-3 mr-1" />,
      pending: <Clock className="h-3 w-3 mr-1" />,
      rejected: <XCircle className="h-3 w-3 mr-1" />,
    };
    return (
      <Badge className={`${styles[status]} flex items-center`}>
        {icons[status]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getPriorityBadge = (priority) => {
    const styles = {
      high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
      normal: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      low: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
    };
    return <Badge className={styles[priority]}>{priority.toUpperCase()}</Badge>;
  };

  const filteredRequisitions = requisitions.filter(req => {
    const matchesSearch = req.requisitionNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.materialName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.requestedBy.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || req.status === filterStatus;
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
              <ClipboardList className="h-6 w-6 text-blue-600" />
              Purchase Requisition
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              Create and manage material/service requisitions
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                New Requisition
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Purchase Requisition</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label>Requisition No</Label>
                  <Input 
                    placeholder="PR-2024-XXX"
                    value={formData.requisitionNo}
                    onChange={(e) => handleInputChange("requisitionNo", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Requested By</Label>
                  <Input 
                    placeholder="Employee Name"
                    value={formData.requestedBy}
                    onChange={(e) => handleInputChange("requestedBy", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Select value={formData.department} onValueChange={(v) => handleInputChange("department", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="civil">Civil</SelectItem>
                      <SelectItem value="electrical">Electrical</SelectItem>
                      <SelectItem value="plumbing">Plumbing</SelectItem>
                      <SelectItem value="mechanical">Mechanical</SelectItem>
                      <SelectItem value="site-engineering">Site Engineering</SelectItem>
                      <SelectItem value="safety">Safety</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Project Reference</Label>
                  <Input 
                    placeholder="Project ID or Name"
                    value={formData.projectReference}
                    onChange={(e) => handleInputChange("projectReference", e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Material/Service Name</Label>
                  <Input 
                    placeholder="Enter material or service description"
                    value={formData.materialName}
                    onChange={(e) => handleInputChange("materialName", e.target.value)}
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
                      <SelectItem value="liters">Liters</SelectItem>
                      <SelectItem value="bags">Bags</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Required Date</Label>
                  <Input 
                    type="date"
                    value={formData.requiredDate}
                    onChange={(e) => handleInputChange("requiredDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select value={formData.priority} onValueChange={(v) => handleInputChange("priority", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Estimated Cost</Label>
                  <Input 
                    type="number"
                    placeholder="₹ 0.00"
                    value={formData.estimatedCost}
                    onChange={(e) => handleInputChange("estimatedCost", e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Purpose / Justification</Label>
                  <Textarea 
                    placeholder="Describe the purpose and justification for this requisition"
                    rows={3}
                    value={formData.purpose}
                    onChange={(e) => handleInputChange("purpose", e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
                  Submit Requisition
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by PR No, material, or requester..."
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

        {/* Requisitions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Requisition Records</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>PR No</TableHead>
                  <TableHead>Material/Service</TableHead>
                  <TableHead>Requested By</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Required Date</TableHead>
                  <TableHead>Est. Cost</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequisitions.map((req) => (
                  <TableRow key={req.id}>
                    <TableCell className="font-medium">{req.requisitionNo}</TableCell>
                    <TableCell>{req.materialName}</TableCell>
                    <TableCell>{req.requestedBy}</TableCell>
                    <TableCell>{req.department}</TableCell>
                    <TableCell>{req.quantity} {req.unit}</TableCell>
                    <TableCell>{req.requiredDate}</TableCell>
                    <TableCell>{req.estimatedCost}</TableCell>
                    <TableCell>{getPriorityBadge(req.priority)}</TableCell>
                    <TableCell>{getStatusBadge(req.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-600">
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
