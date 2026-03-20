"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { bulkReturnItems } from "@/services/inventoryApi";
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

const CONDITIONS = ["Good", "Damaged", "Partial"];

const emptyForm = {
  issueId: "",
  quantity: "",
  condition: "Good",
  returnedByName: "",
  returnedByRole: "",
  receivedByName: "",
  receivedByRole: "",
};

export default function ReturnModal({ open, onClose, onSuccess }) {
  const { issues, items } = useSelector((state) => state.inventory);
  const { activeProject } = useSelector((state) => state.projects);
  const { activeDepartment } = useSelector((state) => state.departments);

  const [formData, setFormData] = useState(emptyForm);
  const [pendingReturns, setPendingReturns] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  // Helper to get issue ID as string
  const getIssueId = (issue) => String(issue._id || issue.id);

  // Get issues that have pending returns
  const pendingIssues = issues.filter((issue) => {
    const remaining = issue.quantity - (issue.returnedQuantity || 0);
    // Also subtract any pending returns for this issue
    const issueId = getIssueId(issue);
    const pendingReturnQty = pendingReturns
      .filter((p) => p.issueId === issueId)
      .reduce((sum, p) => sum + p.quantity, 0);
    return (
      remaining - pendingReturnQty > 0 &&
      (issue.status === "Pending" || issue.status === "Issued" || issue.status === "Partial Return")
    );
  });

  const selectedIssue = issues.find((i) => getIssueId(i) === formData.issueId);
  
  const getMaxReturn = (issueId) => {
    const issue = issues.find((i) => getIssueId(i) === issueId);
    if (!issue) return 0;
    const pendingReturnQty = pendingReturns
      .filter((p) => p.issueId === issueId)
      .reduce((sum, p) => sum + p.quantity, 0);
    return issue.quantity - (issue.returnedQuantity || 0) - pendingReturnQty;
  };

  const maxReturn = getMaxReturn(formData.issueId);

  const getItemName = (itemId) => {
    // Handle populated item object
    if (itemId && typeof itemId === 'object') {
      return itemId.name || "Unknown Item";
    }
    // Lookup from items array
    if (itemId) {
      const itemIdStr = String(itemId);
      const item = items.find((i) => String(i.id || i._id) === itemIdStr);
      return item?.name || "Unknown Item";
    }
    return "Unknown Item";
  };

  // Get issued to name from issue object
  const getIssuedToName = (issue) => {
    if (!issue) return "Unknown";
    // Try populated user object first
    if (issue.issuedToUserId && typeof issue.issuedToUserId === 'object') {
      const user = issue.issuedToUserId;
      const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
      if (name) return name;
    }
    // Fallback to direct fields
    return issue.issuedToName || issue.issuedTo?.name || "Unknown";
  };

  useEffect(() => {
    if (open) {
      setFormData(emptyForm);
      setPendingReturns([]);
    }
  }, [open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.issueId) {
      toast.error("Please select an issue record");
      return false;
    }

    if (!formData.quantity || Number(formData.quantity) <= 0) {
      toast.error("Please enter a valid quantity");
      return false;
    }

    if (Number(formData.quantity) > maxReturn) {
      toast.error(`Maximum return quantity is ${maxReturn}`);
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

  const handleAddToList = () => {
    if (!validateForm()) return;

    // Get item ID - handle both populated and non-populated itemId
    const itemId = selectedIssue?.itemId?._id || selectedIssue?.itemId;

    const newReturn = {
      id: Date.now() + Math.random(),
      issueId: formData.issueId, // Keep as string
      itemId: itemId,
      itemName: getItemName(selectedIssue?.itemId),
      quantity: Number(formData.quantity),
      condition: formData.condition,
      issuedToName: getIssuedToName(selectedIssue),
      returnedByName: formData.returnedByName.trim(),
      returnedByRole: formData.returnedByRole?.trim() || "",
      receivedByName: formData.receivedByName.trim(),
      receivedByRole: formData.receivedByRole?.trim() || "",
    };

    setPendingReturns((prev) => [...prev, newReturn]);
    setFormData(emptyForm);
    toast.success("Return added to list");
  };

  const handleRemoveFromList = (id) => {
    setPendingReturns((prev) => prev.filter((ret) => ret.id !== id));
  };

  const handleSaveAll = async () => {
    if (pendingReturns.length === 0) {
      toast.error("No returns to save");
      return;
    }

    if (!activeProject?.id || !activeDepartment?.id) {
      toast.error("Project and Department must be selected");
      return;
    }

    setIsSaving(true);

    try {
      const returnsToSave = pendingReturns.map((ret) => ({
        issueId: ret.issueId,
        itemId: ret.itemId,
        quantity: ret.quantity,
        condition: ret.condition,
        returnedBy: {
          name: ret.returnedByName,
          role: ret.returnedByRole,
        },
        receivedBy: {
          name: ret.receivedByName,
          role: ret.receivedByRole,
        },
      }));

      const result = await bulkReturnItems(
        returnsToSave,
        activeProject.id,
        activeDepartment.id
      );

      if (result.success) {
        toast.success(result.data.message || `Successfully returned ${pendingReturns.length} items`);
        setPendingReturns([]);
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error(result.message || "Failed to return items");
      }
    } catch (error) {
      toast.error("Failed to return items");
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setPendingReturns([]);
    setFormData(emptyForm);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Record Item Returns</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Form for adding returns */}
          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1 md:col-span-2">
                <Label className="text-sm">Select Issue Record *</Label>
                <Select
                  value={formData.issueId}
                  onValueChange={(value) => handleChange("issueId", value)}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder={pendingIssues.length > 0 ? "Select an issue to return" : "No pending returns"} />
                  </SelectTrigger>
                  <SelectContent>
                    {pendingIssues.map((issue) => {
                      const issueId = getIssueId(issue);
                      const remaining = getMaxReturn(issueId);
                      return (
                        <SelectItem key={issueId} value={issueId}>
                          {getItemName(issue.itemId)} - {getIssuedToName(issue)} ({remaining} pending)
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-sm">Return Quantity *</Label>
                <Input
                  type="number"
                  min="1"
                  max={maxReturn}
                  value={formData.quantity}
                  onChange={(e) => handleChange("quantity", e.target.value)}
                  placeholder="0"
                  disabled={!selectedIssue}
                  className="h-9"
                />
                {selectedIssue && (
                  <p className="text-xs text-muted-foreground">Max: {maxReturn}</p>
                )}
              </div>

              <div className="space-y-1">
                <Label className="text-sm">Condition</Label>
                <Select
                  value={formData.condition}
                  onValueChange={(value) => handleChange("condition", value)}
                >
                  <SelectTrigger className="h-9">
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

              {/* Returned By Fields */}
              <div className="space-y-1">
                <Label className="text-sm">Returned By (Name) *</Label>
                <Input
                  value={formData.returnedByName}
                  onChange={(e) => handleChange("returnedByName", e.target.value)}
                  placeholder="Enter name"
                  className="h-9"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-sm">Returned By (Role)</Label>
                <Input
                  value={formData.returnedByRole}
                  onChange={(e) => handleChange("returnedByRole", e.target.value)}
                  placeholder="Enter role"
                  className="h-9"
                />
              </div>

              {/* Received By Fields */}
              <div className="space-y-1">
                <Label className="text-sm">Received By (Name) *</Label>
                <Input
                  value={formData.receivedByName}
                  onChange={(e) => handleChange("receivedByName", e.target.value)}
                  placeholder="Enter name"
                  className="h-9"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-sm">Received By (Role)</Label>
                <Input
                  value={formData.receivedByRole}
                  onChange={(e) => handleChange("receivedByRole", e.target.value)}
                  placeholder="Enter role"
                  className="h-9"
                />
              </div>

              <div className="flex items-end md:col-span-3">
                <Button type="button" onClick={handleAddToList} className="w-full h-9">
                  <Plus className="h-4 w-4 mr-1" />
                  Add to List
                </Button>
              </div>
            </div>

            {selectedIssue && (
              <div className="mt-3 p-3 bg-background rounded-lg text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <p><strong>Item:</strong> {getItemName(selectedIssue.itemId)}</p>
                  <p><strong>Issued to:</strong> {getIssuedToName(selectedIssue)}</p>
                  <p><strong>Original Qty:</strong> {selectedIssue.quantity}</p>
                  <p><strong>Pending:</strong> {maxReturn}</p>
                </div>
              </div>
            )}
          </div>

          {/* Pending returns table */}
          {pendingReturns.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Returns to be recorded ({pendingReturns.length})
              </Label>
              <ScrollArea className="h-[180px] rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Returned By</TableHead>
                      <TableHead>Received By</TableHead>
                      <TableHead>Condition</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingReturns.map((ret) => (
                      <TableRow key={ret.id}>
                        <TableCell className="font-medium">{ret.itemName}</TableCell>
                        <TableCell>{ret.quantity}</TableCell>
                        <TableCell>
                          <div>
                            <p>{ret.returnedByName}</p>
                            {ret.returnedByRole && <p className="text-xs text-muted-foreground">{ret.returnedByRole}</p>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p>{ret.receivedByName}</p>
                            {ret.receivedByRole && <p className="text-xs text-muted-foreground">{ret.receivedByRole}</p>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={ret.condition === "Good" ? "default" : ret.condition === "Damaged" ? "destructive" : "secondary"}
                          >
                            {ret.condition}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleRemoveFromList(ret.id)}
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

          {pendingReturns.length === 0 && (
            <div className="text-center py-8 text-muted-foreground border rounded-lg">
              No returns added yet. Select an issue record and add to the list.
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveAll}
            disabled={pendingReturns.length === 0 || isSaving}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? "Saving..." : `Record ${pendingReturns.length} Return${pendingReturns.length !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
