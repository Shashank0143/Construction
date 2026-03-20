"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ClipboardList, 
  FileText, 
  Package, 
  Truck, 
  Users, 
  Wrench, 
  Receipt,
  ArrowRight,
  Search,
  Filter,
  TrendingUp,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function PurchasePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const { activeProject } = useSelector((state) => state.projects);

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  // Feature cards configuration
  const purchaseFeatures = [
    {
      id: "requisition",
      title: "Purchase Requisition",
      description: "Create and manage material/service requisitions from departments",
      icon: ClipboardList,
      route: "/purchase/requisition",
      color: "bg-blue-500",
      stats: { pending: 12, approved: 45, total: 57 },
      category: "procurement"
    },
    {
      id: "rfq",
      title: "Request for Quotation",
      description: "Generate and track RFQs sent to vendors for competitive pricing",
      icon: FileText,
      route: "/purchase/rfq",
      color: "bg-purple-500",
      stats: { pending: 8, approved: 32, total: 40 },
      category: "procurement"
    },
    {
      id: "purchase-order",
      title: "Purchase Order",
      description: "Create, approve, and track purchase orders to suppliers",
      icon: Package,
      route: "/purchase/purchase-order",
      color: "bg-green-500",
      stats: { pending: 15, approved: 89, total: 104 },
      category: "procurement"
    },
    {
      id: "grn",
      title: "Goods Receipt Note",
      description: "Record and verify received materials against purchase orders",
      icon: Truck,
      route: "/purchase/grn",
      color: "bg-orange-500",
      stats: { pending: 6, approved: 78, total: 84 },
      category: "receiving"
    },
    {
      id: "vendor-management",
      title: "Vendor Management",
      description: "Manage vendor/subcontractor registration and compliance",
      icon: Users,
      route: "/purchase/vendor-management",
      color: "bg-indigo-500",
      stats: { active: 45, inactive: 12, total: 57 },
      category: "vendor"
    },
    {
      id: "work-order",
      title: "Work Order Request",
      description: "Create work orders linked to BOQ for contractors and vendors",
      icon: Wrench,
      route: "/purchase/work-order",
      color: "bg-amber-500",
      stats: { pending: 9, approved: 34, total: 43 },
      category: "execution"
    },
    {
      id: "running-bill",
      title: "Vendor Running Bill (RA)",
      description: "Process RA bills with retention and deduction management",
      icon: Receipt,
      route: "/purchase/running-bill",
      color: "bg-teal-500",
      stats: { pending: 11, approved: 67, total: 78 },
      category: "payment"
    },
  ];

  // Summary stats
  const summaryStats = [
    { label: "Total Requisitions", value: "57", icon: ClipboardList, trend: "+12%", color: "text-blue-600" },
    { label: "Active POs", value: "104", icon: Package, trend: "+8%", color: "text-green-600" },
    { label: "Pending GRNs", value: "6", icon: Truck, trend: "-15%", color: "text-orange-600" },
    { label: "Active Vendors", value: "45", icon: Users, trend: "+5%", color: "text-indigo-600" },
  ];

  const handleCardClick = (route) => {
    router.push(route);
  };

  const filteredFeatures = purchaseFeatures.filter(feature =>
    feature.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    feature.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <MainLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Procurement Process Hub
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Manage the complete P2P cycle from request to payment
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search features..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
            <Select defaultValue="all">
              <SelectTrigger className="w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="procurement">Procurement</SelectItem>
                <SelectItem value="receiving">Receiving</SelectItem>
                <SelectItem value="vendor">Vendor</SelectItem>
                <SelectItem value="execution">Execution</SelectItem>
                <SelectItem value="payment">Payment</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryStats.map((stat, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                    <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <stat.icon className={`h-8 w-8 ${stat.color} opacity-80`} />
                    <span className="text-xs text-green-600 flex items-center mt-1">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      {stat.trend}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFeatures.map((feature) => (
            <Card
              key={feature.id}
              className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-[1.02] border-l-4"
              style={{ borderLeftColor: feature.color.replace('bg-', '').includes('-') ? 
                `var(--${feature.color.replace('bg-', '')})` : undefined }}
              onClick={() => handleCardClick(feature.route)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className={`p-3 rounded-lg ${feature.color} text-white`}>
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <Badge variant="outline" className="text-xs capitalize">
                    {feature.category}
                  </Badge>
                </div>
                <CardTitle className="text-lg mt-3">{feature.title}</CardTitle>
                <CardDescription className="text-sm">
                  {feature.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex gap-4 text-sm">
                    {feature.stats.pending !== undefined && (
                      <div className="flex items-center gap-1">
                        <AlertCircle className="h-4 w-4 text-amber-500" />
                        <span className="text-gray-600 dark:text-gray-300">
                          {feature.stats.pending} pending
                        </span>
                      </div>
                    )}
                    {feature.stats.approved !== undefined && (
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                        <span className="text-gray-600 dark:text-gray-300">
                          {feature.stats.approved} done
                        </span>
                      </div>
                    )}
                    {feature.stats.active !== undefined && (
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                        <span className="text-gray-600 dark:text-gray-300">
                          {feature.stats.active} active
                        </span>
                      </div>
                    )}
                  </div>
                  <Button variant="ghost" size="sm" className="text-blue-600">
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button 
                variant="outline" 
                className="flex items-center gap-2"
                onClick={() => router.push('/purchase/requisition')}
              >
                <ClipboardList className="h-4 w-4" />
                New Requisition
              </Button>
              <Button 
                variant="outline" 
                className="flex items-center gap-2"
                onClick={() => router.push('/purchase/purchase-order')}
              >
                <Package className="h-4 w-4" />
                Create PO
              </Button>
              <Button 
                variant="outline" 
                className="flex items-center gap-2"
                onClick={() => router.push('/purchase/grn')}
              >
                <Truck className="h-4 w-4" />
                Record GRN
              </Button>
              <Button 
                variant="outline" 
                className="flex items-center gap-2"
                onClick={() => router.push('/purchase/vendor-management')}
              >
                <Users className="h-4 w-4" />
                Add Vendor
              </Button>
              <Button 
                variant="outline" 
                className="flex items-center gap-2"
                onClick={() => router.push('/purchase/running-bill')}
              >
                <Receipt className="h-4 w-4" />
                Process RA Bill
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
