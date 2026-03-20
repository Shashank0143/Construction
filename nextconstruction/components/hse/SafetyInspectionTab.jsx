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
import { deleteInspection } from "@/store/slices/hseSlice";
import { toast } from "sonner";
import { ScheduleInspectionModal, UpdateInspectionModal } from "./InspectionModals";
import { getInspectionStatusBadge } from "./utils";

export function SafetyInspectionTab() {
  const dispatch = useDispatch();
  const { inspections, inspectionTypes, inspectors } = useSelector(
    (state) => state.hse
  );

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [currentInspection, setCurrentInspection] = useState(null);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this inspection?")) {
      dispatch(deleteInspection(id));
      toast.success("Inspection deleted!");
    }
  };

  const openUpdateModal = (inspection) => {
    setCurrentInspection(inspection);
    setIsUpdateModalOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl">Safety Inspection Tracking</CardTitle>
            <p className="text-sm text-gray-500 mt-1">
              Manage and track all safety inspections across projects. Schedule new
              inspections, assign inspectors, and log results.
            </p>
          </div>
          <Button
            onClick={() => setIsScheduleModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Schedule Inspection
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PROJECT</TableHead>
                <TableHead>INSPECTION TYPE</TableHead>
                <TableHead>INSPECTOR</TableHead>
                <TableHead>DATE</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead className="text-right">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inspections.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                    No inspections scheduled
                  </TableCell>
                </TableRow>
              ) : (
                inspections.map((inspection) => (
                  <TableRow key={inspection.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="font-medium">{inspection.project}</TableCell>
                    <TableCell>{inspection.type}</TableCell>
                    <TableCell>{inspection.inspector}</TableCell>
                    <TableCell>{inspection.date}</TableCell>
                    <TableCell>{getInspectionStatusBadge(inspection.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openUpdateModal(inspection)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(inspection.id)}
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

      <ScheduleInspectionModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        inspectionTypes={inspectionTypes}
        inspectors={inspectors}
      />

      <UpdateInspectionModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        inspection={currentInspection}
      />
    </>
  );
}
