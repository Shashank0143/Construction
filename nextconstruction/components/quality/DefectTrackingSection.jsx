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
import { deleteDefect } from "@/store/slices/qualitySlice";
import { toast } from "sonner";
import { AddDefectModal, ViewDefectModal } from "./DefectModals";
import { getDefectStatusBadge, getSeverityBadge } from "./utils";

export function DefectTrackingSection() {
  const dispatch = useDispatch();
  const { defects, defectStatuses, severityLevels } = useSelector(
    (state) => state.quality
  );

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentDefect, setCurrentDefect] = useState(null);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this defect?")) {
      dispatch(deleteDefect(id));
      toast.success("Defect deleted!");
    }
  };

  const openViewModal = (defect) => {
    setCurrentDefect(defect);
    setIsViewModalOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl">4. Defect Tracking and Rectification</CardTitle>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-red-600 hover:bg-red-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Report New Defect
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>DEFECT ID</TableHead>
                <TableHead>LOCATION</TableHead>
                <TableHead>SEVERITY</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead className="text-right">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {defects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                    No defects reported
                  </TableCell>
                </TableRow>
              ) : (
                defects.map((defect) => (
                  <TableRow key={defect.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="font-medium">{defect.id}</TableCell>
                    <TableCell>{defect.location}</TableCell>
                    <TableCell>{getSeverityBadge(defect.severity)}</TableCell>
                    <TableCell>{getDefectStatusBadge(defect.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openViewModal(defect)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(defect.id)}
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

      <AddDefectModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        severityLevels={severityLevels}
      />

      <ViewDefectModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        defect={currentDefect}
        defectStatuses={defectStatuses}
      />
    </>
  );
}
