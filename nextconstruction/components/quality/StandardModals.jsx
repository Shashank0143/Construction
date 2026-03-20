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
import { addStandard, updateStandard } from "@/store/slices/qualitySlice";
import { toast } from "sonner";

export function AddStandardModal({ isOpen, onClose, standardStatuses }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    lastReview: "",
    status: "Compliant",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.id || !formData.name || !formData.lastReview) {
      toast.error("Please fill in all required fields");
      return;
    }
    dispatch(addStandard(formData));
    toast.success("Standard added!");
    setFormData({ id: "", name: "", lastReview: "", status: "Compliant" });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Standard</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="id">Standard ID *</Label>
            <Input
              id="id"
              value={formData.id}
              onChange={(e) => setFormData({ ...formData, id: e.target.value })}
              placeholder="e.g., ISO-9001"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Standard Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., ISO 9001:2015"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lastReview">Last Review Date *</Label>
            <Input
              id="lastReview"
              type="date"
              value={formData.lastReview}
              onChange={(e) => setFormData({ ...formData, lastReview: e.target.value })}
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
                {standardStatuses?.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add Standard</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ViewStandardModal({ isOpen, onClose, standard, standardStatuses }) {
  const dispatch = useDispatch();
  const [status, setStatus] = useState(standard?.status || "Compliant");
  const [lastReview, setLastReview] = useState(standard?.lastReview || "");

  useEffect(() => {
    if (standard) {
      setStatus(standard.status);
      setLastReview(standard.lastReview);
    }
  }, [standard]);

  const handleUpdate = () => {
    if (standard) {
      dispatch(updateStandard({ id: standard.id, status, lastReview }));
      toast.success("Standard updated!");
      onClose();
    }
  };

  if (!standard) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Standard Details - {standard.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-gray-500">Standard Name</Label>
            <p className="font-medium">{standard.name}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="lastReview">Last Review Date</Label>
            <Input
              id="lastReview"
              type="date"
              value={lastReview}
              onChange={(e) => setLastReview(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="updateStatus">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {standardStatuses?.map((s) => (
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
          <Button onClick={handleUpdate}>Update</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
