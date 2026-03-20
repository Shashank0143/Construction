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
import { addRisk, updateRisk } from "@/store/slices/hseSlice";
import { toast } from "sonner";

export function AddRiskModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    task: "",
    hazard: "",
    likelihood: "Low",
    impact: "Low",
    mitigationPlan: "",
    owner: "",
  });

  const handleSubmit = () => {
    if (!form.task || !form.hazard || !form.owner) {
      toast.error("Please fill all required fields");
      return;
    }
    dispatch(addRisk(form));
    toast.success("Risk logged successfully!");
    onClose();
    setForm({
      task: "",
      hazard: "",
      likelihood: "Low",
      impact: "Low",
      mitigationPlan: "",
      owner: "",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Log New Risk</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
          <div className="space-y-2">
            <Label>Task / Activity *</Label>
            <Input
              placeholder="e.g., Working at Heights (Roofing)"
              value={form.task}
              onChange={(e) => setForm({ ...form, task: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Hazard Description *</Label>
            <Input
              placeholder="e.g., Fall from height"
              value={form.hazard}
              onChange={(e) => setForm({ ...form, hazard: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Likelihood</Label>
              <Select
                value={form.likelihood}
                onValueChange={(v) => setForm({ ...form, likelihood: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Impact</Label>
              <Select
                value={form.impact}
                onValueChange={(v) => setForm({ ...form, impact: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Mitigation Plan</Label>
            <Textarea
              value={form.mitigationPlan}
              onChange={(e) => setForm({ ...form, mitigationPlan: e.target.value })}
              rows={3}
              placeholder="Describe mitigation measures..."
            />
          </div>
          <div className="space-y-2">
            <Label>Risk Owner *</Label>
            <Input
              placeholder="e.g., Site Supervisor"
              value={form.owner}
              onChange={(e) => setForm({ ...form, owner: e.target.value })}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
            Log Risk
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function UpdateRiskModal({ isOpen, onClose, risk }) {
  const dispatch = useDispatch();
  const [status, setStatus] = useState("");
  const [mitigationPlan, setMitigationPlan] = useState("");

  useEffect(() => {
    if (risk) {
      setStatus(risk.status || "Open");
      setMitigationPlan(risk.mitigationPlan || "");
    }
  }, [risk, isOpen]);

  const handleSubmit = () => {
    dispatch(updateRisk({ id: risk.id, status, mitigationPlan }));
    toast.success("Risk updated successfully!");
    onClose();
  };

  if (!risk) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Update Risk Assessment</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-md border">
            <p><strong>Task:</strong> {risk.task}</p>
            <p><strong>Hazard:</strong> {risk.hazard}</p>
            <p><strong>Owner:</strong> {risk.owner}</p>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={setStatus}>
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
          <div className="space-y-2">
            <Label>Mitigation Plan</Label>
            <Textarea
              value={mitigationPlan}
              onChange={(e) => setMitigationPlan(e.target.value)}
              rows={5}
              placeholder="Update mitigation measures..."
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
