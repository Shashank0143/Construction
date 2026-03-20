"use client";

import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, ChevronLeft, ChevronRight, Calendar, Loader2 } from "lucide-react";
import { AttendanceModal } from "./AttendanceModal";
import { AttendanceDetailsModal } from "./AttendanceDetailsModal";
import { getStatusBadge } from "./utils";
import { fetchAttendanceByRange } from "@/store/slices/hrSlice";
import { fetchUsers } from "@/store/slices/teamSlice";

export function AttendanceTab() {
  const dispatch = useDispatch();
  const { attendance, attendanceLoading } = useSelector((state) => state.hr);
  const { members } = useSelector((state) => state.team);
  const { activeProject } = useSelector((state) => state.projects);

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Fetch members when project changes
  useEffect(() => {
    if (activeProject) {
      const projectId = activeProject._id || activeProject.id;
      dispatch(fetchUsers({ projectId }));
    }
  }, [dispatch, activeProject]);

  // Fetch attendance when date or project changes
  useEffect(() => {
    if (activeProject) {
      const projectId = activeProject._id || activeProject.id;
      dispatch(fetchAttendanceByRange({ startDate: selectedDate, endDate: selectedDate, projectId }));
    }
  }, [dispatch, selectedDate, activeProject]);

  const navigateDate = (days) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().slice(0, 10));
  };

  // Filter attendance for selected date
  const filteredAttendance = attendance.filter((a) => {
    const attDate = a.date ? a.date.slice(0, 10) : (a.checkInTime ? new Date(a.checkInTime).toISOString().slice(0, 10) : null);
    return attDate === selectedDate;
  });

  const activeEmployees = members.filter((e) => e.status === "Active" || !e.status);

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Attendance</CardTitle>
            <p className="text-sm text-gray-500 mt-1">Project-wise attendance</p>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Manual Entry
          </Button>
        </CardHeader>
        <CardContent>
          {/* Date Navigator */}
          <div className="flex items-center gap-3 mb-6">
            <Button variant="ghost" size="icon" onClick={() => navigateDate(-1)}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <span className="font-semibold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-600" />
              {selectedDate}
            </span>
            <Button variant="ghost" size="icon" onClick={() => navigateDate(1)}>
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          {/* Attendance Cards */}
          {attendanceLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeEmployees.map((emp) => {
              const empId = String(emp._id || emp.id);
              const att = filteredAttendance.find(
                (a) => {
                  const attUserId = String(a.userId?._id || a.userId || a.employeeId || '');
                  return attUserId === empId;
                }
              );
              const checkIn = att?.checkInTime ? new Date(att.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : att?.checkIn;
              const checkOut = att?.checkOutTime ? new Date(att.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : att?.checkOut;
              
              return (
                <Card key={empId} className="shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {emp.fullName || emp.name}
                        </p>
                        <p className="text-xs text-gray-500">{emp.role}</p>
                      </div>
                      {getStatusBadge(att?.status || "Absent")}
                    </div>
                    <div className="mt-3 text-xs text-gray-500">
                      <p>Check-in: {checkIn || "—"}</p>
                      <p>Check-out: {checkOut || "—"}</p>
                    </div>
                    <div className="mt-4 flex justify-end">
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          setSelectedEmployee({ emp, att });
          setIsDetailsOpen(true);
        }}
      >
        View Details
      </Button>
    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          )}
        </CardContent>
      </Card>

      <AttendanceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        employees={activeEmployees}
        selectedDate={selectedDate}
      />
      <AttendanceDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        data={selectedEmployee}
      />
    </>
  );
}
