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
import { deleteCorrectiveAction } from "@/store/slices/qualitySlice";
import { toast } from "sonner";
import { AddCorrectiveActionModal, ViewCorrectiveActionModal } from "./CorrectiveActionModals";
import { getCAPStatusBadge } from "./utils";

export function CorrectiveActionsSection() {
  const dispatch = useDispatch();
  const { correctiveActions, capStatuses } = useSelector((state) => state.quality);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentPlan, setCurrentPlan] = useState(null);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this plan?")) {
      dispatch(deleteCorrectiveAction(id));
      toast.success("Plan deleted!");
    }
  };

  const openViewModal = (plan) => {
    setCurrentPlan(plan);
    setIsViewModalOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl">2. Corrective Action Plans</CardTitle>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Plan
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PLAN ID</TableHead>
                <TableHead>ISSUE</TableHead>
                <TableHead>ASSIGNED TO</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead className="text-right">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {correctiveActions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                    No corrective action plans created yet
                  </TableCell>
                </TableRow>
              ) : (
                correctiveActions.map((plan) => (
                  <TableRow key={plan.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="font-medium">{plan.id}</TableCell>
                    <TableCell className="max-w-xs truncate">{plan.issue}</TableCell>
                    <TableCell>{plan.assignedTo}</TableCell>
                    <TableCell>{getCAPStatusBadge(plan.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openViewModal(plan)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(plan.id)}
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

      <AddCorrectiveActionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      <ViewCorrectiveActionModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        plan={currentPlan}
        capStatuses={capStatuses}
      />
    </>
  );
}
