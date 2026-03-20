"use client";

import { useSelector } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import NoDepartmentSelected from "@/components/common/NoDepartmentSelected";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ItemsTable,
  IssueTable,
  ReturnTable,
  SubcontractTools,
} from "@/components/inventory";
import { Package, PackageMinus, PackageCheck, Users } from "lucide-react";

export default function InventoryPage() {
  const { activeProject } = useSelector((state) => state.projects);
  const { activeDepartment } = useSelector((state) => state.departments);

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  if (!activeDepartment) {
    return (
      <MainLayout>
        <NoDepartmentSelected />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold">Inventory Management</h1>
          <p className="text-muted-foreground">
            Manage inventory items, track issues and returns for{" "}
            {activeProject.name} - {activeDepartment.name}
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="items" className="w-full">
          <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
            <TabsTrigger value="items" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">Items</span>
            </TabsTrigger>
            <TabsTrigger value="issue" className="flex items-center gap-2">
              <PackageMinus className="h-4 w-4" />
              <span className="hidden sm:inline">Issue</span>
            </TabsTrigger>
            <TabsTrigger value="return" className="flex items-center gap-2">
              <PackageCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Return</span>
            </TabsTrigger>
            <TabsTrigger value="subcontract" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Subcontract</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="items" className="mt-6">
            <ItemsTable />
          </TabsContent>

          <TabsContent value="issue" className="mt-6">
            <IssueTable />
          </TabsContent>

          <TabsContent value="return" className="mt-6">
            <ReturnTable />
          </TabsContent>

          <TabsContent value="subcontract" className="mt-6">
            <SubcontractTools />
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
