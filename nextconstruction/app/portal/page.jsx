"use client";

import { useSelector, useDispatch } from "react-redux";
import { Button } from "@/components/ui/button";
import { Users, Building2 } from "lucide-react";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import { ClientPortal, VendorPortal } from "@/components/portal";
import { setActiveView } from "@/store/slices/portalSlice";

export default function PortalPage() {
  const dispatch = useDispatch();
  const { activeView } = useSelector((state) => state.portal);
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
      {/* Header with View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Client & Vendor Portal</h1>
          <p className="text-muted-foreground">
            {activeView === "Client"
              ? "Track project progress, milestones, and submit feedback"
              : "Manage invoices, resources, and contract details"}
          </p>
        </div>

        {/* View Toggle Buttons */}
        <div className="flex gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
          <Button
            variant={activeView === "Client" ? "default" : "ghost"}
            onClick={() => dispatch(setActiveView("Client"))}
            className="gap-2"
          >
            <Users className="h-4 w-4" />
            Client View
          </Button>
          <Button
            variant={activeView === "Vendor" ? "default" : "ghost"}
            onClick={() => dispatch(setActiveView("Vendor"))}
            className="gap-2"
          >
            <Building2 className="h-4 w-4" />
            Vendor View
          </Button>
        </div>
      </div>

      {/* Portal Content */}
      {activeView === "Client" ? <ClientPortal /> : <VendorPortal />}
    </div>
    </MainLayout>
  );
}
