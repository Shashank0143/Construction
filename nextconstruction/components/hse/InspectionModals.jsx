"use client";

import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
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
import { addInspection, updateInspection } from "@/store/slices/hseSlice";
import { toast } from "sonner";

export function ScheduleInspectionModal({
  isOpen,
  onClose,
  inspectionTypes,
  inspectors,
}) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    project: "",
    type: "",
    inspector: "",
    date: new Date().toISOString().split("T")[0],
  });

  const handleSubmit = () => {
    if (!form.project || !form.type || !form.inspector) {
      toast.error("Please fill all required fields");
      return;
    }
    dispatch(addInspection(form));
    toast.success("Inspection scheduled successfully!");
    onClose();
    setForm({
      project: "",
      type: "",
      inspector: "",
      date: new Date().toISOString().split("T")[0],
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Schedule New Inspection</DialogTitle>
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
              <Label>Inspection Type *</Label>
              <Select
                value={form.type}
                onValueChange={(v) => setForm({ ...form, type: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {inspectionTypes?.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Inspector *</Label>
              <Select
                value={form.inspector}
                onValueChange={(v) => setForm({ ...form, inspector: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select inspector" />
                </SelectTrigger>
                <SelectContent>
                  {inspectors?.map((i) => (
                    <SelectItem key={i} value={i}>
                      {i}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Scheduled Date</Label>
            <Input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
            Schedule Inspection
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function UpdateInspectionModal({ isOpen, onClose, inspection }) {
  const dispatch = useDispatch();
  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (inspection) {
      setStatus(inspection.status || "Scheduled");
      setNotes(inspection.notes || "");
    }
  }, [inspection, isOpen]);

  const handleSubmit = () => {
    dispatch(updateInspection({ id: inspection.id, status, notes }));
    toast.success("Inspection updated successfully!");
    onClose();
  };

  if (!inspection) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Update Inspection</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-md border">
            <p><strong>Project:</strong> {inspection.project}</p>
            <p><strong>Type:</strong> {inspection.type}</p>
            <p><strong>Date:</strong> {inspection.date}</p>
          </div>
          <div className="space-y-2">
            <Label>Inspection Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Scheduled">Scheduled</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Checklist Results / Notes</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={5}
              placeholder="Log inspection results, findings, and corrective actions here..."
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
            Save Update
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
