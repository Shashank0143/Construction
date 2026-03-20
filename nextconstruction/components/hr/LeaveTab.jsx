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
import { Plus, Calendar, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { fetchLeaves, approveLeaveAsync, rejectLeaveAsync } from "@/store/slices/hrSlice";
import { fetchUsers } from "@/store/slices/teamSlice";
import { toast } from "sonner";
import { LeaveRequestModal } from "./LeaveRequestModal";
import { getStatusBadge } from "./utils";

export function LeaveTab() {
  const dispatch = useDispatch();
  const { leaveRequests, leaveTypes, leaveLoading } = useSelector(
    (state) => state.hr
  );
  const { members } = useSelector((state) => state.team);
  const { activeProject } = useSelector((state) => state.projects);

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch leaves and employees when project changes
  useEffect(() => {
    if (activeProject) {
      const projectId = activeProject._id || activeProject.id;
      dispatch(fetchLeaves({}));
      dispatch(fetchUsers({ projectId }));
    }
  }, [dispatch, activeProject]);

  const pendingLeaves = leaveRequests.filter((l) => l.status === "Pending");

  const handleApprove = async (id) => {
    try {
      await dispatch(approveLeaveAsync(id)).unwrap();
      toast.success("Leave approved!");
    } catch (error) {
      toast.error(error || "Failed to approve leave");
    }
  };

  const handleReject = async (id) => {
    try {
      await dispatch(rejectLeaveAsync({ leaveId: id, rejectionReason: "" })).unwrap();
      toast.success("Leave rejected!");
    } catch (error) {
      toast.error(error || "Failed to reject leave");
    }
  };

  // Helper to get employee name from leave request
  const getEmployeeName = (req) => {
    if (req.userId && typeof req.userId === 'object') {
      return req.userId.fullName || `${req.userId.firstName} ${req.userId.lastName || ''}`.trim();
    }
    return req.employeeName || 'Unknown';
  };

  // Helper to format date
  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toISOString().slice(0, 10);
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle>Leave Requests</CardTitle>
            <Badge className="bg-yellow-100 text-yellow-800">
              {pendingLeaves.length} Pending
            </Badge>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Request
          </Button>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 mb-4">
            Review and manage employee time-off requests.
          </p>
          {leaveLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
          ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaveRequests.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-gray-500 py-8"
                  >
                    No leave requests
                  </TableCell>
                </TableRow>
              ) : (
                leaveRequests.map((req) => {
                  const empName = getEmployeeName(req);
                  return (
                  <TableRow key={req._id || req.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 font-bold text-xs">
                          {empName.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium">{empName}</span>
                      </div>
                    </TableCell>
                    <TableCell>{req.leaveType || req.type}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        {formatDate(req.startDate)}{" "}
                        <span className="text-gray-400">to</span> {formatDate(req.endDate)}
                        {req.totalDays && (
                          <Badge variant="outline" className="ml-2">
                            {req.totalDays} day{req.totalDays > 1 ? 's' : ''}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(req.status)}</TableCell>
                    <TableCell className="text-right">
                      {req.status === "Pending" ? (
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-green-600 hover:text-green-700 hover:bg-green-50"
                            onClick={() => handleApprove(req._id || req.id)}
                            title="Approve"
                          >
                            <CheckCircle className="h-5 w-5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleReject(req._id || req.id)}
                            title="Reject"
                          >
                            <XCircle className="h-5 w-5" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-gray-400 italic text-xs">
                          Completed
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
          )}
        </CardContent>
      </Card>

      <LeaveRequestModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        employees={members}
        leaveTypes={leaveTypes}
      />
    </>
  );
}
