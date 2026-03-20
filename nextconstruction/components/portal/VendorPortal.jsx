"use client";

import { useSelector } from "react-redux";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  FileText,
  Download,
  ExternalLink,
  Users,
  Clock,
  DollarSign,
} from "lucide-react";
import StatCard from "./StatCard";
import { getInvoiceStatusBadge, formatDate, formatCurrency } from "./utils";

// Invoice Tracker Component
const InvoiceTracker = ({ invoices }) => {
  const totalPaid = invoices.filter((i) => i.status === "Paid").length;
  const totalPending = invoices.filter((i) => i.status === "Pending").length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-purple-500" />
              Invoice Tracker
            </CardTitle>
            <CardDescription>
              {totalPaid} Paid • {totalPending} Pending
            </CardDescription>
          </div>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice ID</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">{invoice.id}</TableCell>
                  <TableCell>{invoice.name}</TableCell>
                  <TableCell className="font-semibold">{formatCurrency(invoice.amount)}</TableCell>
                  <TableCell>{formatDate(invoice.date)}</TableCell>
                  <TableCell>{getInvoiceStatusBadge(invoice.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" title="View Details">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
        {invoices.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No invoices available.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Resource Allocation Component
const ResourceAllocation = ({ resources }) => {
  const totalHours = resources.reduce((acc, r) => acc + r.hours, 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-500" />
              Resource Allocation
            </CardTitle>
            <CardDescription>
              {resources.length} Resources • {totalHours} Total Hours
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {resources.map((resource) => (
            <div
              key={resource.id}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <span className="text-purple-600 font-semibold">
                    {resource.name.split(" ").map((n) => n[0]).join("")}
                  </span>
                </div>
                <div>
                  <p className="font-medium">{resource.name}</p>
                  <p className="text-sm text-muted-foreground">{resource.role}</p>
                </div>
              </div>
              <div className="text-right">
                <Badge variant="outline" className="mb-1">
                  {resource.project}
                </Badge>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>{resource.hours}h/week</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        {resources.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No resources allocated.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Contract Summary Component
const ContractSummary = ({ vendorInfo }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-purple-500" />
          Contract Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <span className="text-muted-foreground">Contract ID</span>
            <span className="font-medium">{vendorInfo.currentContract}</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <span className="text-muted-foreground">Entity Type</span>
            <Badge>{vendorInfo.entityType}</Badge>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <span className="text-muted-foreground">Verification Status</span>
            <Badge className="bg-blue-100 text-blue-800">{vendorInfo.verificationStatus}</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Main Vendor Portal Component
const VendorPortal = () => {
  const { vendorInfo, vendorKpis, invoices, resources } = useSelector((state) => state.portal);

  return (
    <div className="space-y-6">
      {/* Vendor Info Header */}
      <Card className="bg-gradient-to-r from-purple-500 to-pink-600 text-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Building2 className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{vendorInfo.vendorName}</h2>
              <p className="text-white/80">{vendorInfo.currentContract}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {vendorKpis.map((kpi) => (
          <StatCard key={kpi.id} {...kpi} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice Tracker - Takes 2 columns */}
        <div className="lg:col-span-2">
          <InvoiceTracker invoices={invoices} />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Contract Summary */}
          <ContractSummary vendorInfo={vendorInfo} />
        </div>
      </div>

      {/* Resource Allocation - Full Width */}
      <ResourceAllocation resources={resources} />
    </div>
  );
};

export default VendorPortal;
