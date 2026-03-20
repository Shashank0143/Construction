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
import { addIncident, updateIncident } from "@/store/slices/hseSlice";
import { toast } from "sonner";

export function AddIncidentModal({ isOpen, onClose, incidentTypes, severityLevels }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    project: "",
    type: "Near Miss",
    severity: "Low",
    description: "",
  });

  const handleSubmit = () => {
    if (!form.project || !form.description) {
      toast.error("Please fill all required fields");
      return;
    }
    dispatch(addIncident(form));
    toast.success("Incident reported successfully!");
    onClose();
    setForm({
      date: new Date().toISOString().split("T")[0],
      project: "",
      type: "Near Miss",
      severity: "Low",
      description: "",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Report New Incident</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Date of Incident</Label>
            <Input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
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
              <Label>Incident Type</Label>
              <Select
                value={form.type}
                onValueChange={(v) => setForm({ ...form, type: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {incidentTypes?.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Severity</Label>
              <Select
                value={form.severity}
                onValueChange={(v) => setForm({ ...form, severity: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {severityLevels?.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description *</Label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              placeholder="Describe what happened..."
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
            Submit Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function UpdateIncidentModal({ isOpen, onClose, incident }) {
  const dispatch = useDispatch();
  const [status, setStatus] = useState("");
  const [correctiveAction, setCorrectiveAction] = useState("");

  useEffect(() => {
    if (incident) {
      setStatus(incident.status || "Reported");
      setCorrectiveAction(incident.correctiveAction || "");
    }
  }, [incident, isOpen]);

  const handleSubmit = () => {
    dispatch(updateIncident({ id: incident.id, status, correctiveAction }));
    toast.success("Incident updated successfully!");
    onClose();
  };

  if (!incident) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Update Incident</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-md border">
            <p><strong>Project:</strong> {incident.project}</p>
            <p><strong>Type:</strong> {incident.type}</p>
            <p><strong>Date:</strong> {incident.date}</p>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {incident.description}
            </p>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Reported">Reported</SelectItem>
                <SelectItem value="Under Investigation">Under Investigation</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Corrective Action</Label>
            <Textarea
              value={correctiveAction}
              onChange={(e) => setCorrectiveAction(e.target.value)}
              rows={4}
              placeholder="Describe corrective actions taken..."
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
