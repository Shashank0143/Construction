"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export function UserDetailsModal({ isOpen, onClose, employee }) {
  const fullName =
    employee?.fullName ||
    `${employee?.firstName || ""} ${employee?.lastName || ""}`;

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "—";

  const formatDateTime = (date) =>
    date ? new Date(date).toLocaleString("en-IN") : "—";

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {employee && (
        <DialogContent className="max-w-2xl rounded-2xl">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>

          <div className="space-y-3 text-sm py-4">
            {/* 🔥 Key-Value rows */}
            <Row label="Full Name" value={fullName} />
            <Row label="Employee ID" value={employee.employeeId} />
            <Row label="Email" value={employee.email} />
            <Row label="Phone" value={employee.phone} />
            <Row
              label="Role / Designation"
              value={employee.designation || employee.role}
            />
            <Row
              label="Department"
              value={employee.departmentId?.name}
            />
            <Row label="Company Type" value={employee.companyType} />
            <Row label="Country" value={employee.country} />
            <Row label="Status" value={employee.status} />

            <Row label="Join Date" value={formatDate(employee.joinDate)} />
            <Row
              label="Last Login"
              value={formatDateTime(employee.lastLoginAt)}
            />

            <Row
              label="Working Hours"
              value={`${employee.workingHoursPerDay} hrs/day`}
            />
            <Row
              label="Shift Time"
              value={`${employee.expectedCheckInTime} - ${employee.expectedCheckOutTime}`}
            />

            <Row
              label="Monthly Salary"
              value={`₹ ${employee.monthlySalary || 0}`}
            />

            {/* Permissions */}
            {/* <div>
              <p className="text-gray-500 mb-1">Permissions:</p>
              <div className="flex flex-wrap gap-2">
                {employee.permissions?.map((perm, i) => (
                  <span
                    key={i}
                    className="text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </div> */}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}

/* 🔥 Reusable Row Component */
const Row = ({ label, value }) => (
  <div className="flex justify-between border-b pb-2">
    <span className="text-gray-500">{label}</span>
    <span className="font-medium text-gray-800">
      {value || "—"}
    </span>
  </div>
);