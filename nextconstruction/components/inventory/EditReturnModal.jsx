"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { updateReturn } from "@/services/inventoryApi";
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

const CONDITIONS = ["Good", "Damaged", "Partial"];

export default function EditReturnModal({ open, onClose, returnRecord, onSuccess }) {
  const { items } = useSelector((state) => state.inventory);
  
  const [formData, setFormData] = useState({
    quantity: "",
    condition: "Good",
    returnedByName: "",
    returnedByRole: "",
    receivedByName: "",
    receivedByRole: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  // Get item details
  const getItemInfo = () => {
    if (!returnRecord) return null;
    
    // Handle populated item object
    if (returnRecord.itemId && typeof returnRecord.itemId === 'object') {
      return returnRecord.itemId;
    }
    
    // Lookup from items array
    const itemIdStr = String(returnRecord.itemId);
    return items.find((i) => String(i.id || i._id) === itemIdStr);
  };

  const itemInfo = getItemInfo();

  useEffect(() => {
    if (open && returnRecord) {
      setFormData({
        quantity: returnRecord.quantity || "",
        condition: returnRecord.condition || "Good",
        returnedByName: returnRecord.returnedBy?.name || returnRecord.returnedByName || "",
        returnedByRole: returnRecord.returnedBy?.role || "",
        receivedByName: returnRecord.receivedBy?.name || "",
        receivedByRole: returnRecord.receivedBy?.role || "",
      });
    }
  }, [open, returnRecord]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.quantity || Number(formData.quantity) <= 0) {
      toast.error("Please enter a valid quantity");
      return false;
    }

    if (!formData.returnedByName?.trim()) {
      toast.error("Please enter who returned the item");
      return false;
    }

    if (!formData.receivedByName?.trim()) {
      toast.error("Please enter who received the item");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);

    try {
      const returnId = returnRecord._id || returnRecord.id;
      const updateData = {
        quantity: Number(formData.quantity),
        condition: formData.condition,
        returnedBy: {
          name: formData.returnedByName.trim(),
          role: formData.returnedByRole?.trim() || "",
        },
        receivedBy: {
          name: formData.receivedByName.trim(),
          role: formData.receivedByRole?.trim() || "",
        },
      };

      const result = await updateReturn(returnId, updateData);

      if (result.success) {
        toast.success("Return updated successfully");
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error(result.message || "Failed to update return");
      }
    } catch (error) {
      toast.error("Failed to update return");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Return</DialogTitle>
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
              />
            </div>

            <div className="space-y-2">
              <Label>Condition *</Label>
              <Select
                value={formData.condition}
                onValueChange={(value) => handleChange("condition", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select condition" />
                </SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map((cond) => (
                    <SelectItem key={cond} value={cond}>
                      {cond}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Returned By */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Returned By</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Name *</Label>
                <Input
                  value={formData.returnedByName}
                  onChange={(e) => handleChange("returnedByName", e.target.value)}
                  placeholder="Enter name"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Role</Label>
                <Input
                  value={formData.returnedByRole}
                  onChange={(e) => handleChange("returnedByRole", e.target.value)}
                  placeholder="Enter role"
                />
              </div>
            </div>
          </div>

          {/* Received By */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Received By</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Name *</Label>
                <Input
                  value={formData.receivedByName}
                  onChange={(e) => handleChange("receivedByName", e.target.value)}
                  placeholder="Enter name"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Role</Label>
                <Input
                  value={formData.receivedByRole}
                  onChange={(e) => handleChange("receivedByRole", e.target.value)}
                  placeholder="Enter role"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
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
