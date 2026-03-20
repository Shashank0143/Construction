"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FaArrowLeft, FaPlus, FaEdit, FaTrash, FaEye } from "react-icons/fa";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import {
  BidComparisonTable,
  CostBreakdownForm,
  ProfitabilityChart,
  VarianceChart,
  AddTenderModal,
  ViewTenderModal,
  EditTenderModal,
  RegisterModal,
} from "@/components/bidding";
import {
  deleteVendorTender,
  setSelectedTender,
  setDefaultMarkup,
} from "@/store/slices/biddingSlice";
import { toast } from "react-toastify";

export default function VendorBiddingPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  
  const {
    vendorTenders,
    vendorBidComparison,
    profitabilityData,
    costVarianceData,
    defaultMarkup,
    selectedTender,
  } = useSelector((state) => state.bidding);
  
  // Local state for modals
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [markup, setMarkup] = useState(defaultMarkup);

  const handleViewTender = (tender) => {
    dispatch(setSelectedTender(tender));
    setIsViewModalOpen(true);
  };

  const handleEditTender = (tender) => {
    dispatch(setSelectedTender(tender));
    setIsEditModalOpen(true);
  };

  const handleDeleteTender = (tenderId) => {
    if (window.confirm("Are you sure you want to delete this tender?")) {
      dispatch(deleteVendorTender(tenderId));
      toast.success("Tender deleted successfully!");
    }
  };

  const handleSaveMarkup = () => {
    dispatch(setDefaultMarkup(parseFloat(markup) || 0));
    toast.success("Default markup saved!");
  };

  const closeAllModals = () => {
    setIsRegisterModalOpen(false);
    setIsViewModalOpen(false);
    setIsEditModalOpen(false);
    setIsAddModalOpen(false);
    dispatch(setSelectedTender(null));
  };

  const getStatusBadge = (status) => {
    const styles = {
      Submitted: "bg-green-100 text-green-800",
      Draft: "bg-yellow-100 text-yellow-800",
      Awarded: "bg-blue-100 text-blue-800",
    };
    return (
      <Badge className={`${styles[status] || "bg-gray-100 text-gray-800"} hover:${styles[status]}`}>
        {status}
      </Badge>
    );
  };

  return (
    <MainLayout>
      {/* Header with Back Button */}
      <div className="flex items-center justify-between mb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900">Vendor Bidding Management</h1>
          <p className="text-gray-600 mt-1">
            Manage your vendor tenders, costs, and analysis.
          </p>
        </motion.div>
        
        <Button
          variant="outline"
          onClick={() => router.push("/bidding")}
          className="flex items-center gap-2"
        >
          <FaArrowLeft className="text-sm" />
          Back to Bidding
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="register" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-flex">
          <TabsTrigger value="register">Registration & Tenders</TabsTrigger>
          <TabsTrigger value="templates">Tender Documents</TabsTrigger>
          <TabsTrigger value="costs">Cost & Markup</TabsTrigger>
          <TabsTrigger value="reporting">Budget & Analysis</TabsTrigger>
        </TabsList>

        {/* Tab 1: Vendor Registration & Tenders */}
        <TabsContent value="register">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Vendor Registration & Tender Tracking</CardTitle>
              <Button
                onClick={() => setIsRegisterModalOpen(true)}
                className="bg-green-500 hover:bg-green-600"
              >
                Manage Profile / Register
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-gray-700">
                Manage your vendor profile, submit required documents, and view your submitted/drafted tenders.
              </p>

              {/* Tenders Table */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Your Tenders</h3>
                {vendorTenders.length > 0 ? (
                  <div className="rounded-lg border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead>Tender Name</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Deadline</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {vendorTenders.map((tender) => (
                          <TableRow key={tender.id} className="hover:bg-gray-50">
                            <TableCell className="font-medium">{tender.name}</TableCell>
                            <TableCell>{getStatusBadge(tender.status)}</TableCell>
                            <TableCell>{tender.deadline}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleViewTender(tender)}
                                  className="text-indigo-600 hover:text-indigo-900"
                                >
                                  <FaEye className="mr-1" /> View
                                </Button>
                                {tender.status === "Draft" && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEditTender(tender)}
                                    className="text-orange-600 hover:text-orange-900"
                                  >
                                    <FaEdit className="mr-1" /> Edit
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteTender(tender.id)}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  <FaTrash className="mr-1" /> Delete
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No tenders submitted yet.</p>
                )}
              </div>

              {/* Notifications Section */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Notifications</h3>
                <p className="text-gray-700">
                  You will receive automated notifications for new tender opportunities, status updates, and deadlines via email.
                </p>
              </div>

              {/* Bid Comparison */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Bid Comparison</h3>
                <BidComparisonTable data={vendorBidComparison} />
              </div>

              {/* Bid Management */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Bid Management Overview</h3>
                <p className="text-gray-700">
                  Your submitted tenders are actively tracked above. You can manage bid details within each tender.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Tender Templates */}
        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle>Create Tender Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-6">
                Use pre-designed templates to quickly draft tender proposals. Define your scope, timeline, and pricing clearly.
              </p>
              <Button
                onClick={() => setIsAddModalOpen(true)}
                className="bg-purple-500 hover:bg-purple-600"
              >
                <FaPlus className="mr-2" /> New Tender from Template
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Cost & Markup */}
        <TabsContent value="costs">
          <Card>
            <CardHeader>
              <CardTitle>Cost Estimation and Markup</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Cost Breakdown */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Detailed Cost Breakdown & Tracking</h3>
                <p className="text-gray-700 mb-4">
                  Enter your project&apos;s detailed cost components for accurate bidding.
                </p>
                <CostBreakdownForm />
              </div>

              {/* Markup Management */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Markup Management</h3>
                <p className="text-gray-700 mb-4">
                  Define and apply your desired profit margins to your estimated costs.
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="markup">Default Markup (%):</Label>
                    <Input
                      type="number"
                      id="markup"
                      value={markup}
                      onChange={(e) => setMarkup(e.target.value)}
                      className="w-24"
                      placeholder="15"
                    />
                  </div>
                  <Button onClick={handleSaveMarkup} className="bg-indigo-500 hover:bg-indigo-600">
                    Save Markup
                  </Button>
                </div>
              </div>

              {/* Estimation Tools */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Integrated Cost Estimation Tools</h3>
                <p className="text-gray-700 mb-4">
                  Our system integrates tools to help you accurately estimate project costs.
                </p>
                <Button className="bg-teal-500 hover:bg-teal-600">
                  Launch Estimation Tool
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 4: Reporting */}
        <TabsContent value="reporting">
          <Card>
            <CardHeader>
              <CardTitle>Reporting and Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Profitability Analysis */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Profitability Analysis</h3>
                <p className="text-gray-700 mb-4">
                  Analyze the profitability of your past and current projects.
                </p>
                <ProfitabilityChart data={profitabilityData} />
              </div>

              {/* Budget vs Actual */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Budget vs. Actual Reporting</h3>
                <p className="text-gray-700 mb-4">
                  Compare your project budgets against actual expenditures.
                </p>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <p><span className="font-medium">Project X:</span> Budget: $100,000, Actual: $105,000</p>
                  <p><span className="font-medium">Project Y:</span> Budget: $50,000, Actual: $48,000</p>
                </div>
              </div>

              {/* Cost Variance */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Cost Variance Analysis</h3>
                <p className="text-gray-700 mb-4">
                  Identify and understand the reasons for differences between planned and actual costs.
                </p>
                <VarianceChart data={costVarianceData} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <RegisterModal 
        isOpen={isRegisterModalOpen} 
        onClose={closeAllModals} 
      />
      <ViewTenderModal 
        isOpen={isViewModalOpen} 
        onClose={closeAllModals} 
        tender={selectedTender} 
      />
      <EditTenderModal 
        isOpen={isEditModalOpen} 
        onClose={closeAllModals} 
        tender={selectedTender} 
      />
      <AddTenderModal 
        isOpen={isAddModalOpen} 
        onClose={closeAllModals} 
      />
    </MainLayout>
  );
}
