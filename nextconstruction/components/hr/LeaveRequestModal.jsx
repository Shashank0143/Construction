"use client";

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { createLeaveAsync } from "@/store/slices/hrSlice";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function LeaveRequestModal({ isOpen, onClose, employees, leaveTypes }) {
  const dispatch = useDispatch();
  const { leaveLoading } = useSelector((state) => state.hr);

  const [form, setForm] = useState({
    employeeId: "",
    type: "Casual Leave",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const handleSave = async () => {
    // Find employee by their _id or id
    const employee = employees?.find(
      (e) => (e._id || e.id)?.toString() === form.employeeId
    );
    if (!employee) {
      toast.error("Please select an employee");
      return;
    }

    if (!form.startDate || !form.endDate) {
      toast.error("Please select dates");
      return;
    }

    if (!form.reason.trim()) {
      toast.error("Please enter a reason");
      return;
    }

    const start = new Date(form.startDate);
    const end = new Date(form.endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    if (days <= 0) {
      toast.error("End date must be after start date");
      return;
    }

    try {
      await dispatch(
        createLeaveAsync({
          userId: employee._id || employee.id,
          leaveType: form.type,
          startDate: form.startDate,
          endDate: form.endDate,
          reason: form.reason,
        })
      ).unwrap();
      
      toast.success("Leave request submitted!");
      onClose();

      // Reset form
      setForm({
        employeeId: "",
        type: "Casual Leave",
        startDate: "",
        endDate: "",
        reason: "",
      });
    } catch (error) {
      toast.error(error || "Failed to submit leave request");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>New Leave Request</DialogTitle>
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
                    {e.fullName || `${e.firstName} ${e.lastName || ''}`.trim()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Leave Type</Label>
            <Select
              value={form.type}
              onValueChange={(v) => setForm({ ...form, type: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {leaveTypes?.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Reason</Label>
            <Textarea
              placeholder="Enter reason for leave..."
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={leaveLoading}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            className="bg-indigo-600 hover:bg-indigo-700"
            disabled={leaveLoading}
          >
            {leaveLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Request"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
