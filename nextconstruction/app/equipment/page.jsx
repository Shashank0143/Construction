"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import NoDepartmentSelected from "@/components/common/NoDepartmentSelected";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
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
  Search,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  AlertTriangle,
  Wrench,
  Package,
  ArrowRightLeft,
  Settings,
  Calendar,
  MapPin,
  DollarSign,
  RotateCcw,
  Truck,
  HardHat,
  Tool,
} from "lucide-react";
import {
  addEquipment,
  updateEquipment,
  deleteEquipment,
  addIssueRecord,
  markReturned,
  deleteIssueRecord,
  addMaintenanceRecord,
  updateMaintenanceRecord,
  deleteMaintenanceRecord,
} from "@/store/slices/equipmentSlice";
import { toast } from "sonner";

export default function EquipmentManagementPage() {
  const dispatch = useDispatch();
  const { equipment, issueRecords, maintenanceRecords, categories } = useSelector(
    (state) => state.equipment
  );
  const { activeProject } = useSelector((state) => state.projects);
  const { activeDepartment } = useSelector((state) => state.departments);

  const [mainTab, setMainTab] = useState("inventory");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [isEquipmentModalOpen, setIsEquipmentModalOpen] = useState(false);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);

  const [currentEquipment, setCurrentEquipment] = useState(null);
  const [currentMaintenance, setCurrentMaintenance] = useState(null);

  // Form states
  const [equipmentForm, setEquipmentForm] = useState({
    name: "",
    category: "",
    serialNumber: "",
    purchaseDate: "",
    purchasePrice: "",
    status: "Available",
    location: "",
    lastMaintenance: "",
    nextMaintenance: "",
  });

  const [issueForm, setIssueForm] = useState({
    equipmentId: "",
    equipmentName: "",
    issuedTo: "",
    issueDate: "",
    expectedReturnDate: "",
    project: "",
    notes: "",
  });

  const [maintenanceForm, setMaintenanceForm] = useState({
    equipmentId: "",
    equipmentName: "",
    maintenanceType: "Scheduled",
    description: "",
    startDate: "",
    completionDate: "",
    cost: "",
    technician: "",
    status: "In Progress",
  });

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  if (!activeDepartment) {
    return (
      <MainLayout>
        <NoDepartmentSelected />
      </MainLayout>
    );
  }

  // Status badge helper
  const getStatusBadge = (status) => {
    const styles = {
      Available: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      "In Use": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      "Under Maintenance": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      Retired: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
      Issued: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      Returned: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      "In Progress": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      Completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      Scheduled: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
      Repair: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
      Emergency: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    };
    const icons = {
      Available: <CheckCircle className="h-3 w-3 mr-1" />,
      "In Use": <Truck className="h-3 w-3 mr-1" />,
      "Under Maintenance": <Wrench className="h-3 w-3 mr-1" />,
      Retired: <AlertTriangle className="h-3 w-3 mr-1" />,
      Issued: <ArrowRightLeft className="h-3 w-3 mr-1" />,
      Returned: <CheckCircle className="h-3 w-3 mr-1" />,
      "In Progress": <Clock className="h-3 w-3 mr-1" />,
      Completed: <CheckCircle className="h-3 w-3 mr-1" />,
    };
    return (
      <Badge className={`${styles[status] || styles.Available} flex items-center`}>
        {icons[status]}
        {status}
      </Badge>
    );
  };

  // Equipment handlers
  const openEquipmentModal = (eq = null) => {
    if (eq) {
      setCurrentEquipment(eq);
      setEquipmentForm({
        name: eq.name,
        category: eq.category,
        serialNumber: eq.serialNumber,
        purchaseDate: eq.purchaseDate,
        purchasePrice: eq.purchasePrice.toString(),
        status: eq.status,
        location: eq.location,
        lastMaintenance: eq.lastMaintenance || "",
        nextMaintenance: eq.nextMaintenance || "",
      });
    } else {
      setCurrentEquipment(null);
      setEquipmentForm({
        name: "",
        category: "",
        serialNumber: "",
        purchaseDate: "",
        purchasePrice: "",
        status: "Available",
        location: "",
        lastMaintenance: "",
        nextMaintenance: "",
      });
    }
    setIsEquipmentModalOpen(true);
  };

  const saveEquipment = () => {
    const data = {
      ...equipmentForm,
      purchasePrice: parseFloat(equipmentForm.purchasePrice) || 0,
    };

    if (currentEquipment) {
      dispatch(updateEquipment({ ...currentEquipment, ...data }));
      toast.success("Equipment updated successfully!");
    } else {
      dispatch(addEquipment(data));
      toast.success("Equipment added successfully!");
    }
    setIsEquipmentModalOpen(false);
  };

  const handleDeleteEquipment = (id) => {
    dispatch(deleteEquipment(id));
    toast.success("Equipment deleted successfully!");
  };

  // Issue handlers
  const openIssueModal = () => {
    setIssueForm({
      equipmentId: "",
      equipmentName: "",
      issuedTo: "",
      issueDate: new Date().toISOString().slice(0, 10),
      expectedReturnDate: "",
      project: "",
      notes: "",
    });
    setIsIssueModalOpen(true);
  };

  const handleEquipmentSelect = (eqId) => {
    const eq = equipment.find((e) => e.id.toString() === eqId);
    if (eq) {
      setIssueForm({
        ...issueForm,
        equipmentId: eq.id,
        equipmentName: eq.name,
      });
    }
  };

  const saveIssueRecord = () => {
    dispatch(addIssueRecord(issueForm));
    toast.success("Equipment issued successfully!");
    setIsIssueModalOpen(false);
  };

  const handleMarkReturned = (id) => {
    const actualReturnDate = new Date().toISOString().slice(0, 10);
    dispatch(markReturned({ id, actualReturnDate }));
    toast.success("Equipment marked as returned!");
  };

  const handleDeleteIssueRecord = (id) => {
    dispatch(deleteIssueRecord(id));
    toast.success("Issue record deleted!");
  };

  // Maintenance handlers
  const openMaintenanceModal = (record = null) => {
    if (record) {
      setCurrentMaintenance(record);
      setMaintenanceForm({
        equipmentId: record.equipmentId,
        equipmentName: record.equipmentName,
        maintenanceType: record.maintenanceType,
        description: record.description,
        startDate: record.startDate,
        completionDate: record.completionDate || "",
        cost: record.cost.toString(),
        technician: record.technician,
        status: record.status,
      });
    } else {
      setCurrentMaintenance(null);
      setMaintenanceForm({
        equipmentId: "",
        equipmentName: "",
        maintenanceType: "Scheduled",
        description: "",
        startDate: new Date().toISOString().slice(0, 10),
        completionDate: "",
        cost: "",
        technician: "",
        status: "In Progress",
      });
    }
    setIsMaintenanceModalOpen(true);
  };

  const handleMaintenanceEquipmentSelect = (eqId) => {
    const eq = equipment.find((e) => e.id.toString() === eqId);
    if (eq) {
      setMaintenanceForm({
        ...maintenanceForm,
        equipmentId: eq.id,
        equipmentName: eq.name,
      });
    }
  };

  const saveMaintenanceRecord = () => {
    const data = {
      ...maintenanceForm,
      cost: parseFloat(maintenanceForm.cost) || 0,
    };

    if (currentMaintenance) {
      dispatch(updateMaintenanceRecord({ ...currentMaintenance, ...data }));
      toast.success("Maintenance record updated!");
    } else {
      dispatch(addMaintenanceRecord(data));
      toast.success("Maintenance record added!");
    }
    setIsMaintenanceModalOpen(false);
  };

  const handleDeleteMaintenanceRecord = (id) => {
    dispatch(deleteMaintenanceRecord(id));
    toast.success("Maintenance record deleted!");
  };

  // Filtered lists
  const filteredEquipment = equipment.filter(
    (e) =>
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.serialNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredIssueRecords = issueRecords.filter(
    (r) =>
      r.equipmentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.issuedTo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.project.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredMaintenanceRecords = maintenanceRecords.filter(
    (m) =>
      m.equipmentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.technician.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Available equipment for issuing
  const availableEquipment = equipment.filter((e) => e.status === "Available");

  // Stats
  const totalValue = equipment.reduce((sum, e) => sum + e.purchasePrice, 0);
  const availableCount = equipment.filter((e) => e.status === "Available").length;
  const inUseCount = equipment.filter((e) => e.status === "In Use").length;
  const underMaintenanceCount = equipment.filter(
    (e) => e.status === "Under Maintenance"
  ).length;

  return (
    <MainLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Settings className="h-8 w-8 text-blue-600" />
              Equipment Management
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Manage equipment inventory, issues, and maintenance
            </p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search equipment..."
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
                  <p className="text-sm text-gray-500">Total Equipment</p>
                  <p className="text-2xl font-bold text-blue-600">{equipment.length}</p>
                </div>
                <Package className="h-8 w-8 text-blue-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Available</p>
                  <p className="text-2xl font-bold text-green-600">{availableCount}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">In Use</p>
                  <p className="text-2xl font-bold text-orange-600">{inUseCount}</p>
                </div>
                <Truck className="h-8 w-8 text-orange-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Value</p>
                  <p className="text-2xl font-bold text-purple-600">
                    ${totalValue.toLocaleString()}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-purple-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs value={mainTab} onValueChange={setMainTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
            <TabsTrigger value="inventory" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Equipment Inventory
            </TabsTrigger>
            <TabsTrigger value="issue-return" className="flex items-center gap-2">
              <ArrowRightLeft className="h-4 w-4" />
              Issue & Return
            </TabsTrigger>
            <TabsTrigger value="maintenance" className="flex items-center gap-2">
              <Wrench className="h-4 w-4" />
              Maintenance
            </TabsTrigger>
          </TabsList>

          {/* Equipment Inventory Tab */}
          <TabsContent value="inventory" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Equipment Registry</CardTitle>
                <Button onClick={() => openEquipmentModal()} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Equipment
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Serial No.</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEquipment.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                          No equipment found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredEquipment.map((eq) => (
                        <TableRow key={eq.id}>
                          <TableCell className="font-medium">{eq.name}</TableCell>
                          <TableCell>{eq.category}</TableCell>
                          <TableCell className="font-mono text-sm">{eq.serialNumber}</TableCell>
                          <TableCell>{getStatusBadge(eq.status)}</TableCell>
                          <TableCell>
                            <span className="flex items-center gap-1 text-sm">
                              <MapPin className="h-3 w-3" />
                              {eq.location}
                            </span>
                          </TableCell>
                          <TableCell>${eq.purchasePrice.toLocaleString()}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openEquipmentModal(eq)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-600"
                                onClick={() => handleDeleteEquipment(eq.id)}
                              >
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

          {/* Issue & Return Tab */}
          <TabsContent value="issue-return" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Equipment Issue & Return</CardTitle>
                <Button
                  onClick={openIssueModal}
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={availableEquipment.length === 0}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Issue Equipment
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Equipment</TableHead>
                      <TableHead>Issued To</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Issue Date</TableHead>
                      <TableHead>Expected Return</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredIssueRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                          No issue records found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredIssueRecords.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell className="font-medium">{record.equipmentName}</TableCell>
                          <TableCell>
                            <span className="flex items-center gap-1">
                              <HardHat className="h-4 w-4" />
                              {record.issuedTo}
                            </span>
                          </TableCell>
                          <TableCell>{record.project}</TableCell>
                          <TableCell>{record.issueDate}</TableCell>
                          <TableCell>{record.expectedReturnDate}</TableCell>
                          <TableCell>
                            {getStatusBadge(record.returned ? "Returned" : "Issued")}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              {!record.returned ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-green-600 border-green-600 hover:bg-green-50"
                                  onClick={() => handleMarkReturned(record.id)}
                                >
                                  <RotateCcw className="h-4 w-4 mr-1" />
                                  Mark Returned
                                </Button>
                              ) : (
                                <span className="text-sm text-gray-500">
                                  Returned: {record.actualReturnDate}
                                </span>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-600"
                                onClick={() => handleDeleteIssueRecord(record.id)}
                              >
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

          {/* Maintenance Tab */}
          <TabsContent value="maintenance" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Maintenance Records</CardTitle>
                <Button onClick={() => openMaintenanceModal()} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Maintenance Record
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Equipment</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Start Date</TableHead>
                      <TableHead>Technician</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMaintenanceRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center text-gray-500 py-8">
                          No maintenance records found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredMaintenanceRecords.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell className="font-medium">{record.equipmentName}</TableCell>
                          <TableCell>{getStatusBadge(record.maintenanceType)}</TableCell>
                          <TableCell className="max-w-xs truncate">{record.description}</TableCell>
                          <TableCell>{record.startDate}</TableCell>
                          <TableCell>{record.technician}</TableCell>
                          <TableCell>${record.cost.toLocaleString()}</TableCell>
                          <TableCell>{getStatusBadge(record.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openMaintenanceModal(record)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-600"
                                onClick={() => handleDeleteMaintenanceRecord(record.id)}
                              >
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

        {/* Equipment Modal */}
        <Dialog open={isEquipmentModalOpen} onOpenChange={setIsEquipmentModalOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {currentEquipment ? "Edit Equipment" : "Add New Equipment"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Equipment Name</Label>
                  <Input
                    placeholder="e.g., Excavator CAT320"
                    value={equipmentForm.name}
                    onChange={(e) => setEquipmentForm({ ...equipmentForm, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={equipmentForm.category}
                    onValueChange={(v) => setEquipmentForm({ ...equipmentForm, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Serial Number</Label>
                  <Input
                    placeholder="e.g., CAT-EX-001"
                    value={equipmentForm.serialNumber}
                    onChange={(e) => setEquipmentForm({ ...equipmentForm, serialNumber: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={equipmentForm.status}
                    onValueChange={(v) => setEquipmentForm({ ...equipmentForm, status: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Available">Available</SelectItem>
                      <SelectItem value="In Use">In Use</SelectItem>
                      <SelectItem value="Under Maintenance">Under Maintenance</SelectItem>
                      <SelectItem value="Retired">Retired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Purchase Date</Label>
                  <Input
                    type="date"
                    value={equipmentForm.purchaseDate}
                    onChange={(e) => setEquipmentForm({ ...equipmentForm, purchaseDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Purchase Price ($)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={equipmentForm.purchasePrice}
                    onChange={(e) => setEquipmentForm({ ...equipmentForm, purchasePrice: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input
                  placeholder="e.g., Main Warehouse"
                  value={equipmentForm.location}
                  onChange={(e) => setEquipmentForm({ ...equipmentForm, location: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Last Maintenance</Label>
                  <Input
                    type="date"
                    value={equipmentForm.lastMaintenance}
                    onChange={(e) => setEquipmentForm({ ...equipmentForm, lastMaintenance: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Next Maintenance</Label>
                  <Input
                    type="date"
                    value={equipmentForm.nextMaintenance}
                    onChange={(e) => setEquipmentForm({ ...equipmentForm, nextMaintenance: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEquipmentModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveEquipment} className="bg-blue-600 hover:bg-blue-700">
                Save Equipment
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Issue Modal */}
        <Dialog open={isIssueModalOpen} onOpenChange={setIsIssueModalOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Issue Equipment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Select Equipment</Label>
                <Select
                  value={issueForm.equipmentId.toString()}
                  onValueChange={handleEquipmentSelect}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose equipment to issue" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableEquipment.map((eq) => (
                      <SelectItem key={eq.id} value={eq.id.toString()}>
                        {eq.name} ({eq.serialNumber})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Issued To</Label>
                <Input
                  placeholder="Person or team name"
                  value={issueForm.issuedTo}
                  onChange={(e) => setIssueForm({ ...issueForm, issuedTo: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Project</Label>
                <Input
                  placeholder="Project or site name"
                  value={issueForm.project}
                  onChange={(e) => setIssueForm({ ...issueForm, project: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Issue Date</Label>
                  <Input
                    type="date"
                    value={issueForm.issueDate}
                    onChange={(e) => setIssueForm({ ...issueForm, issueDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Expected Return Date</Label>
                  <Input
                    type="date"
                    value={issueForm.expectedReturnDate}
                    onChange={(e) => setIssueForm({ ...issueForm, expectedReturnDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  placeholder="Additional notes..."
                  value={issueForm.notes}
                  onChange={(e) => setIssueForm({ ...issueForm, notes: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsIssueModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveIssueRecord} className="bg-blue-600 hover:bg-blue-700">
                Issue Equipment
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Maintenance Modal */}
        <Dialog open={isMaintenanceModalOpen} onOpenChange={setIsMaintenanceModalOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {currentMaintenance ? "Edit Maintenance Record" : "Add Maintenance Record"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
              <div className="space-y-2">
                <Label>Select Equipment</Label>
                <Select
                  value={maintenanceForm.equipmentId.toString()}
                  onValueChange={handleMaintenanceEquipmentSelect}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    {equipment.map((eq) => (
                      <SelectItem key={eq.id} value={eq.id.toString()}>
                        {eq.name} ({eq.serialNumber})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Maintenance Type</Label>
                  <Select
                    value={maintenanceForm.maintenanceType}
                    onValueChange={(v) => setMaintenanceForm({ ...maintenanceForm, maintenanceType: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Scheduled">Scheduled</SelectItem>
                      <SelectItem value="Repair">Repair</SelectItem>
                      <SelectItem value="Emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={maintenanceForm.status}
                    onValueChange={(v) => setMaintenanceForm({ ...maintenanceForm, status: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Describe the maintenance work..."
                  value={maintenanceForm.description}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input
                    type="date"
                    value={maintenanceForm.startDate}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Completion Date</Label>
                  <Input
                    type="date"
                    value={maintenanceForm.completionDate}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, completionDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Technician</Label>
                  <Input
                    placeholder="Technician or service center"
                    value={maintenanceForm.technician}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, technician: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Cost ($)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={maintenanceForm.cost}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, cost: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsMaintenanceModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveMaintenanceRecord} className="bg-blue-600 hover:bg-blue-700">
                Save Record
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
