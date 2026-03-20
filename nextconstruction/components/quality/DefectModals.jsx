"use client";

import { useState, useEffect } from "react";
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
import { addDefect, updateDefect } from "@/store/slices/qualitySlice";
import { toast } from "sonner";

export function AddDefectModal({ isOpen, onClose, severityLevels }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    location: "",
    severity: "Low",
    status: "Open",
    details: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.location || !formData.details) {
      toast.error("Please fill in all required fields");
      return;
    }
    dispatch(addDefect(formData));
    toast.success("Defect reported!");
    setFormData({ location: "", severity: "Low", status: "Open", details: "" });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Report New Defect</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="location">Location *</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g., Floor 5, Column C2"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="severity">Severity</Label>
              <Select
                value={formData.severity}
                onValueChange={(value) => setFormData({ ...formData, severity: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {severityLevels?.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                  <SelectItem value="Open">Open</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="details">Defect Details *</Label>
            <Textarea
              id="details"
              value={formData.details}
              onChange={(e) => setFormData({ ...formData, details: e.target.value })}
              rows={4}
              placeholder="Describe the defect in detail..."
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-red-600 hover:bg-red-700">
              Report Defect
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ViewDefectModal({ isOpen, onClose, defect, defectStatuses }) {
  const dispatch = useDispatch();
  const [status, setStatus] = useState(defect?.status || "Open");

  useEffect(() => {
    if (defect) {
      setStatus(defect.status);
    }
  }, [defect]);

  const handleUpdate = () => {
    if (defect) {
      dispatch(updateDefect({ id: defect.id, status }));
      toast.success("Defect status updated!");
      onClose();
    }
  };

  if (!defect) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Defect Details - {defect.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-gray-500">Location</Label>
            <p className="font-medium">{defect.location}</p>
          </div>

          <div>
            <Label className="text-gray-500">Severity</Label>
            <p className="font-medium">{defect.severity}</p>
          </div>

          <div>
            <Label className="text-gray-500">Details</Label>
            <p className="font-medium">{defect.details}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="updateStatus">Update Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {defectStatuses?.map((s) => (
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
