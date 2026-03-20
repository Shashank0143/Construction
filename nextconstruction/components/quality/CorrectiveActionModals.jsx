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
import { addCorrectiveAction, updateCorrectiveAction } from "@/store/slices/qualitySlice";
import { toast } from "sonner";

export function AddCorrectiveActionModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    issue: "",
    assignedTo: "",
    action: "",
    status: "Open",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.issue || !formData.assignedTo || !formData.action) {
      toast.error("Please fill in all required fields");
      return;
    }
    dispatch(addCorrectiveAction(formData));
    toast.success("Corrective action plan created!");
    setFormData({ issue: "", assignedTo: "", action: "", status: "Open" });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create Corrective Action Plan</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="issue">Issue / Non-compliance *</Label>
            <Input
              id="issue"
              value={formData.issue}
              onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
              placeholder="Describe the issue..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assignedTo">Assigned To *</Label>
            <Input
              id="assignedTo"
              value={formData.assignedTo}
              onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
              placeholder="Person responsible..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="action">Corrective Action *</Label>
            <Textarea
              id="action"
              value={formData.action}
              onChange={(e) => setFormData({ ...formData, action: e.target.value })}
              rows={3}
              placeholder="Describe the corrective action..."
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Create Plan</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ViewCorrectiveActionModal({ isOpen, onClose, plan, capStatuses }) {
  const dispatch = useDispatch();
  const [status, setStatus] = useState(plan?.status || "Open");

  useEffect(() => {
    if (plan) {
      setStatus(plan.status);
    }
  }, [plan]);

  const handleUpdate = () => {
    if (plan) {
      dispatch(updateCorrectiveAction({ id: plan.id, status }));
      toast.success("Status updated!");
      onClose();
    }
  };

  if (!plan) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Corrective Action - {plan.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-gray-500">Issue</Label>
            <p className="font-medium">{plan.issue}</p>
          </div>

          <div>
            <Label className="text-gray-500">Assigned To</Label>
            <p className="font-medium">{plan.assignedTo}</p>
          </div>

          <div>
            <Label className="text-gray-500">Corrective Action</Label>
            <p className="font-medium">{plan.action}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="updateStatus">Update Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {capStatuses?.map((s) => (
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
