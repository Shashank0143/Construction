"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  Plus, 
  FileText,
  Search,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  XCircle,
  FileSignature,
  Briefcase,
  RefreshCw,
  Building2,
  HardHat,
  TrendingUp,
  TrendingDown,
  AlertCircle
} from "lucide-react";
import {
  addVendorContract,
  updateVendorContract,
  deleteVendorContract,
  addSubcontractorContract,
  updateSubcontractorContract,
  deleteSubcontractorContract,
  addWorkorder,
  updateWorkorder,
  deleteWorkorder,
  addVendorChangeOrder,
  updateVendorChangeOrder,
  deleteVendorChangeOrder,
  addSubcontractorChangeOrder,
  updateSubcontractorChangeOrder,
  deleteSubcontractorChangeOrder,
} from "@/store/slices/contractSlice";
import { toast } from "sonner";

export default function ContractManagementPage() {
  const dispatch = useDispatch();
  const { 
    vendorContracts, 
    subcontractorContracts, 
    workorders, 
    vendorChangeOrders, 
    subcontractorChangeOrders 
  } = useSelector((state) => state.contracts);
  const { activeProject } = useSelector((state) => state.projects);

  const [mainTab, setMainTab] = useState("contracts");
  const [contractSubTab, setContractSubTab] = useState("vendor");
  const [changeOrderSubTab, setChangeOrderSubTab] = useState("vendor");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [isWorkorderModalOpen, setIsWorkorderModalOpen] = useState(false);
  const [isChangeOrderModalOpen, setIsChangeOrderModalOpen] = useState(false);
  
  const [currentContract, setCurrentContract] = useState(null);
  const [currentWorkorder, setCurrentWorkorder] = useState(null);
  const [currentChangeOrder, setCurrentChangeOrder] = useState(null);

  // Form states
  const [contractForm, setContractForm] = useState({
    title: "",
    vendor: "",
    status: "Draft",
    amount: "",
  });

  const [workorderForm, setWorkorderForm] = useState({
    description: "",
    subcontractor: "",
    status: "Pending",
    hours: "",
  });

  const [changeOrderForm, setChangeOrderForm] = useState({
    title: "",
    project: "",
    status: "Pending",
    amount: "",
  });

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  // Status badge helper
  const getStatusBadge = (status) => {
    const styles = {
      Active: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      Draft: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      Expired: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
      Pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      "In Progress": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      Completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      Approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      Rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    };
    const icons = {
      Active: <CheckCircle className="h-3 w-3 mr-1" />,
      Draft: <Clock className="h-3 w-3 mr-1" />,
      Expired: <XCircle className="h-3 w-3 mr-1" />,
      Pending: <Clock className="h-3 w-3 mr-1" />,
      "In Progress": <RefreshCw className="h-3 w-3 mr-1" />,
      Completed: <CheckCircle className="h-3 w-3 mr-1" />,
      Approved: <CheckCircle className="h-3 w-3 mr-1" />,
      Rejected: <XCircle className="h-3 w-3 mr-1" />,
    };
    return (
      <Badge className={`${styles[status] || styles.Draft} flex items-center`}>
        {icons[status]}
        {status}
      </Badge>
    );
  };

  // Contract handlers
  const openContractModal = (contract = null) => {
    if (contract) {
      setCurrentContract(contract);
      setContractForm({
        title: contract.title,
        vendor: contract.vendor,
        status: contract.status,
        amount: contract.amount.toString(),
      });
    } else {
      setCurrentContract(null);
      setContractForm({ title: "", vendor: "", status: "Draft", amount: "" });
    }
    setIsContractModalOpen(true);
  };

  const saveContract = () => {
    const contractData = {
      ...contractForm,
      amount: parseFloat(contractForm.amount) || 0,
    };

    if (currentContract) {
      if (currentContract.type === "vendor") {
        dispatch(updateVendorContract({ ...currentContract, ...contractData }));
      } else {
        dispatch(updateSubcontractorContract({ ...currentContract, ...contractData }));
      }
      toast.success("Contract updated successfully!");
    } else {
      if (contractSubTab === "vendor") {
        dispatch(addVendorContract(contractData));
      } else {
        dispatch(addSubcontractorContract(contractData));
      }
      toast.success("Contract created successfully!");
    }
    setIsContractModalOpen(false);
  };

  const handleDeleteContract = (contract) => {
    if (contract.type === "vendor") {
      dispatch(deleteVendorContract(contract.id));
    } else {
      dispatch(deleteSubcontractorContract(contract.id));
    }
    toast.success("Contract deleted successfully!");
  };

  // Workorder handlers
  const openWorkorderModal = (workorder = null) => {
    if (workorder) {
      setCurrentWorkorder(workorder);
      setWorkorderForm({
        description: workorder.description,
        subcontractor: workorder.subcontractor,
        status: workorder.status,
        hours: workorder.hours.toString(),
      });
    } else {
      setCurrentWorkorder(null);
      setWorkorderForm({ description: "", subcontractor: "", status: "Pending", hours: "" });
    }
    setIsWorkorderModalOpen(true);
  };

  const saveWorkorder = () => {
    const workorderData = {
      ...workorderForm,
      hours: parseFloat(workorderForm.hours) || 0,
    };

    if (currentWorkorder) {
      dispatch(updateWorkorder({ ...currentWorkorder, ...workorderData }));
      toast.success("Workorder updated successfully!");
    } else {
      dispatch(addWorkorder(workorderData));
      toast.success("Workorder created successfully!");
    }
    setIsWorkorderModalOpen(false);
  };

  const handleDeleteWorkorder = (id) => {
    dispatch(deleteWorkorder(id));
    toast.success("Workorder deleted successfully!");
  };

  // Change Order handlers
  const openChangeOrderModal = (order = null) => {
    if (order) {
      setCurrentChangeOrder(order);
      setChangeOrderForm({
        title: order.title,
        project: order.project,
        status: order.status,
        amount: order.amount.toString(),
      });
    } else {
      setCurrentChangeOrder(null);
      setChangeOrderForm({ title: "", project: "", status: "Pending", amount: "" });
    }
    setIsChangeOrderModalOpen(true);
  };

  const saveChangeOrder = () => {
    const orderData = {
      ...changeOrderForm,
      amount: parseFloat(changeOrderForm.amount) || 0,
    };

    if (currentChangeOrder) {
      if (currentChangeOrder.type === "vendor") {
        dispatch(updateVendorChangeOrder({ ...currentChangeOrder, ...orderData }));
      } else {
        dispatch(updateSubcontractorChangeOrder({ ...currentChangeOrder, ...orderData }));
      }
      toast.success("Change order updated successfully!");
    } else {
      if (changeOrderSubTab === "vendor") {
        dispatch(addVendorChangeOrder(orderData));
      } else {
        dispatch(addSubcontractorChangeOrder(orderData));
      }
      toast.success("Change order created successfully!");
    }
    setIsChangeOrderModalOpen(false);
  };

  const handleDeleteChangeOrder = (order) => {
    if (order.type === "vendor") {
      dispatch(deleteVendorChangeOrder(order.id));
    } else {
      dispatch(deleteSubcontractorChangeOrder(order.id));
    }
    toast.success("Change order deleted successfully!");
  };

  // Filtered lists
  const activeContracts = contractSubTab === "vendor" ? vendorContracts : subcontractorContracts;
  const filteredContracts = activeContracts.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.vendor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredWorkorders = workorders.filter(w =>
    w.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    w.subcontractor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeChangeOrders = changeOrderSubTab === "vendor" ? vendorChangeOrders : subcontractorChangeOrders;
  const filteredChangeOrders = activeChangeOrders.filter(o =>
    o.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.project.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <MainLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FileSignature className="h-8 w-8 text-blue-600" />
              Contract Management
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Manage contracts, workorders, and change orders
            </p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Vendor Contracts</p>
                  <p className="text-2xl font-bold text-blue-600">{vendorContracts.length}</p>
                </div>
                <Building2 className="h-8 w-8 text-blue-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Subcontractor Contracts</p>
                  <p className="text-2xl font-bold text-orange-600">{subcontractorContracts.length}</p>
                </div>
                <HardHat className="h-8 w-8 text-orange-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Active Workorders</p>
                  <p className="text-2xl font-bold text-green-600">{workorders.length}</p>
                </div>
                <Briefcase className="h-8 w-8 text-green-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Change Orders</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {vendorChangeOrders.length + subcontractorChangeOrders.length}
                  </p>
                </div>
                <RefreshCw className="h-8 w-8 text-purple-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs value={mainTab} onValueChange={setMainTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
            <TabsTrigger value="contracts" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Contract Creation
            </TabsTrigger>
            <TabsTrigger value="workorders" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Subcontractor Workorders
            </TabsTrigger>
            <TabsTrigger value="change-orders" className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Change Order Management
            </TabsTrigger>
          </TabsList>

          {/* Contract Creation Tab */}
          <TabsContent value="contracts" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Contract Creation and Management</CardTitle>
                <Button onClick={() => openContractModal()} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Create New {contractSubTab === "vendor" ? "Vendor" : "Subcontractor"} Contract
                </Button>
              </CardHeader>
              <CardContent>
                {/* Sub-tabs for Vendor/Subcontractor */}
                <div className="border-b border-gray-200 mb-4">
                  <nav className="-mb-px flex space-x-6">
                    <button
                      onClick={() => setContractSubTab("vendor")}
                      className={`py-3 px-1 border-b-2 font-medium text-sm ${
                        contractSubTab === "vendor"
                          ? "border-blue-500 text-blue-600"
                          : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                      }`}
                    >
                      Vendor Contracts
                    </button>
                    <button
                      onClick={() => setContractSubTab("subcontractor")}
                      className={`py-3 px-1 border-b-2 font-medium text-sm ${
                        contractSubTab === "subcontractor"
                          ? "border-blue-500 text-blue-600"
                          : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                      }`}
                    >
                      Subcontractor Contracts
                    </button>
                  </nav>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredContracts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                          No contracts found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredContracts.map((contract) => (
                        <TableRow key={contract.id}>
                          <TableCell className="font-medium">{contract.title}</TableCell>
                          <TableCell>{contract.vendor}</TableCell>
                          <TableCell>{getStatusBadge(contract.status)}</TableCell>
                          <TableCell>${contract.amount.toLocaleString()}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openContractModal(contract)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="text-red-600" onClick={() => handleDeleteContract(contract)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Subcontractor Workorders Tab */}
          <TabsContent value="workorders" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Subcontractor Workorders & Agreements</CardTitle>
                <Button onClick={() => openWorkorderModal()} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  New Workorder
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Description</TableHead>
                      <TableHead>Subcontractor</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredWorkorders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                          No workorders found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredWorkorders.map((workorder) => (
                        <TableRow key={workorder.id}>
                          <TableCell className="font-medium">{workorder.description}</TableCell>
                          <TableCell>{workorder.subcontractor}</TableCell>
                          <TableCell>{getStatusBadge(workorder.status)}</TableCell>
                          <TableCell>{workorder.hours} hrs</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openWorkorderModal(workorder)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="text-red-600" onClick={() => handleDeleteWorkorder(workorder.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Change Order Management Tab */}
          <TabsContent value="change-orders" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Change Order Management</CardTitle>
                <Button onClick={() => openChangeOrderModal()} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Submit New {changeOrderSubTab === "vendor" ? "Vendor" : "Subcontractor"} Order
                </Button>
              </CardHeader>
              <CardContent>
                {/* Sub-tabs for Vendor/Subcontractor Change Orders */}
                <div className="border-b border-gray-200 mb-4">
                  <nav className="-mb-px flex space-x-6">
                    <button
                      onClick={() => setChangeOrderSubTab("vendor")}
                      className={`py-3 px-1 border-b-2 font-medium text-sm ${
                        changeOrderSubTab === "vendor"
                          ? "border-blue-500 text-blue-600"
                          : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                      }`}
                    >
                      Vendor Change Orders
                    </button>
                    <button
                      onClick={() => setChangeOrderSubTab("subcontractor")}
                      className={`py-3 px-1 border-b-2 font-medium text-sm ${
                        changeOrderSubTab === "subcontractor"
                          ? "border-blue-500 text-blue-600"
                          : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                      }`}
                    >
                      Subcontractor Change Orders
                    </button>
                  </nav>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredChangeOrders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                          No change orders found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredChangeOrders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">{order.title}</TableCell>
                          <TableCell>{order.project}</TableCell>
                          <TableCell>{getStatusBadge(order.status)}</TableCell>
                          <TableCell className={order.amount < 0 ? "text-red-600" : "text-green-600"}>
                            <span className="flex items-center">
                              {order.amount < 0 ? <TrendingDown className="h-4 w-4 mr-1" /> : <TrendingUp className="h-4 w-4 mr-1" />}
                              ${Math.abs(order.amount).toLocaleString()}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openChangeOrderModal(order)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="text-red-600" onClick={() => handleDeleteChangeOrder(order)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Contract Modal */}
        <Dialog open={isContractModalOpen} onOpenChange={setIsContractModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {currentContract ? "Edit Contract" : "Create New Contract"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  placeholder="Contract title"
                  value={contractForm.title}
                  onChange={(e) => setContractForm({ ...contractForm, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Vendor</Label>
                <Input
                  placeholder="Vendor name"
                  value={contractForm.vendor}
                  onChange={(e) => setContractForm({ ...contractForm, vendor: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Amount ($)</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={contractForm.amount}
                  onChange={(e) => setContractForm({ ...contractForm, amount: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={contractForm.status} onValueChange={(v) => setContractForm({ ...contractForm, status: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsContractModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveContract} className="bg-blue-600 hover:bg-blue-700">
                Save Contract
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Workorder Modal */}
        <Dialog open={isWorkorderModalOpen} onOpenChange={setIsWorkorderModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {currentWorkorder ? "Edit Workorder" : "Create New Workorder"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  placeholder="Workorder description"
                  value={workorderForm.description}
                  onChange={(e) => setWorkorderForm({ ...workorderForm, description: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Subcontractor</Label>
                <Input
                  placeholder="Subcontractor name"
                  value={workorderForm.subcontractor}
                  onChange={(e) => setWorkorderForm({ ...workorderForm, subcontractor: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Estimated Hours</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={workorderForm.hours}
                  onChange={(e) => setWorkorderForm({ ...workorderForm, hours: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={workorderForm.status} onValueChange={(v) => setWorkorderForm({ ...workorderForm, status: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsWorkorderModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveWorkorder} className="bg-blue-600 hover:bg-blue-700">
                Save Workorder
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Change Order Modal */}
        <Dialog open={isChangeOrderModalOpen} onOpenChange={setIsChangeOrderModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {currentChangeOrder ? "Edit Change Order" : "Create New Change Order"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  placeholder="Change order title"
                  value={changeOrderForm.title}
                  onChange={(e) => setChangeOrderForm({ ...changeOrderForm, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Project</Label>
                <Input
                  placeholder="Related project"
                  value={changeOrderForm.project}
                  onChange={(e) => setChangeOrderForm({ ...changeOrderForm, project: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Amount ($)</Label>
                <Input
                  type="number"
                  placeholder="0 (negative for deductions)"
                  value={changeOrderForm.amount}
                  onChange={(e) => setChangeOrderForm({ ...changeOrderForm, amount: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={changeOrderForm.status} onValueChange={(v) => setChangeOrderForm({ ...changeOrderForm, status: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Approved">Approved</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsChangeOrderModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveChangeOrder} className="bg-blue-600 hover:bg-blue-700">
                Save Change Order
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
