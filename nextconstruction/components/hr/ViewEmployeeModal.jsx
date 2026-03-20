"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Mail,
  Phone,
  Building,
  Briefcase,
  Calendar,
  IdCard,
} from "lucide-react";
import { getStatusBadge, formatINR } from "./utils";

export function ViewEmployeeModal({ isOpen, onClose, employee, onEdit }) {
  if (!employee) return null;

  const fullName =
    employee.fullName ||
    `${employee.firstName || ""} ${employee.lastName || ""}`;

  const initials = `${employee.firstName?.[0] || "A"}${
    employee.lastName?.[0] || ""
  }`;

  const formattedDate = employee.joinDate
    ? new Date(employee.joinDate).toLocaleDateString("en-IN")
    : "—";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Employee Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Header */}
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center text-xl font-bold shadow-md">
              {initials}
            </div>
            <div>
              <h3 className="text-xl font-semibold">{fullName}</h3>
              <p className="text-sm text-gray-500">
                {employee.employeeId || "—"}
              </p>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t text-sm">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-gray-400" />
              <span className="truncate">{employee.email}</span>
            </div>

            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-gray-400" />
              <span>{employee.phone || "—"}</span>
            </div>

            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-gray-400" />
              <span>{employee.designation || employee.role}</span>
            </div>

            <div className="flex items-center gap-2">
              <Building className="h-4 w-4 text-gray-400" />
              <span>{employee.departmentId?.name || "—"}</span>
            </div>

            <div className="flex items-center gap-2">
              <IdCard className="h-4 w-4 text-gray-400" />
              <span>{employee.companyType}</span>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span>{formattedDate}</span>
            </div>
          </div>

          {/* Status + Salary */}
          <div className="flex items-center justify-between pt-4 border-t">
            <span className="text-gray-500">Status</span>
            {getStatusBadge(employee.status)}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-gray-500">Monthly Salary</span>
            <span className="font-semibold text-green-600">
              {formatINR(employee.monthlySalary || 0)}
            </span>
          </div>
        </div>

        <DialogFooter className="pt-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            onClick={() => onEdit(employee)}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            Edit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}