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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  addChecklist,
  updateChecklist,
  addRfi,
  updateRfi,
  addMir,
  updateMir,
  addTestingLog,
  updateTestingLog,
} from "@/store/slices/qualitySlice";
import { toast } from "sonner";

// Checklist Modals
export function AddChecklistModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({ name: "", status: "Pending" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error("Please enter checklist name");
      return;
    }
    dispatch(addChecklist(formData));
    toast.success("Checklist added!");
    setFormData({ name: "", status: "Pending" });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Add New Checklist</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Checklist Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter checklist name..."
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add Checklist</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function UpdateChecklistModal({ isOpen, onClose, checklist, checklistStatuses }) {
  const dispatch = useDispatch();
  const [status, setStatus] = useState(checklist?.status || "Pending");

  useEffect(() => {
    if (checklist) setStatus(checklist.status);
  }, [checklist]);

  const handleUpdate = () => {
    if (checklist) {
      dispatch(updateChecklist({ id: checklist.id, status }));
      toast.success("Checklist updated!");
      onClose();
    }
  };

  if (!checklist) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Update Checklist - {checklist.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-gray-500">Name</Label>
            <p className="font-medium">{checklist.name}</p>
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {checklistStatuses?.map((s) => (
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
            Cancel
          </Button>
          <Button onClick={handleUpdate}>Update</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// RFI Modals
export function AddRFIModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({ subject: "", date: "", status: "Submitted" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.subject || !formData.date) {
      toast.error("Please fill in required fields");
      return;
    }
    dispatch(addRfi(formData));
    toast.success("RFI added!");
    setFormData({ subject: "", date: "", status: "Submitted" });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Add New RFI</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="subject">RFI Subject *</Label>
            <Input
              id="subject"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="Enter RFI subject..."
              required
            />
          </div>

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

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add RFI</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function UpdateRFIModal({ isOpen, onClose, rfi, rfiStatuses }) {
  const dispatch = useDispatch();
  const [status, setStatus] = useState(rfi?.status || "Submitted");

  useEffect(() => {
    if (rfi) setStatus(rfi.status);
  }, [rfi]);

  const handleUpdate = () => {
    if (rfi) {
      dispatch(updateRfi({ id: rfi.id, status }));
      toast.success("RFI updated!");
      onClose();
    }
  };

  if (!rfi) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Update RFI - {rfi.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-gray-500">Subject</Label>
            <p className="font-medium">{rfi.subject}</p>
          </div>

          <div>
            <Label className="text-gray-500">Date</Label>
            <p className="font-medium">{rfi.date}</p>
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {rfiStatuses?.map((s) => (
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
            Cancel
          </Button>
          <Button onClick={handleUpdate}>Update</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// MIR Modals
export function AddMIRModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({ material: "", date: "", status: "Submitted" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.material || !formData.date) {
      toast.error("Please fill in required fields");
      return;
    }
    dispatch(addMir(formData));
    toast.success("MIR added!");
    setFormData({ material: "", date: "", status: "Submitted" });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Add Material Inspection Request</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="material">Material *</Label>
            <Input
              id="material"
              value={formData.material}
              onChange={(e) => setFormData({ ...formData, material: e.target.value })}
              placeholder="Enter material name..."
              required
            />
          </div>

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

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add MIR</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function UpdateMIRModal({ isOpen, onClose, mir, mirStatuses }) {
  const dispatch = useDispatch();
  const [status, setStatus] = useState(mir?.status || "Submitted");

  useEffect(() => {
    if (mir) setStatus(mir.status);
  }, [mir]);

  const handleUpdate = () => {
    if (mir) {
      dispatch(updateMir({ id: mir.id, status }));
      toast.success("MIR updated!");
      onClose();
    }
  };

  if (!mir) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Update MIR - {mir.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-gray-500">Material</Label>
            <p className="font-medium">{mir.material}</p>
          </div>

          <div>
            <Label className="text-gray-500">Date</Label>
            <p className="font-medium">{mir.date}</p>
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {mirStatuses?.map((s) => (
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
            Cancel
          </Button>
          <Button onClick={handleUpdate}>Update</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Testing Log Modals
export function AddTestingLogModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({ testName: "", date: "", result: "Pending" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.testName || !formData.date) {
      toast.error("Please fill in required fields");
      return;
    }
    dispatch(addTestingLog(formData));
    toast.success("Testing log added!");
    setFormData({ testName: "", date: "", result: "Pending" });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Add Testing Log</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="testName">Test Name *</Label>
            <Input
              id="testName"
              value={formData.testName}
              onChange={(e) => setFormData({ ...formData, testName: e.target.value })}
              placeholder="Enter test name..."
              required
            />
          </div>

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

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add Test Log</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function UpdateTestingLogModal({ isOpen, onClose, testLog, testingStatuses }) {
  const dispatch = useDispatch();
  const [result, setResult] = useState(testLog?.result || "Pending");

  useEffect(() => {
    if (testLog) setResult(testLog.result);
  }, [testLog]);

  const handleUpdate = () => {
    if (testLog) {
      dispatch(updateTestingLog({ id: testLog.id, result }));
      toast.success("Testing log updated!");
      onClose();
    }
  };

  if (!testLog) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Update Test - {testLog.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-gray-500">Test Name</Label>
            <p className="font-medium">{testLog.testName}</p>
          </div>

          <div>
            <Label className="text-gray-500">Date</Label>
            <p className="font-medium">{testLog.date}</p>
          </div>

          <div className="space-y-2">
            <Label>Result</Label>
            <Select value={result} onValueChange={setResult}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {testingStatuses?.map((s) => (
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
            Cancel
          </Button>
          <Button onClick={handleUpdate}>Update</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
