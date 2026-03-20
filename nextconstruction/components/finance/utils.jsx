"use client";

import { Badge } from "@/components/ui/badge";

/**
 * Format currency value
 */
export const formatCurrency = (amount, showParentheses = false) => {
  const value = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  if (showParentheses && amount < 0) {
    return `(${value})`;
  }
  return amount < 0 ? `-${value}` : value;
};

/**
 * Format number with commas
 */
export const formatNumber = (num) => {
  return new Intl.NumberFormat("en-US").format(num);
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
 * Get tax status badge
 */
export const getTaxStatusBadge = (status) => {
  switch (status) {
    case "Paid":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Paid</Badge>;
    case "Pending":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Pending</Badge>;
    case "Overdue":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Overdue</Badge>;
    case "Advance Paid":
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">Advance Paid</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

/**
 * Get journal entry status badge
 */
export const getJournalStatusBadge = (status) => {
  switch (status) {
    case "Posted":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Posted</Badge>;
    case "Draft":
      return <Badge className="bg-gray-100 text-gray-600 hover:bg-gray-200">Draft</Badge>;
    case "Pending":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Pending</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

/**
 * Get attendance status badge
 */
export const getAttendanceStatusBadge = (status) => {
  switch (status) {
    case "Present":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Present</Badge>;
    case "Absent":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Absent</Badge>;
    case "Half Day":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Half Day</Badge>;
    case "Leave":
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">Leave</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

/**
 * Get variance color class
 */
export const getVarianceColor = (variance) => {
  if (variance > 0) return "text-green-600";
  if (variance < 0) return "text-red-600";
  return "text-gray-600";
};

/**
 * Calculate budget summary
 */
export const calculateBudgetSummary = (budgetItems) => {
  const totalBudget = budgetItems.reduce((acc, item) => acc + item.budget, 0);
  const totalActual = budgetItems.reduce((acc, item) => acc + item.actual, 0);
  const totalVariance = totalBudget - totalActual;
  return { totalBudget, totalActual, totalVariance };
};

/**
 * Calculate cash flow summary
 */
export const calculateCashFlowSummary = (cashFlow) => {
  const sumAmounts = (items) => items.reduce((acc, item) => acc + item.amount, 0);
  const netOperating = sumAmounts(cashFlow.operatingActivities);
  const netInvesting = sumAmounts(cashFlow.investingActivities);
  const netFinancing = sumAmounts(cashFlow.financingActivities);
  const netCashFlow = netOperating + netInvesting + netFinancing;
  const cashAtEnd = cashFlow.cashAtStart + netCashFlow;

  return {
    netOperating,
    netInvesting,
    netFinancing,
    netCashFlow,
    cashAtStart: cashFlow.cashAtStart,
    cashAtEnd,
  };
};

/**
 * Finance report configuration
 */
export const financeReports = [
  { key: "generalLedger", label: "General Ledger", icon: "BookOpen" },
  { key: "budgetingForecasting", label: "Budgeting & Forecasting", icon: "TrendingUp" },
  { key: "bankAccountStatement", label: "Bank Account & Statement", icon: "Landmark" },
  { key: "accountingBookkeeping", label: "Accounting & Bookkeeping", icon: "BookText" },
  { key: "cashFlowManagement", label: "Cash flow Management", icon: "DollarSign" },
  { key: "taxManagement", label: "Tax Management", icon: "Percent" },
  { key: "contractWiseConsumable", label: "ContractWiseConsumableStock", icon: "Archive" },
  { key: "dailyProgressLabour", label: "Daily Progress Labour Report", icon: "ClipboardCheck" },
  { key: "employeeAttendance", label: "Employee Attendance", icon: "Users" },
  { key: "generalConsumable", label: "General Consumable Stock", icon: "Package" },
];
