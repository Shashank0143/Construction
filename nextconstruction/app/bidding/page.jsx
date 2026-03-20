"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FaUsers, FaUserTie, FaChartLine, FaClipboardList } from "react-icons/fa";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSelector } from "react-redux";

export default function BiddingDashboard() {
  const { activeProject } = useSelector((state) => state.projects);

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-extrabold text-gray-900">Bidding Management</h1>
        <p className="text-gray-600 mt-2">
          Manage vendor and subcontractor bidding processes.
        </p>
      </motion.div>

      {/* Portal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        {/* Vendor Bidding */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="h-full hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <FaUserTie className="text-3xl text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl text-blue-700">Vendor Bidding</CardTitle>
                  <CardDescription>
                    Manage vendor tenders and submissions
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-6">
                Manage all aspects of bidding as a vendor, from submitting tenders to tracking profitability and cost analysis.
              </p>
              <Link href="/bidding/vendor">
                <Button className="bg-blue-500 hover:bg-blue-600 w-full sm:w-auto">
                  Go to Vendor Bidding
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>

        {/* Subcontractor Tendering */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="h-full hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <FaUsers className="text-3xl text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl text-green-700">Subcontractor Tendering</CardTitle>
                  <CardDescription>
                    Oversee subcontractor bids and tenders
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-6">
                Oversee tenders for subcontractors, manage incoming bids, compare offers, and analyze costs effectively.
              </p>
              <Link href="/bidding/subcontractor">
                <Button className="bg-green-500 hover:bg-green-600 w-full sm:w-auto">
                  Go to Subcontractor Tendering
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Overview Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <FaChartLine className="text-indigo-600" />
              Overall Bidding Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-6">
              This section displays aggregate data, recent bid activities, and key performance indicators across all bidding processes.
            </p>
            
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-4 rounded-xl text-white">
                <FaClipboardList className="text-2xl mb-2 opacity-80" />
                <p className="text-sm opacity-80">Active Tenders</p>
                <p className="text-2xl font-bold">12</p>
              </div>
              
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-4 rounded-xl text-white">
                <FaUsers className="text-2xl mb-2 opacity-80" />
                <p className="text-sm opacity-80">Bids Received</p>
                <p className="text-2xl font-bold">34</p>
              </div>
              
              <div className="bg-gradient-to-br from-purple-500 to-fuchsia-600 p-4 rounded-xl text-white">
                <FaChartLine className="text-2xl mb-2 opacity-80" />
                <p className="text-sm opacity-80">Awarded</p>
                <p className="text-2xl font-bold">8</p>
              </div>
              
              <div className="bg-gradient-to-br from-orange-500 to-amber-600 p-4 rounded-xl text-white">
                <FaUserTie className="text-2xl mb-2 opacity-80" />
                <p className="text-sm opacity-80">Pending Review</p>
                <p className="text-2xl font-bold">5</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </MainLayout>
  );
}
