"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  ArrowLeft, 
  Plus, 
  Users,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Download,
  Upload,
  Building2,
  HardHat,
  FileText,
  Phone,
  Mail,
  MapPin
} from "lucide-react";
import { addVendor } from "@/store/slices/purchaseSlice";
import { toast } from "sonner";

export default function VendorManagementPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [entityType, setEntityType] = useState("vendor");

  const [formData, setFormData] = useState({
    // Common fields
    entityType: "vendor",
    companyName: "",
    contactPerson: "",
    phone: "",
    email: "",
    address: "",
    gstin: "",
    pan: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    complianceStatus: "",
    
    // Vendor specific
    materialCategory: "",
    creditPeriod: "",
    
    // Subcontractor specific
    tradeSpecialization: "",
    labourStrength: "",
    safetyTrainingCert: "",
    wcPolicy: "",
    previousProjects: "",
  });

  // Sample vendors data
  const [vendors] = useState([
    {
      id: 1,
      type: "vendor",
      companyName: "Steel Solutions Pvt Ltd",
      contactPerson: "Rajesh Kumar",
      phone: "+91 98765 43210",
      email: "rajesh@steelsolutions.com",
      gstin: "27AABCS1234C1Z5",
      materialCategory: "Steel & Iron",
      status: "active",
      complianceStatus: "compliant",
      rating: 4.5,
    },
    {
      id: 2,
      type: "vendor",
      companyName: "Cement Corp India",
      contactPerson: "Amit Shah",
      phone: "+91 98765 11111",
      email: "amit@cementcorp.in",
      gstin: "27AABCC5678D2Z8",
      materialCategory: "Cement & RMC",
      status: "active",
      complianceStatus: "compliant",
      rating: 4.8,
    },
    {
      id: 3,
      type: "subcontractor",
      companyName: "BuildTech Services",
      contactPerson: "Suresh Patel",
      phone: "+91 98765 22222",
      email: "suresh@buildtech.com",
      gstin: "27AABCB9012E3Z1",
      tradeSpecialization: "Waterproofing",
      status: "active",
      complianceStatus: "compliant",
      labourStrength: "50+",
      rating: 4.2,
    },
    {
      id: 4,
      type: "subcontractor",
      companyName: "ElectroPro Contractors",
      contactPerson: "Vikram Singh",
      phone: "+91 98765 33333",
      email: "vikram@electropro.in",
      gstin: "27AABCE3456F4Z4",
      tradeSpecialization: "Electrical",
      status: "inactive",
      complianceStatus: "non-compliant",
      labourStrength: "30+",
      rating: 3.8,
    },
    {
      id: 5,
      type: "vendor",
      companyName: "PlumbPro Solutions",
      contactPerson: "Anand Sharma",
      phone: "+91 98765 44444",
      email: "anand@plumbpro.com",
      gstin: "27AABCP7890G5Z7",
      materialCategory: "Plumbing Materials",
      status: "active",
      complianceStatus: "pending",
      rating: 4.0,
    },
  ]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleEntityTypeChange = (type) => {
    setEntityType(type);
    setFormData(prev => ({ ...prev, entityType: type }));
  };

  const handleSubmit = () => {
    const newVendor = {
      id: Date.now(),
      ...formData,
      type: entityType,
      status: "active",
      rating: 0,
      createdAt: new Date().toISOString(),
    };
    
    dispatch(addVendor(newVendor));
    toast.success(`${entityType === "vendor" ? "Vendor" : "Subcontractor"} registered successfully!`);
    setIsDialogOpen(false);
    setFormData({
      entityType: "vendor",
      companyName: "",
      contactPerson: "",
      phone: "",
      email: "",
      address: "",
      gstin: "",
      pan: "",
      bankName: "",
      accountNumber: "",
      ifscCode: "",
      complianceStatus: "",
      materialCategory: "",
      creditPeriod: "",
      tradeSpecialization: "",
      labourStrength: "",
      safetyTrainingCert: "",
      wcPolicy: "",
      previousProjects: "",
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      active: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      inactive: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
      blacklisted: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    };
    return <Badge className={styles[status]}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
  };

  const getComplianceBadge = (status) => {
    const styles = {
      compliant: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      "non-compliant": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    };
    const icons = {
      compliant: <CheckCircle className="h-3 w-3 mr-1" />,
      "non-compliant": <XCircle className="h-3 w-3 mr-1" />,
      pending: <AlertTriangle className="h-3 w-3 mr-1" />,
    };
    return (
      <Badge className={`${styles[status]} flex items-center`}>
        {icons[status]}
        {status.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
      </Badge>
    );
  };

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = vendor.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vendor.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vendor.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || vendor.status === filterStatus;
    const matchesType = filterType === "all" || vendor.type === filterType;
    return matchesSearch && matchesStatus && matchesType;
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
              <Users className="h-6 w-6 text-indigo-600" />
              Vendor Management
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              Manage vendor and subcontractor registration and compliance
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                <Plus className="h-4 w-4 mr-2" />
                Add Vendor/Subcontractor
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Register New Vendor/Subcontractor</DialogTitle>
              </DialogHeader>
              
              {/* Entity Type Selection */}
              <div className="py-4">
                <Label className="mb-3 block">Entity Type</Label>
                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant={entityType === "vendor" ? "default" : "outline"}
                    className={entityType === "vendor" ? "bg-indigo-600" : ""}
                    onClick={() => handleEntityTypeChange("vendor")}
                  >
                    <Building2 className="h-4 w-4 mr-2" />
                    Vendor (Material Supplier)
                  </Button>
                  <Button
                    type="button"
                    variant={entityType === "subcontractor" ? "default" : "outline"}
                    className={entityType === "subcontractor" ? "bg-indigo-600" : ""}
                    onClick={() => handleEntityTypeChange("subcontractor")}
                  >
                    <HardHat className="h-4 w-4 mr-2" />
                    Subcontractor (Services)
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Common Fields */}
                <div className="space-y-2 md:col-span-2">
                  <Label>Company Name</Label>
                  <Input 
                    placeholder="Legal company name"
                    value={formData.companyName}
                    onChange={(e) => handleInputChange("companyName", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Person</Label>
                  <Input 
                    placeholder="Primary contact name"
                    value={formData.contactPerson}
                    onChange={(e) => handleInputChange("contactPerson", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input 
                    placeholder="+91 XXXXX XXXXX"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input 
                    type="email"
                    placeholder="company@email.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>GSTIN</Label>
                  <Input 
                    placeholder="22AAAAA0000A1Z5"
                    value={formData.gstin}
                    onChange={(e) => handleInputChange("gstin", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>PAN</Label>
                  <Input 
                    placeholder="AAAAA0000A"
                    value={formData.pan}
                    onChange={(e) => handleInputChange("pan", e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Address</Label>
                  <Textarea 
                    placeholder="Complete address with pincode"
                    rows={2}
                    value={formData.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                  />
                </div>

                {/* Conditional Fields based on Entity Type */}
                {entityType === "vendor" ? (
                  <>
                    <div className="space-y-2">
                      <Label>Material Category</Label>
                      <Select value={formData.materialCategory} onValueChange={(v) => handleInputChange("materialCategory", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="steel">Steel & Iron</SelectItem>
                          <SelectItem value="cement">Cement & RMC</SelectItem>
                          <SelectItem value="electrical">Electrical Materials</SelectItem>
                          <SelectItem value="plumbing">Plumbing Materials</SelectItem>
                          <SelectItem value="hardware">Hardware & Fixtures</SelectItem>
                          <SelectItem value="paints">Paints & Finishes</SelectItem>
                          <SelectItem value="tiles">Tiles & Flooring</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Credit Period</Label>
                      <Select value={formData.creditPeriod} onValueChange={(v) => handleInputChange("creditPeriod", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Period" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="immediate">No Credit (COD)</SelectItem>
                          <SelectItem value="15">15 Days</SelectItem>
                          <SelectItem value="30">30 Days</SelectItem>
                          <SelectItem value="45">45 Days</SelectItem>
                          <SelectItem value="60">60 Days</SelectItem>
                          <SelectItem value="90">90 Days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label>Trade/Specialization</Label>
                      <Select value={formData.tradeSpecialization} onValueChange={(v) => handleInputChange("tradeSpecialization", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Trade" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="civil">Civil Works</SelectItem>
                          <SelectItem value="electrical">Electrical</SelectItem>
                          <SelectItem value="plumbing">Plumbing</SelectItem>
                          <SelectItem value="hvac">HVAC</SelectItem>
                          <SelectItem value="waterproofing">Waterproofing</SelectItem>
                          <SelectItem value="painting">Painting</SelectItem>
                          <SelectItem value="carpentry">Carpentry</SelectItem>
                          <SelectItem value="fabrication">Steel Fabrication</SelectItem>
                          <SelectItem value="flooring">Flooring & Tiling</SelectItem>
                          <SelectItem value="glazing">Aluminium & Glazing</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Labour Strength</Label>
                      <Select value={formData.labourStrength} onValueChange={(v) => handleInputChange("labourStrength", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Strength" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1-10">1-10 Workers</SelectItem>
                          <SelectItem value="11-25">11-25 Workers</SelectItem>
                          <SelectItem value="26-50">26-50 Workers</SelectItem>
                          <SelectItem value="51-100">51-100 Workers</SelectItem>
                          <SelectItem value="100+">100+ Workers</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Safety Training Certificate</Label>
                      <Input 
                        placeholder="Certificate number"
                        value={formData.safetyTrainingCert}
                        onChange={(e) => handleInputChange("safetyTrainingCert", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Workmen Compensation Policy No.</Label>
                      <Input 
                        placeholder="WC Policy number"
                        value={formData.wcPolicy}
                        onChange={(e) => handleInputChange("wcPolicy", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Previous Project References</Label>
                      <Textarea 
                        placeholder="List previous project names and values"
                        rows={2}
                        value={formData.previousProjects}
                        onChange={(e) => handleInputChange("previousProjects", e.target.value)}
                      />
                    </div>
                  </>
                )}

                {/* Bank Details */}
                <div className="space-y-2 md:col-span-2 pt-4 border-t">
                  <Label className="text-base font-semibold">Bank Details</Label>
                </div>
                <div className="space-y-2">
                  <Label>Bank Name</Label>
                  <Input 
                    placeholder="Bank name"
                    value={formData.bankName}
                    onChange={(e) => handleInputChange("bankName", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Account Number</Label>
                  <Input 
                    placeholder="Account number"
                    value={formData.accountNumber}
                    onChange={(e) => handleInputChange("accountNumber", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>IFSC Code</Label>
                  <Input 
                    placeholder="IFSC code"
                    value={formData.ifscCode}
                    onChange={(e) => handleInputChange("ifscCode", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Compliance Status</Label>
                  <Select value={formData.complianceStatus} onValueChange={(v) => handleInputChange("complianceStatus", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="compliant">Compliant</SelectItem>
                      <SelectItem value="non-compliant">Non-Compliant</SelectItem>
                      <SelectItem value="pending">Pending Review</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="md:col-span-2">
                  <Button variant="outline" className="w-full">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Registration Documents
                  </Button>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit} className="bg-indigo-600 hover:bg-indigo-700">
                  Register {entityType === "vendor" ? "Vendor" : "Subcontractor"}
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
                  <p className="text-sm text-gray-500">Total Vendors</p>
                  <p className="text-2xl font-bold text-indigo-600">57</p>
                </div>
                <Users className="h-8 w-8 text-indigo-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Material Suppliers</p>
                  <p className="text-2xl font-bold text-blue-600">32</p>
                </div>
                <Building2 className="h-8 w-8 text-blue-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Subcontractors</p>
                  <p className="text-2xl font-bold text-orange-600">25</p>
                </div>
                <HardHat className="h-8 w-8 text-orange-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Compliant</p>
                  <p className="text-2xl font-bold text-green-600">45</p>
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
                  placeholder="Search by name, contact, or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="vendor">Vendors</SelectItem>
                  <SelectItem value="subcontractor">Subcontractors</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full md:w-40">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="blacklisted">Blacklisted</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Vendors Table */}
        <Card>
          <CardHeader>
            <CardTitle>Vendor/Subcontractor Directory</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Category/Trade</TableHead>
                  <TableHead>GSTIN</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Compliance</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVendors.map((vendor) => (
                  <TableRow key={vendor.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{vendor.companyName}</p>
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <Mail className="h-3 w-3" /> {vendor.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="flex items-center gap-1 w-fit">
                        {vendor.type === "vendor" ? <Building2 className="h-3 w-3" /> : <HardHat className="h-3 w-3" />}
                        {vendor.type.charAt(0).toUpperCase() + vendor.type.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">{vendor.contactPerson}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {vendor.phone}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>{vendor.materialCategory || vendor.tradeSpecialization}</TableCell>
                    <TableCell className="font-mono text-xs">{vendor.gstin}</TableCell>
                    <TableCell>{getStatusBadge(vendor.status)}</TableCell>
                    <TableCell>{getComplianceBadge(vendor.complianceStatus)}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <span className="text-yellow-500">★</span>
                        <span className="ml-1">{vendor.rating}</span>
                      </div>
                    </TableCell>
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
