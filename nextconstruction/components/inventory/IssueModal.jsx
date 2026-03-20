"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { bulkIssueItems } from "@/services/inventoryApi";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Trash2, Save } from "lucide-react";

const ISSUE_TYPES = ["Internal", "Subcontractor", "External"];

const emptyForm = {
  itemId: "",
  quantity: "",
  issuedToName: "",
  issuedToRole: "",
  type: "Internal",
};

export default function IssueModal({ open, onClose, onSuccess }) {
  const { items } = useSelector((state) => state.inventory);
  const { activeProject } = useSelector((state) => state.projects);
  const { activeDepartment } = useSelector((state) => state.departments);

  const [formData, setFormData] = useState(emptyForm);
  const [pendingIssues, setPendingIssues] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  const availableItems = items.filter(
    (item) => item.currentStock > 0
  );

  const selectedItem = items.find((i) => (i.id || i._id) === formData.itemId);

  useEffect(() => {
    if (open) {
      setFormData(emptyForm);
      setPendingIssues([]);
    }
  }, [open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.itemId) {
      toast.error("Please select an item");
      return false;
    }

    if (!formData.quantity || Number(formData.quantity) <= 0) {
      toast.error("Please enter a valid quantity");
      return false;
    }

    // Calculate remaining stock after pending issues
    const pendingQty = pendingIssues
      .filter((p) => p.itemId === formData.itemId)
      .reduce((sum, p) => sum + p.quantity, 0);
    const availableQty = (selectedItem?.currentStock || 0) - pendingQty;

    if (Number(formData.quantity) > availableQty) {
      toast.error(`Only ${availableQty} ${selectedItem?.unit || ''} available`);
      return false;
    }

    if (!formData.issuedToName.trim()) {
      toast.error("Please enter recipient name");
      return false;
    }

    return true;
  };

  const handleAddToList = () => {
    if (!validateForm()) return;

    const newIssue = {
      id: Date.now() + Math.random(),
      itemId: formData.itemId,
      itemName: selectedItem?.name || "Unknown",
      itemUnit: selectedItem?.unit || "",
      quantity: Number(formData.quantity),
      issuedToName: formData.issuedToName.trim(),
      issuedToRole: formData.issuedToRole || "Worker",
      type: formData.type,
    };

    setPendingIssues((prev) => [...prev, newIssue]);
    setFormData(emptyForm);
    toast.success("Issue added to list");
  };

  const handleRemoveFromList = (id) => {
    setPendingIssues((prev) => prev.filter((issue) => issue.id !== id));
  };

  const handleSaveAll = async () => {
    if (pendingIssues.length === 0) {
      toast.error("No issues to save");
      return;
    }

    const projectId = activeProject?.id || activeProject?._id;
    const departmentId = activeDepartment?.id || activeDepartment?._id;

    if (!projectId || !departmentId) {
      toast.error("Project and Department must be selected");
      return;
    }

    setIsSaving(true);

    try {
      const issuesToSave = pendingIssues.map((issue) => ({
        itemId: issue.itemId,
        quantity: issue.quantity,
        issuedToName: issue.issuedToName,
        issuedToRole: issue.issuedToRole,
        issueType: issue.type,
      }));

      const result = await bulkIssueItems(
        issuesToSave,
        projectId,
        departmentId
      );

      if (result.success) {
        toast.success(result.data.message || `Successfully issued ${pendingIssues.length} items`);
        setPendingIssues([]);
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error(result.message || "Failed to issue items");
      }
    } catch (error) {
      toast.error("Failed to issue items");
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setPendingIssues([]);
    setFormData(emptyForm);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Issue Inventory Items</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Form for adding issues */}
          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-sm">Select Item *</Label>
                <Select
                  value={formData.itemId}
                  onValueChange={(value) => handleChange("itemId", value)}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select an item" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableItems.map((item) => {
                      const itemId = item.id || item._id;
                      const pendingQty = pendingIssues
                        .filter((p) => p.itemId === itemId)
                        .reduce((sum, p) => sum + p.quantity, 0);
                      const availableQty = item.currentStock - pendingQty;
                      return (
                        <SelectItem key={itemId} value={itemId} disabled={availableQty <= 0}>
                          {item.name} ({availableQty} {item.unit} available)
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-sm">Quantity *</Label>
                <Input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => handleChange("quantity", e.target.value)}
                  placeholder="0"
                  className="h-9"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-sm">Issue Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => handleChange("type", value)}
                >
                  <SelectTrigger className="h-9">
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

              <div className="space-y-1">
                <Label className="text-sm">Recipient Name *</Label>
                <Input
                  value={formData.issuedToName}
                  onChange={(e) => handleChange("issuedToName", e.target.value)}
                  placeholder="Enter name"
                  className="h-9"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-sm">Recipient Role</Label>
                <Input
                  value={formData.issuedToRole}
                  onChange={(e) => handleChange("issuedToRole", e.target.value)}
                  placeholder="e.g., Laborer"
                  className="h-9"
                />
              </div>

              <div className="flex items-end">
                <Button type="button" onClick={handleAddToList} className="w-full h-9">
                  <Plus className="h-4 w-4 mr-1" />
                  Add to List
                </Button>
              </div>
            </div>
          </div>

          {/* Pending issues table */}
          {pendingIssues.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Items to be issued ({pendingIssues.length})
              </Label>
              <ScrollArea className="h-[200px] rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Recipient</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingIssues.map((issue) => (
                      <TableRow key={issue.id}>
                        <TableCell className="font-medium">{issue.itemName}</TableCell>
                        <TableCell>
                          {issue.quantity} <span className="text-muted-foreground">{issue.itemUnit}</span>
                        </TableCell>
                        <TableCell>
                          {issue.issuedToName}
                          <span className="text-muted-foreground text-xs ml-1">({issue.issuedToRole})</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{issue.type}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleRemoveFromList(issue.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </div>
          )}

          {pendingIssues.length === 0 && (
            <div className="text-center py-8 text-muted-foreground border rounded-lg">
              No issues added yet. Fill in the form above and click "Add to List"
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveAll}
            disabled={pendingIssues.length === 0 || isSaving}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? "Saving..." : `Issue ${pendingIssues.length} Item${pendingIssues.length !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
