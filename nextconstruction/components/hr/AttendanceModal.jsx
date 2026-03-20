"use client";

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { addManualAttendanceAsync } from "@/store/slices/hrSlice";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function AttendanceModal({ isOpen, onClose, employees, selectedDate }) {
  const dispatch = useDispatch();
  const { attendanceLoading } = useSelector((state) => state.hr);

  const [form, setForm] = useState({
    employeeId: "",
    checkIn: "09:00",
    checkOut: "18:00",
    status: "Present",
  });

  const handleSave = async () => {
    const employee = employees.find(
      (e) => (e._id || e.id).toString() === form.employeeId
    );
    if (!employee) {
      toast.error("Please select an employee");
      return;
    }

    try {
      await dispatch(
        addManualAttendanceAsync({
          userId: employee._id || employee.id,
          date: selectedDate,
          checkInTime: form.checkIn ? `${selectedDate}T${form.checkIn}:00` : null,
          checkOutTime: form.checkOut ? `${selectedDate}T${form.checkOut}:00` : null,
          status: form.status,
        })
      ).unwrap();
      
      toast.success("Attendance recorded!");
      onClose();
      
      // Reset form
      setForm({
        employeeId: "",
        checkIn: "09:00",
        checkOut: "18:00",
        status: "Present",
      });
    } catch (error) {
      toast.error(error || "Failed to record attendance");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Manual Attendance Entry</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Employee</Label>
            <Select
              value={form.employeeId}
              onValueChange={(v) => setForm({ ...form, employeeId: v })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                {employees?.map((e) => (
                  <SelectItem key={e._id || e.id} value={(e._id || e.id).toString()}>
                    {e.fullName || e.name} ({e.role})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Check In</Label>
              <Input
                type="time"
                value={form.checkIn}
                onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Check Out</Label>
              <Input
                type="time"
                value={form.checkOut}
                onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={form.status}
              onValueChange={(v) => setForm({ ...form, status: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Present">Present</SelectItem>
                <SelectItem value="Absent">Absent</SelectItem>
                <SelectItem value="Half Day">Half Day</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={attendanceLoading}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700" disabled={attendanceLoading}>
            {attendanceLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
            Save Attendance
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
