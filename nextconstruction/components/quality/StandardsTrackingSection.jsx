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
import { deleteStandard } from "@/store/slices/qualitySlice";
import { toast } from "sonner";
import { AddStandardModal, ViewStandardModal } from "./StandardModals";
import { getStandardStatusBadge } from "./utils";

export function StandardsTrackingSection() {
  const dispatch = useDispatch();
  const { standards, standardStatuses } = useSelector((state) => state.quality);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentStandard, setCurrentStandard] = useState(null);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this standard?")) {
      dispatch(deleteStandard(id));
      toast.success("Standard deleted!");
    }
  };

  const openViewModal = (standard) => {
    setCurrentStandard(standard);
    setIsViewModalOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl">5. Standards and Regulatory Tracking</CardTitle>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Standard
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>STANDARD ID</TableHead>
                <TableHead>NAME</TableHead>
                <TableHead>LAST REVIEW DATE</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead className="text-right">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {standards.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                    No standards tracked
                  </TableCell>
                </TableRow>
              ) : (
                standards.map((standard) => (
                  <TableRow key={standard.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="font-medium">{standard.id}</TableCell>
                    <TableCell>{standard.name}</TableCell>
                    <TableCell>{standard.lastReview}</TableCell>
                    <TableCell>{getStandardStatusBadge(standard.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openViewModal(standard)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(standard.id)}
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

      <AddStandardModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        standardStatuses={standardStatuses}
      />

      <ViewStandardModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        standard={currentStandard}
        standardStatuses={standardStatuses}
      />
    </>
  );
}
