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
import { Plus, Eye, Trash2 } from "lucide-react";
import { deleteAudit } from "@/store/slices/qualitySlice";
import { toast } from "sonner";
import { AddAuditModal, ViewAuditModal } from "./AuditModals";
import { getAuditStatusBadge } from "./utils";

export function QualityAuditsSection() {
  const dispatch = useDispatch();
  const { audits, auditStatuses } = useSelector((state) => state.quality);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentAudit, setCurrentAudit] = useState(null);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this audit?")) {
      dispatch(deleteAudit(id));
      toast.success("Audit deleted!");
    }
  };

  const openViewModal = (audit) => {
    setCurrentAudit(audit);
    setIsViewModalOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl">1. Quality Audits and Compliance</CardTitle>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Schedule New Audit
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>AUDIT ID</TableHead>
                <TableHead>DATE</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead>REPORT</TableHead>
                <TableHead className="text-right">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {audits.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                    No audits scheduled
                  </TableCell>
                </TableRow>
              ) : (
                audits.map((audit) => (
                  <TableRow key={audit.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="font-medium">{audit.id}</TableCell>
                    <TableCell>{audit.date}</TableCell>
                    <TableCell>{getAuditStatusBadge(audit.status)}</TableCell>
                    <TableCell>
                      {audit.reportFile ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openViewModal(audit)}
                          className="text-blue-600"
                        >
                          View
                        </Button>
                      ) : (
                        <span className="text-gray-400">N/A</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openViewModal(audit)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(audit.id)}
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

      <AddAuditModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        auditStatuses={auditStatuses}
      />

      <ViewAuditModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        audit={currentAudit}
        auditStatuses={auditStatuses}
      />
    </>
  );
}
