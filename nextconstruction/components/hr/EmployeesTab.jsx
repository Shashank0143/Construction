"use client";

import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Eye, User, Loader2 } from "lucide-react";
import { EmployeeModal } from "./EmployeeModal";
import { ViewEmployeeModal } from "./ViewEmployeeModal";
import { getStatusBadge } from "./utils";
import { fetchUsers } from "@/store/slices/teamSlice";

export function EmployeesTab({ searchQuery }) {
  const dispatch = useDispatch();
  const { members, loading } = useSelector((state) => state.team);
  const { activeProject } = useSelector((state) => state.projects);

  // Fetch members on mount or when project changes
  useEffect(() => {
    if (activeProject) {
      const projectId = activeProject._id || activeProject.id;
      dispatch(fetchUsers({ projectId }));
    }
  }, [dispatch, activeProject]);

  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentEmployee, setCurrentEmployee] = useState(null);
  const [viewEmployee, setViewEmployee] = useState(null);

  const filteredEmployees = members.filter(
    (e) =>
      (e.fullName || e.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.role || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openEmployeeModal = (emp = null) => {
    setCurrentEmployee(emp);
    setIsEmployeeModalOpen(true);
  };

  const openViewModal = (emp) => {
    setViewEmployee(emp);
    setIsViewModalOpen(true);
  };

  // Roles and departments for the modal
  const roles = ["SUPERVISOR", "WORKER", "MANAGER", "ENGINEER", "HR", "ADMIN", "ACCOUNTANT"];
  const departments = ["Construction", "Labor", "Operations", "Finance", "Engineering", "Human Resources", "Administration"];

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle>Employees</CardTitle>
            <Badge variant="outline" className="rounded-full">
              {filteredEmployees.length}
            </Badge>
          </div>
          <Button
            onClick={() => openEmployeeModal()}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Employee
          </Button>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 mb-4">Project-wise user list</p>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
          ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Employee ID</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-gray-500 py-8"
                  >
                    <User className="h-10 w-10 mx-auto text-gray-300 mb-2" />
                    No users found
                  </TableCell>
                </TableRow>
              ) : (
                filteredEmployees.map((emp) => (
                  <TableRow
                    key={emp._id || emp.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 flex items-center justify-center text-sm font-semibold">
                          {(emp.fullName || emp.name)?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {emp.fullName || emp.name}
                          </div>
                          <div className="text-xs text-gray-400">{emp.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">
                      {emp.employeeId || emp._id?.slice(-8)}
                    </TableCell>
                    <TableCell className="text-gray-700 dark:text-gray-300">
                      {emp.role}
                    </TableCell>
                    <TableCell className="text-gray-700 dark:text-gray-300">
                      {emp.departmentId?.name || emp.department}
                    </TableCell>
                    <TableCell>{getStatusBadge(emp.status || "Active")}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openViewModal(emp)}
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          )}
        </CardContent>
      </Card>

      <EmployeeModal
        isOpen={isEmployeeModalOpen}
        onClose={() => setIsEmployeeModalOpen(false)}
        employee={currentEmployee}
        roles={roles}
        departments={departments}
      />

      <ViewEmployeeModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        employee={viewEmployee}
        onEdit={(emp) => {
          setIsViewModalOpen(false);
          openEmployeeModal(emp);
        }}
      />
    </>
  );
}
