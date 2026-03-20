"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, Lock, Unlock, CheckCircle, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { releaseRetention } from "@/store/slices/salesSlice";

const initialRetentionData = [
  {
    id: "P-001",
    client: "Global Infrastructure Ltd.",
    project: "Highway Expansion Pkg 3",
    retentionHeld: 1500000,
    snagHoldback: 50000,
    status: "Project Complete - Pending QA",
    completionDate: "2025-09-01",
  },
  {
    id: "P-002",
    client: "City Development Corp",
    project: "High-Rise Tower A",
    retentionHeld: 850000,
    snagHoldback: 0,
    status: "Ongoing (Final Bill Due)",
    completionDate: "2026-03-30",
  },
  {
    id: "P-003",
    client: "Tech Solutions HQ",
    project: "Data Center Fitout",
    retentionHeld: 250000,
    snagHoldback: 10000,
    status: "Quality Approved - Ready for Release",
    completionDate: "2025-10-15",
  },
  {
    id: "P-004",
    client: "Metro Builders",
    project: "Commercial Complex Phase 2",
    retentionHeld: 680000,
    snagHoldback: 25000,
    status: "Project Complete - Pending QA",
    completionDate: "2025-12-20",
  },
];

export default function RetentionManagementPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { activeProject } = useSelector((state) => state.projects);

  const [retentionData, setRetentionData] = useState(initialRetentionData);
  const [modalContext, setModalContext] = useState({
    isOpen: false,
    projectId: null,
    amount: 0,
    type: "",
    projectName: "",
  });

  const formatCurrency = (amount) => {
    return amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    });
  };

  const getStatusBadge = (status) => {
    if (status.includes("Ready for Release")) {
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
          <CheckCircle className="h-3 w-3 mr-1" />
          {status}
        </Badge>
      );
    }
    if (status.includes("Pending QA")) {
      return (
        <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
          <AlertTriangle className="h-3 w-3 mr-1" />
          {status}
        </Badge>
      );
    }
    if (status.includes("Released")) {
      return (
        <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">
          {status}
        </Badge>
      );
    }
    return (
      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
        {status}
      </Badge>
    );
  };

  const totalOutstandingRetention = retentionData.reduce((sum, p) => sum + p.retentionHeld, 0);
  const totalSnagHoldback = retentionData.reduce((sum, p) => sum + p.snagHoldback, 0);

  const handleOpenModal = (projectId, amount, type, projectName) => {
    setModalContext({
      isOpen: true,
      projectId,
      amount,
      type,
      projectName,
    });
  };

  const handleCloseModal = () => {
    setModalContext({
      isOpen: false,
      projectId: null,
      amount: 0,
      type: "",
      projectName: "",
    });
  };

  const handleConfirmAction = () => {
    const { projectId, type, amount } = modalContext;

    const updatedData = retentionData.map((p) => {
      if (p.id === projectId) {
        if (type === "retention") {
          dispatch(releaseRetention({ id: projectId }));
          return { ...p, retentionHeld: 0, status: "Retention Released" };
        }
        if (type === "snag") {
          return { ...p, snagHoldback: 0 };
        }
      }
      return p;
    });

    setRetentionData(updatedData);
    handleCloseModal();
    toast.success(
      `${type === "retention" ? "Retention" : "Snag Holdback"} of ${formatCurrency(
        amount
      )} released successfully!`
    );
  };

  if (!activeProject) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <Card className="w-full max-w-md text-center">
            <CardHeader>
              <CardTitle>No Project Selected</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Please select a project to manage retentions.
              </p>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-6 border-b pb-4 flex flex-col sm:flex-row justify-between sm:items-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-0">
            Retention & Holdback Manager
          </h1>
          <Button
            variant="outline"
            onClick={() => router.push("/sales")}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Sales Dashboard
          </Button>
        </header>

        {/* Summary Card */}
        <Card className="mb-8 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <p className="text-sm opacity-80 mb-1">Total Outstanding Retention Funds Held</p>
                <p className="text-4xl font-extrabold">{formatCurrency(totalOutstandingRetention)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-80 mb-1">Total Snag Holdback</p>
                <p className="text-2xl font-bold">{formatCurrency(totalSnagHoldback)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Retention Tracking Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Lock className="h-5 w-5 text-cyan-500" />
              Project Holdbacks Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="min-w-[200px]">Project</TableHead>
                    <TableHead className="min-w-[200px]">Status</TableHead>
                    <TableHead className="text-right min-w-[120px]">Retention Held</TableHead>
                    <TableHead className="text-right min-w-[120px] text-red-600">
                      Snag Holdback
                    </TableHead>
                    <TableHead className="text-center min-w-[250px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {retentionData.map((project) => (
                    <TableRow key={project.id} className="hover:bg-gray-50">
                      <TableCell>
                        <div>
                          <p className="font-semibold">{project.project}</p>
                          <p className="text-xs text-gray-500">{project.client}</p>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(project.status)}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(project.retentionHeld)}
                      </TableCell>
                      <TableCell className="text-right font-medium text-red-600">
                        {formatCurrency(project.snagHoldback)}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center gap-2 flex-wrap">
                          {project.retentionHeld > 0 && (
                            <Button
                              size="sm"
                              onClick={() =>
                                handleOpenModal(
                                  project.id,
                                  project.retentionHeld,
                                  "retention",
                                  project.project
                                )
                              }
                              disabled={project.status.includes("Ongoing")}
                              className={`gap-1 ${
                                project.status.includes("Ongoing")
                                  ? "bg-gray-400 cursor-not-allowed"
                                  : "bg-indigo-600 hover:bg-indigo-700"
                              }`}
                            >
                              <Unlock className="h-3 w-3" />
                              Release Retention
                            </Button>
                          )}
                          {project.snagHoldback > 0 && (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                handleOpenModal(
                                  project.id,
                                  project.snagHoldback,
                                  "snag",
                                  project.project
                                )
                              }
                              className="gap-1"
                            >
                              <CheckCircle className="h-3 w-3" />
                              Clear Snag
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Confirmation Dialog */}
        <AlertDialog open={modalContext.isOpen} onOpenChange={handleCloseModal}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Fund Release</AlertDialogTitle>
              <AlertDialogDescription>
                You are about to release{" "}
                <span className="font-bold text-indigo-600">
                  {formatCurrency(modalContext.amount)}
                </span>{" "}
                {modalContext.type === "retention" ? "retention" : "snag holdback"} for{" "}
                <span className="font-semibold">{modalContext.projectName}</span>.
                <br />
                <br />
                This action will update the financial records and cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmAction}
                className={
                  modalContext.type === "retention"
                    ? "bg-indigo-600 hover:bg-indigo-700"
                    : "bg-red-600 hover:bg-red-700"
                }
              >
                Confirm Release
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Info Card */}
        <Card className="mt-6 bg-cyan-50 border-cyan-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-cyan-800 mb-2">About Retention Management</h3>
            <ul className="text-sm text-cyan-700 space-y-1 list-disc list-inside">
              <li>Retention is typically 5-10% of contract value held until project completion</li>
              <li>Snag holdback is deducted for pending defect rectifications</li>
              <li>Release retention only after quality approval and final handover</li>
              <li>All releases are logged for audit trail and financial reporting</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
