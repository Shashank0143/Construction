"use client";

import { useState } from "react";
import { useSelector } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Users,
  Clock,
  IndianRupee,
  FileText,
  TrendingUp,
} from "lucide-react";
import {
  EmployeesTab,
  AttendanceTab,
  PayrollTab,
  LeaveTab,
} from "@/components/hr";

export default function HRPayrollPage() {
  const [mainTab, setMainTab] = useState("employees");
  const [searchQuery, setSearchQuery] = useState("");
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
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="h-8 w-8 text-indigo-600" />
              HR & Payroll Management
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Manage employees, attendance, payroll, and leave requests
            </p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by name or role"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Main Tabs */}
        <Tabs value={mainTab} onValueChange={setMainTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="employees" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Employees
            </TabsTrigger>
            <TabsTrigger value="attendance" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Attendance
            </TabsTrigger>
            <TabsTrigger value="payroll" className="flex items-center gap-2">
              <IndianRupee className="h-4 w-4" />
              Payroll
            </TabsTrigger>
            <TabsTrigger value="leave" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Leave
            </TabsTrigger>
          </TabsList>

          <TabsContent value="employees" className="mt-6">
            <EmployeesTab searchQuery={searchQuery} />
          </TabsContent>

          <TabsContent value="attendance" className="mt-6">
            <AttendanceTab />
          </TabsContent>

          <TabsContent value="payroll" className="mt-6">
            <PayrollTab />
          </TabsContent>

          <TabsContent value="leave" className="mt-6">
            <LeaveTab />
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
