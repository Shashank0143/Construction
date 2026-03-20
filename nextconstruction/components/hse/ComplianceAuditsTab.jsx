"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Edit, Trash2 } from "lucide-react";
import { deleteAudit, deleteTrainingRecord } from "@/store/slices/hseSlice";
import { toast } from "sonner";
import { ScheduleAuditModal, AddTrainingModal } from "./ComplianceModals";
import { getAuditStatusBadge, getTrainingStatusBadge } from "./utils";

export function ComplianceAuditsTab() {
  const dispatch = useDispatch();
  const { audits, trainingRecords, auditTypes, certificationTypes, inspectors } =
    useSelector((state) => state.hse);

  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [isTrainingModalOpen, setIsTrainingModalOpen] = useState(false);

  const handleDeleteAudit = (id) => {
    if (window.confirm("Are you sure you want to delete this audit?")) {
      dispatch(deleteAudit(id));
      toast.success("Audit deleted!");
    }
  };

  const handleDeleteTraining = (id) => {
    if (window.confirm("Are you sure you want to delete this training record?")) {
      dispatch(deleteTrainingRecord(id));
      toast.success("Training record deleted!");
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Compliance Audits Section */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl">Compliance Audits</CardTitle>
              <p className="text-sm text-gray-500 mt-1">
                Track and manage regulatory compliance audits across all projects.
              </p>
            </div>
            <Button
              onClick={() => setIsAuditModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Schedule Audit
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>PROJECT</TableHead>
                  <TableHead>AUDIT TYPE</TableHead>
                  <TableHead>DATE</TableHead>
                  <TableHead>INSPECTOR</TableHead>
                  <TableHead>STATUS</TableHead>
                  <TableHead className="text-right">ACTIONS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {audits.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                      No audits scheduled
                    </TableCell>
                  </TableRow>
                ) : (
                  audits.map((audit) => (
                    <TableRow key={audit.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                      <TableCell className="font-medium">{audit.project}</TableCell>
                      <TableCell>{audit.type}</TableCell>
                      <TableCell>{audit.date}</TableCell>
                      <TableCell>{audit.inspector}</TableCell>
                      <TableCell>{getAuditStatusBadge(audit.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteAudit(audit.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Safety Training Records Section */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl">Safety Training Records</CardTitle>
              <p className="text-sm text-gray-500 mt-1">
                Manage employee safety certifications and training compliance.
              </p>
            </div>
            <Button
              onClick={() => setIsTrainingModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Training Record
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>EMPLOYEE</TableHead>
                  <TableHead>CERTIFICATION</TableHead>
                  <TableHead>EXPIRY DATE</TableHead>
                  <TableHead>STATUS</TableHead>
                  <TableHead className="text-right">ACTIONS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trainingRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                      No training records found
                    </TableCell>
                  </TableRow>
                ) : (
                  trainingRecords.map((record) => (
                    <TableRow key={record.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                      <TableCell className="font-medium">{record.employee}</TableCell>
                      <TableCell>{record.certification}</TableCell>
                      <TableCell>{record.expiry}</TableCell>
                      <TableCell>{getTrainingStatusBadge(record.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteTraining(record.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <ScheduleAuditModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        auditTypes={auditTypes}
        inspectors={inspectors}
      />

      <AddTrainingModal
        isOpen={isTrainingModalOpen}
        onClose={() => setIsTrainingModalOpen(false)}
        certificationTypes={certificationTypes}
      />
    </>
  );
}
