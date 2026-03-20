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
import { deleteIncident } from "@/store/slices/hseSlice";
import { toast } from "sonner";
import { AddIncidentModal, UpdateIncidentModal } from "./IncidentModals";
import { getIncidentStatusBadge, getSeverityBadge } from "./utils";

export function IncidentReportingTab() {
  const dispatch = useDispatch();
  const { incidents, incidentTypes, severityLevels } = useSelector(
    (state) => state.hse
  );

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [currentIncident, setCurrentIncident] = useState(null);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this incident report?")) {
      dispatch(deleteIncident(id));
      toast.success("Incident deleted!");
    }
  };

  const openUpdateModal = (incident) => {
    setCurrentIncident(incident);
    setIsUpdateModalOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl">Incident Reporting & Management</CardTitle>
            <p className="text-sm text-gray-500 mt-1">
              Report and track all incidents across projects. Document details, assign
              investigations, and log corrective actions.
            </p>
          </div>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Report Incident
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>DATE</TableHead>
                <TableHead>PROJECT</TableHead>
                <TableHead>TYPE</TableHead>
                <TableHead>SEVERITY</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead className="text-right">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incidents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                    No incidents reported
                  </TableCell>
                </TableRow>
              ) : (
                incidents.map((incident) => (
                  <TableRow key={incident.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell>{incident.date}</TableCell>
                    <TableCell className="font-medium">{incident.project}</TableCell>
                    <TableCell>{incident.type}</TableCell>
                    <TableCell>{getSeverityBadge(incident.severity)}</TableCell>
                    <TableCell>{getIncidentStatusBadge(incident.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openUpdateModal(incident)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(incident.id)}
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

      <AddIncidentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        incidentTypes={incidentTypes}
        severityLevels={severityLevels}
      />

      <UpdateIncidentModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        incident={currentIncident}
      />
    </>
  );
}
