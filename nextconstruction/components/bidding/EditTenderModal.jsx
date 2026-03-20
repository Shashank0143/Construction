"use client";

import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { updateVendorTender, updateIssuedTender } from "@/store/slices/biddingSlice";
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
import { toast } from "react-toastify";

export default function EditTenderModal({ isOpen, onClose, tender, isIssued = false }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    name: "",
    deadline: "",
    description: "",
    status: "",
  });

  useEffect(() => {
    if (tender) {
      setFormData({
        name: tender.name || "",
        deadline: tender.deadline || "",
        description: tender.description || "",
        status: tender.status || "",
      });
    }
  }, [tender]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleStatusChange = (value) => {
    setFormData((prev) => ({ ...prev, status: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.deadline) {
      toast.error("Please fill out all required fields.");
      return;
    }
    
    const updatedTender = {
      ...tender,
      ...formData,
    };
    
    if (isIssued) {
      dispatch(updateIssuedTender(updatedTender));
    } else {
      dispatch(updateVendorTender(updatedTender));
    }
    
    toast.success("Tender updated successfully!");
    onClose();
  };

  if (!tender) return null;

  const vendorStatuses = ["Draft", "Submitted", "Under Review", "Awarded", "Rejected"];
  const issuedStatuses = ["Open", "Closed", "Awarded"];
  const statuses = isIssued ? issuedStatuses : vendorStatuses;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Tender</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Tender Name *</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter tender name"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="deadline">Submission Deadline *</Label>
            <Input
              type="date"
              id="deadline"
              name="deadline"
              value={formData.deadline}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={formData.status} onValueChange={handleStatusChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {statuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter tender description..."
              rows={4}
            />
          </div>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-indigo-500 hover:bg-indigo-600">
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
