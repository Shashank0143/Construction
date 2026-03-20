"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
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
import { addAudit, addTrainingRecord } from "@/store/slices/hseSlice";
import { toast } from "sonner";

export function ScheduleAuditModal({ isOpen, onClose, auditTypes, inspectors }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    project: "",
    type: "",
    date: "",
    inspector: "",
    status: "Scheduled",
  });

  const handleSubmit = () => {
    if (!form.project || !form.type || !form.date) {
      toast.error("Please fill all required fields");
      return;
    }
    dispatch(addAudit(form));
    toast.success("Audit scheduled successfully!");
    onClose();
    setForm({
      project: "",
      type: "",
      date: "",
      inspector: "",
      status: "Scheduled",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Schedule New Audit</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Project / Site *</Label>
            <Input
              placeholder="e.g., High-Rise Tower A"
              value={form.project}
              onChange={(e) => setForm({ ...form, project: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Audit Type *</Label>
              <Select
                value={form.type}
                onValueChange={(v) => setForm({ ...form, type: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {auditTypes?.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date *</Label>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Inspector</Label>
              <Select
                value={form.inspector}
                onValueChange={(v) => setForm({ ...form, inspector: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select inspector" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TBD">TBD</SelectItem>
                  {inspectors?.map((i) => (
                    <SelectItem key={i} value={i}>
                      {i}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                  <SelectItem value="Scheduled">Scheduled</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
            Schedule Audit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AddTrainingModal({ isOpen, onClose, certificationTypes }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    employee: "",
    certification: "",
    expiry: "",
    status: "Active",
  });

  const handleSubmit = () => {
    if (!form.employee || !form.certification || !form.expiry) {
      toast.error("Please fill all required fields");
      return;
    }
    dispatch(addTrainingRecord(form));
    toast.success("Training record added successfully!");
    onClose();
    setForm({
      employee: "",
      certification: "",
      expiry: "",
      status: "Active",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Training Record</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Employee Name *</Label>
            <Input
              placeholder="e.g., John Doe"
              value={form.employee}
              onChange={(e) => setForm({ ...form, employee: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Certification *</Label>
            <Select
              value={form.certification}
              onValueChange={(v) => setForm({ ...form, certification: v })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select certification" />
              </SelectTrigger>
              <SelectContent>
                {certificationTypes?.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Expiry Date *</Label>
              <Input
                type="date"
                value={form.expiry}
                onChange={(e) => setForm({ ...form, expiry: e.target.value })}
              />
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
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
            Add Record
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
