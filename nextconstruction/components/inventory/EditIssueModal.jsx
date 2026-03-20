"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { updateIssue } from "@/services/inventoryApi";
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
import { toast } from "sonner";
import { Save } from "lucide-react";

const ISSUE_TYPES = ["Internal", "Subcontractor", "External"];
const STATUS_OPTIONS = ["Pending", "Issued", "Partial Return", "Returned", "Consumed"];

export default function EditIssueModal({ open, onClose, issue, onSuccess }) {
  const { items } = useSelector((state) => state.inventory);
  
  const [formData, setFormData] = useState({
    quantity: "",
    issuedToName: "",
    issuedToRole: "",
    issueType: "Internal",
    status: "Issued",
  });
  const [isSaving, setIsSaving] = useState(false);

  // Get item details
  const getItemInfo = () => {
    if (!issue) return null;
    
    // Handle populated item object
    if (issue.itemId && typeof issue.itemId === 'object') {
      return issue.itemId;
    }
    
    // Lookup from items array
    const itemIdStr = String(issue.itemId);
    return items.find((i) => String(i.id || i._id) === itemIdStr);
  };

  const itemInfo = getItemInfo();

  useEffect(() => {
    if (open && issue) {
      // Handle issuedToUserId if populated
      let issuedToName = issue.issuedToName || "";
      if (!issuedToName && issue.issuedToUserId && typeof issue.issuedToUserId === 'object') {
        const user = issue.issuedToUserId;
        issuedToName = [user.firstName, user.lastName].filter(Boolean).join(' ');
      }
      
      setFormData({
        quantity: issue.quantity || "",
        issuedToName: issuedToName,
        issuedToRole: issue.issuedToRole || "",
        issueType: issue.issueType || issue.type || "Internal",
        status: issue.status || "Issued",
      });
    }
  }, [open, issue]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.quantity || Number(formData.quantity) <= 0) {
      toast.error("Please enter a valid quantity");
      return false;
    }

    if (!formData.issuedToName?.trim()) {
      toast.error("Please enter recipient name");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);

    try {
      const issueId = issue._id || issue.id;
      const updateData = {
        quantity: Number(formData.quantity),
        issuedToName: formData.issuedToName.trim(),
        issuedToRole: formData.issuedToRole?.trim() || "Worker",
        issueType: formData.issueType,
        status: formData.status,
      };

      const result = await updateIssue(issueId, updateData);

      if (result.success) {
        toast.success("Issue updated successfully");
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error(result.message || "Failed to update issue");
      }
    } catch (error) {
      toast.error("Failed to update issue");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Issue</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Item Info (Read-only) */}
          <div className="p-3 bg-muted/50 rounded-lg">
            <Label className="text-sm text-muted-foreground">Item</Label>
            <p className="font-medium">{itemInfo?.name || "Unknown Item"}</p>
            {itemInfo?.unit && (
              <p className="text-sm text-muted-foreground">Unit: {itemInfo.unit}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Quantity *</Label>
              <Input
                type="number"
                min="1"
                value={formData.quantity}
                onChange={(e) => handleChange("quantity", e.target.value)}
                placeholder="Enter quantity"
              />
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleChange("status", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Issued To (Name) *</Label>
              <Input
                value={formData.issuedToName}
                onChange={(e) => handleChange("issuedToName", e.target.value)}
                placeholder="Recipient name"
              />
            </div>

            <div className="space-y-2">
              <Label>Role</Label>
              <Input
                value={formData.issuedToRole}
                onChange={(e) => handleChange("issuedToRole", e.target.value)}
                placeholder="e.g., Worker, Supervisor"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Issue Type</Label>
            <Select
              value={formData.issueType}
              onValueChange={(value) => handleChange("issueType", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {ISSUE_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
