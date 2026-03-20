"use client";

import { useSelector, useDispatch } from "react-redux";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import {
  BookOpen,
  TrendingUp,
  Landmark,
  BookText,
  DollarSign,
  Percent,
  Archive,
  ClipboardCheck,
  Users,
  Package,
} from "lucide-react";
import { setActiveReport } from "@/store/slices/financeSlice";
import {
  GeneralLedger,
  BudgetingForecasting,
  BankAccountStatement,
  AccountingBookkeeping,
  CashFlowManagement,
  TaxManagement,
  ContractWiseConsumable,
  DailyProgressLabour,
  EmployeeAttendance,
  GeneralConsumable,
} from "@/components/finance";

// Report configuration with icons
const reports = [
  { key: "generalLedger", label: "General Ledger", icon: BookOpen },
  { key: "budgetingForecasting", label: "Budgeting & Forecasting", icon: TrendingUp },
  { key: "bankAccountStatement", label: "Bank Account & Statement", icon: Landmark },
  { key: "accountingBookkeeping", label: "Accounting & Bookkeeping", icon: BookText },
  { key: "cashFlowManagement", label: "Cash flow Management", icon: DollarSign },
  { key: "taxManagement", label: "Tax Management", icon: Percent },
  { key: "contractWiseConsumable", label: "ContractWiseConsumableStock", icon: Archive },
  { key: "dailyProgressLabour", label: "Daily Progress Labour Report", icon: ClipboardCheck },
  { key: "employeeAttendance", label: "Employee Attendance", icon: Users },
  { key: "generalConsumable", label: "General Consumable Stock", icon: Package },
];

// Report component mapping
const reportComponents = {
  generalLedger: GeneralLedger,
  budgetingForecasting: BudgetingForecasting,
  bankAccountStatement: BankAccountStatement,
  accountingBookkeeping: AccountingBookkeeping,
  cashFlowManagement: CashFlowManagement,
  taxManagement: TaxManagement,
  contractWiseConsumable: ContractWiseConsumable,
  dailyProgressLabour: DailyProgressLabour,
  employeeAttendance: EmployeeAttendance,
  generalConsumable: GeneralConsumable,
};

export default function FinancePage() {
  const dispatch = useDispatch();
  const { activeReport } = useSelector((state) => state.finance);
  const { activeProject } = useSelector((state) => state.projects);

  const ActiveComponent = reportComponents[activeReport] || GeneralLedger;

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar Navigation */}
        <div className="w-72 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 p-5 overflow-y-auto">
          <h2 className="text-2xl font-semibold mb-5">Financial Reports</h2>
          <nav>
            <ul className="space-y-1">
              {reports.map((report) => {
                const IconComponent = report.icon;
                return (
                  <li key={report.key}>
                    <Button
                      variant={activeReport === report.key ? "default" : "ghost"}
                      className={`w-full justify-start gap-3 ${
                        activeReport === report.key
                          ? "bg-blue-600 text-white hover:bg-blue-700"
                          : "text-gray-600 dark:text-gray-300"
                      }`}
                      onClick={() => dispatch(setActiveReport(report.key))}
                    >
                      <IconComponent className="h-4 w-4" />
                      <span className="text-sm">{report.label}</span>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Main Content Area */}
        <div className="flex-grow p-8 overflow-y-auto bg-white dark:bg-gray-950">
          <ActiveComponent />
        </div>
      </div>
    </MainLayout>
  );
}
