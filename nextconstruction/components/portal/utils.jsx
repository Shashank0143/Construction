"use client";

import { Badge } from "@/components/ui/badge";

/**
 * Get milestone status badge
 */
export const getMilestoneStatusBadge = (status) => {
  switch (status) {
    case "Completed":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Completed</Badge>;
    case "In Progress":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">In Progress</Badge>;
    case "Upcoming":
      return <Badge className="bg-gray-100 text-gray-600 hover:bg-gray-200">Upcoming</Badge>;
    case "Delayed":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Delayed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

/**
 * Get invoice status badge
 */
export const getInvoiceStatusBadge = (status) => {
  switch (status) {
    case "Paid":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Paid</Badge>;
    case "Pending":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Pending</Badge>;
    case "Overdue":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Overdue</Badge>;
    case "Cancelled":
      return <Badge className="bg-gray-100 text-gray-600 hover:bg-gray-200">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

/**
 * Get report type badge
 */
export const getReportTypeBadge = (type) => {
  switch (type) {
    case "Progress":
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">Progress</Badge>;
    case "Financial":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Financial</Badge>;
    case "Log":
      return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-200">Log</Badge>;
    case "Compliance":
      return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200">Compliance</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
};

/**
 * Get verification status badge
 */
export const getVerificationStatusBadge = (status) => {
  switch (status) {
    case "Verified":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Verified</Badge>;
    case "Auto-Verified":
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">Auto-Verified</Badge>;
    case "Pending":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Pending</Badge>;
    case "Rejected":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Rejected</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

/**
 * Get project health color/badge
 */
export const getProjectHealthBadge = (health) => {
  switch (health) {
    case "On Track":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">On Track</Badge>;
    case "At Risk":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">At Risk</Badge>;
    case "Off Track":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Off Track</Badge>;
    default:
      return <Badge variant="outline">{health}</Badge>;
  }
};

/**
 * Format date for display
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return "N/A";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};

/**
 * Format currency
 */
export const formatCurrency = (value) => {
  if (typeof value === "string" && value.startsWith("$")) return value;
  if (typeof value === "number") {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
  }
  return value;
};
