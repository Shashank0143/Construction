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
import { deleteRisk } from "@/store/slices/hseSlice";
import { toast } from "sonner";
import { AddRiskModal, UpdateRiskModal } from "./RiskModals";
import { getRiskLevel, getRiskLevelBadge, getRiskStatusBadge } from "./utils";

export function RiskAssessmentTab() {
  const dispatch = useDispatch();
  const { risks } = useSelector((state) => state.hse);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [currentRisk, setCurrentRisk] = useState(null);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this risk assessment?")) {
      dispatch(deleteRisk(id));
      toast.success("Risk assessment deleted!");
    }
  };

  const openUpdateModal = (risk) => {
    setCurrentRisk(risk);
    setIsUpdateModalOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl">Risk Assessments & Mitigation</CardTitle>
            <p className="text-sm text-gray-500 mt-1">
              Identify, assess, and mitigate risks across all project activities. Track
              risk levels and mitigation plans.
            </p>
          </div>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Risk Assessment
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>TASK / HAZARD</TableHead>
                <TableHead>RISK LEVEL</TableHead>
                <TableHead>MITIGATION PLAN</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead>OWNER</TableHead>
                <TableHead className="text-right">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {risks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                    No risk assessments found
                  </TableCell>
                </TableRow>
              ) : (
                risks.map((risk) => {
                  const riskLevel = getRiskLevel(risk.likelihood, risk.impact);
                  return (
                    <TableRow key={risk.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                      <TableCell>
                        <div>
                          <p className="font-medium">{risk.task}</p>
                          <p className="text-sm text-gray-500">{risk.hazard}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          {getRiskLevelBadge(riskLevel)}
                          <span className="text-xs text-gray-500">
                            L:{risk.likelihood} × I:{risk.impact}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {risk.mitigationPlan || "—"}
                      </TableCell>
                      <TableCell>{getRiskStatusBadge(risk.status)}</TableCell>
                      <TableCell>{risk.owner}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openUpdateModal(risk)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(risk.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AddRiskModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      <UpdateRiskModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        risk={currentRisk}
      />
    </>
  );
}
