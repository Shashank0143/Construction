"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FaArrowLeft, FaPlus, FaEye, FaEdit, FaAward } from "react-icons/fa";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
} from "@/components/bidding";
import {
  awardBid,
  setSelectedTender,
  addIssuedTender,
} from "@/store/slices/biddingSlice";
import { toast } from "react-toastify";

export default function SubcontractorBiddingPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  
  const {
    issuedTenders,
    subcontractorBids,
    subcontractorBidComparison,
    profitabilityData,
    costVarianceData,
    selectedTender,
  } = useSelector((state) => state.bidding);
  
  // Local state for modals
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleViewBids = (tender) => {
    dispatch(setSelectedTender(tender));
    setIsViewModalOpen(true);
  };

  const handleEditTender = (tender) => {
    dispatch(setSelectedTender(tender));
    setIsEditModalOpen(true);
  };

  const handleAwardBid = (bidId) => {
    if (window.confirm("Are you sure you want to award this bid?")) {
      dispatch(awardBid(bidId));
      toast.success("Bid awarded successfully!");
    }
  };

  const handleCreateTender = (tenderData) => {
    dispatch(addIssuedTender(tenderData));
  };

  const closeAllModals = () => {
    setIsViewModalOpen(false);
    setIsEditModalOpen(false);
    setIsAddModalOpen(false);
    dispatch(setSelectedTender(null));
  };

  const getStatusBadge = (status) => {
    const styles = {
      Open: "bg-green-100 text-green-800",
      Closed: "bg-red-100 text-red-800",
      Awarded: "bg-blue-100 text-blue-800",
      Received: "bg-blue-100 text-blue-800",
      Rejected: "bg-gray-100 text-gray-800",
    };
    return (
      <Badge className={`${styles[status] || "bg-gray-100 text-gray-800"} hover:${styles[status]}`}>
        {status}
      </Badge>
    );
  };

  const formatCurrency = (value) => `$${value.toLocaleString()}`;

  return (
    <MainLayout>
      {/* Header with Back Button */}
      <div className="flex items-center justify-between mb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900">Subcontractor Tendering Management</h1>
          <p className="text-gray-600 mt-1">
            Manage tenders issued to subcontractors and track bids.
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
      <Tabs defaultValue="tenders" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-flex">
          <TabsTrigger value="tenders">Manage Tenders & Bids</TabsTrigger>
          <TabsTrigger value="templates">Create Tender Templates</TabsTrigger>
          <TabsTrigger value="costs">Cost Management</TabsTrigger>
          <TabsTrigger value="reporting">Analysis & Reporting</TabsTrigger>
        </TabsList>

        {/* Tab 1: Manage Tenders & Bids */}
        <TabsContent value="tenders">
          <Card>
            <CardHeader>
              <CardTitle>Manage Tenders Issued to Subcontractors</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <p className="text-gray-600">
                Here you can view, create, and manage tenders issued to potential subcontractors.
              </p>

              <Button
                onClick={() => setIsAddModalOpen(true)}
                className="bg-blue-500 hover:bg-blue-600"
              >
                <FaPlus className="mr-2" /> Create New Tender
              </Button>

              {/* Issued Tenders Table */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Your Issued Tenders</h3>
                {issuedTenders.length > 0 ? (
                  <div className="rounded-lg border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead>Tender Name</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Bids Received</TableHead>
                          <TableHead>Deadline</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {issuedTenders.map((tender) => (
                          <TableRow key={tender.id} className="hover:bg-gray-50">
                            <TableCell className="font-medium">{tender.name}</TableCell>
                            <TableCell>{getStatusBadge(tender.status)}</TableCell>
                            <TableCell>{tender.bidCount}</TableCell>
                            <TableCell>{tender.deadline}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleViewBids(tender)}
                                  className="text-indigo-600 hover:text-indigo-900"
                                >
                                  <FaEye className="mr-1" /> View Bids
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditTender(tender)}
                                  className="text-blue-600 hover:text-blue-900"
                                >
                                  <FaEdit className="mr-1" /> Edit
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No tenders issued yet.</p>
                )}
              </div>

              {/* Automated Notifications */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Automated Notifications</h3>
                <p className="text-gray-600">
                  Subcontractors are automatically notified of new tender opportunities and tender updates.
                </p>
              </div>

              {/* Bid Comparison Matrix */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Bid Comparison Matrix</h3>
                <BidComparisonTable data={subcontractorBidComparison} isSubcontractorView={true} />
              </div>

              {/* Subcontractor Bid Tracking */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Subcontractor Bid Tracking</h3>
                <p className="text-gray-600 mb-4">
                  Monitor all incoming bids from subcontractors.
                </p>
                {subcontractorBids.length > 0 ? (
                  <div className="rounded-lg border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead>Tender</TableHead>
                          <TableHead>Subcontractor</TableHead>
                          <TableHead>Bid Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {subcontractorBids.map((bid) => (
                          <TableRow key={bid.id} className="hover:bg-gray-50">
                            <TableCell className="font-medium">{bid.tender}</TableCell>
                            <TableCell>{bid.subcontractor}</TableCell>
                            <TableCell className="font-semibold text-green-600">
                              {formatCurrency(bid.bidAmount)}
                            </TableCell>
                            <TableCell>{getStatusBadge(bid.status)}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-indigo-600 hover:text-indigo-900"
                                >
                                  <FaEye className="mr-1" /> Review
                                </Button>
                                {bid.status === "Received" && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleAwardBid(bid.id)}
                                    className="text-green-600 hover:text-green-900"
                                  >
                                    <FaAward className="mr-1" /> Award
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No bids received yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Tender Templates */}
        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle>Create & Manage Tender Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-6">
                Utilize and customize templates to efficiently create clear and comprehensive tender documents for subcontractors.
              </p>
              <Button className="bg-purple-500 hover:bg-purple-600">
                <FaPlus className="mr-2" /> New Tender Template
              </Button>
              
              <div className="mt-8">
                <h3 className="text-xl font-semibold mb-3">Existing Templates</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Standard Electrical Subcontract</li>
                  <li>HVAC Installation Request for Proposal</li>
                  <li>General Labor Tender</li>
                  <li>Plumbing Work Contract</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Cost Management */}
        <TabsContent value="costs">
          <Card>
            <CardHeader>
              <CardTitle>Project Cost Management & Tracking</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Cost Breakdown */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Detailed Cost Breakdown for Projects</h3>
                <p className="text-gray-600 mb-4">
                  Track and manage the detailed cost components of your projects, including those from subcontractors.
                </p>
                <CostBreakdownForm />
              </div>

              {/* Estimation Tools */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Integrated Cost Estimation Tools</h3>
                <p className="text-gray-600 mb-4">
                  Use our integrated tools to estimate project costs before issuing tenders, helping you set realistic budgets.
                </p>
                <Button className="bg-teal-500 hover:bg-teal-600">
                  Launch Estimation Tool
                </Button>
              </div>

              {/* Cost Tracking */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Cost Tracking (Labor, Materials, Equipment)</h3>
                <p className="text-gray-600 mb-4">
                  Monitor all expenditures related to labor, materials, and equipment for your projects, including subcontractor costs.
                </p>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-700">Tracked Items: Labor Hours, Material Units, Equipment Usage.</p>
                  <Button variant="outline" className="mt-3 bg-yellow-500 hover:bg-yellow-600 text-white border-0">
                    View Detailed Cost Logs
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 4: Reporting */}
        <TabsContent value="reporting">
          <Card>
            <CardHeader>
              <CardTitle>Project Reporting and Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Profitability Analysis */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Profitability Analysis of Projects</h3>
                <p className="text-gray-600 mb-4">
                  Assess the profitability of projects, taking into account subcontractor costs.
                </p>
                <ProfitabilityChart data={profitabilityData} />
              </div>

              {/* Budget vs Actual */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Budget vs. Actual Reporting</h3>
                <p className="text-gray-600 mb-4">
                  Compare budgeted costs against actual spending for projects, including subcontractor payments.
                </p>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <p><span className="font-medium">Project Alpha:</span> Budget: $200,000, Actual: $210,000</p>
                  <p><span className="font-medium">Project Beta:</span> Budget: $75,000, Actual: $72,000</p>
                </div>
              </div>

              {/* Cost Variance */}
              <div>
                <h3 className="text-xl font-semibold mb-3">Cost Variance Analysis</h3>
                <p className="text-gray-600 mb-4">
                  Deep dive into cost variances to understand overruns or savings on projects involving subcontractors.
                </p>
                <VarianceChart data={costVarianceData} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <ViewTenderModal 
        isOpen={isViewModalOpen} 
        onClose={closeAllModals} 
        tender={selectedTender} 
      />
      <EditTenderModal 
        isOpen={isEditModalOpen} 
        onClose={closeAllModals} 
        tender={selectedTender}
        isIssued={true}
      />
      <AddTenderModal 
        isOpen={isAddModalOpen} 
        onClose={closeAllModals}
      />
    </MainLayout>
  );
}
