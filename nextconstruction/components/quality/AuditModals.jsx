"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { addAudit, updateAudit } from "@/store/slices/qualitySlice";
import { toast } from "sonner";

export function AddAuditModal({ isOpen, onClose, auditStatuses }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    date: "",
    status: "Scheduled",
    details: "",
    reportFile: null,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.date) {
      toast.error("Please fill in required fields");
      return;
    }
    dispatch(addAudit(formData));
    toast.success("Audit scheduled successfully!");
    setFormData({ date: "", status: "Scheduled", details: "", reportFile: null });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Schedule New Audit</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="date">Date *</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => setFormData({ ...formData, status: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {auditStatuses?.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="details">Details</Label>
            <Textarea
              id="details"
              value={formData.details}
              onChange={(e) => setFormData({ ...formData, details: e.target.value })}
              rows={3}
              placeholder="Enter audit details..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reportFile">Report File (Optional)</Label>
            <Input
              id="reportFile"
              type="file"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  reportFile: e.target.files?.[0]?.name || null,
                })
              }
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Schedule Audit</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ViewAuditModal({ isOpen, onClose, audit, auditStatuses }) {
  const dispatch = useDispatch();
  const [status, setStatus] = useState(audit?.status || "");

  const handleUpdate = () => {
    if (audit) {
      dispatch(updateAudit({ id: audit.id, status }));
      toast.success("Audit updated!");
      onClose();
    }
  };

  if (!audit) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Audit Details - {audit.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-gray-500">Date</Label>
            <p className="font-medium">{audit.date}</p>
          </div>

          <div>
            <Label className="text-gray-500">Details</Label>
            <p className="font-medium">{audit.details || "No details provided"}</p>
          </div>

          <div>
            <Label className="text-gray-500">Report</Label>
            <p className="font-medium">
              {audit.reportFile || "No report uploaded"}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="updateStatus">Update Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {auditStatuses?.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={handleUpdate}>Update Status</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
