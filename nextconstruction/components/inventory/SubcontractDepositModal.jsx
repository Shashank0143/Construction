"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { bulkSubcontractorDeposit } from "@/services/inventoryApi";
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

// Sample subcontractors (in real app, this would come from Redux or API)
const SUBCONTRACTORS = [
  { id: 1, name: "ABC Construction" },
  { id: 2, name: "XYZ Builders" },
  { id: 3, name: "PQR Infrastructure" },
  { id: 4, name: "LMN Contractors" },
];

const emptyForm = {
  itemId: "",
  quantity: "",
  subcontractorId: "",
};

export default function SubcontractDepositModal({ open, onClose, onSuccess }) {
  const { items } = useSelector((state) => state.inventory);
  const { activeProject } = useSelector((state) => state.projects);
  const { activeDepartment } = useSelector((state) => state.departments);

  const [formData, setFormData] = useState(emptyForm);
  const [pendingDeposits, setPendingDeposits] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  const availableItems = items;

  const selectedItem = items.find((i) => (i.id || i._id) === formData.itemId);
  const selectedSubcontractor = SUBCONTRACTORS.find(
    (s) => s.id === Number(formData.subcontractorId)
  );

  useEffect(() => {
    if (open) {
      setFormData(emptyForm);
      setPendingDeposits([]);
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

    if (!formData.subcontractorId) {
      toast.error("Please select a subcontractor");
      return false;
    }

    return true;
  };

  const handleAddToList = () => {
    if (!validateForm()) return;

    const newDeposit = {
      id: Date.now() + Math.random(),
      itemId: formData.itemId,
      itemName: selectedItem?.name || "Unknown",
      itemUnit: selectedItem?.unit || "",
      quantity: Number(formData.quantity),
      subcontractorId: Number(formData.subcontractorId),
      subcontractorName: selectedSubcontractor?.name || "Unknown",
    };

    setPendingDeposits((prev) => [...prev, newDeposit]);
    setFormData(emptyForm);
    toast.success("Deposit added to list");
  };

  const handleRemoveFromList = (id) => {
    setPendingDeposits((prev) => prev.filter((dep) => dep.id !== id));
  };

  const handleSaveAll = async () => {
    if (pendingDeposits.length === 0) {
      toast.error("No deposits to save");
      return;
    }

    if (!activeProject?.id || !activeDepartment?.id) {
      toast.error("Project and Department must be selected");
      return;
    }

    setIsSaving(true);

    try {
      const depositsToSave = pendingDeposits.map((dep) => ({
        itemId: dep.itemId,
        quantity: dep.quantity,
        subcontractorId: dep.subcontractorId,
      }));

      const result = await bulkSubcontractorDeposit(
        depositsToSave,
        activeProject.id,
        activeDepartment.id
      );

      if (result.success) {
        toast.success(result.data.message || `Successfully recorded ${pendingDeposits.length} deposits`);
        setPendingDeposits([]);
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error(result.message || "Failed to record deposits");
      }
    } catch (error) {
      toast.error("Failed to record deposits");
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setPendingDeposits([]);
    setFormData(emptyForm);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Record Subcontractor Deposits</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Form for adding deposits */}
          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="space-y-1">
                <Label className="text-sm">Subcontractor *</Label>
                <Select
                  value={formData.subcontractorId}
                  onValueChange={(value) => handleChange("subcontractorId", value)}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select subcontractor" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBCONTRACTORS.map((sub) => (
                      <SelectItem key={sub.id} value={sub.id.toString()}>
                        {sub.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-sm">Item *</Label>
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
                      return (
                        <SelectItem key={itemId} value={itemId}>
                          {item.name} ({item.unit})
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
                  placeholder="Enter quantity"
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

          {/* Pending deposits table */}
          {pendingDeposits.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Deposits to be recorded ({pendingDeposits.length})
              </Label>
              <ScrollArea className="h-[200px] rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subcontractor</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingDeposits.map((dep) => (
                      <TableRow key={dep.id}>
                        <TableCell>
                          <Badge variant="outline">{dep.subcontractorName}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">{dep.itemName}</TableCell>
                        <TableCell>
                          {dep.quantity} <span className="text-muted-foreground">{dep.itemUnit}</span>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleRemoveFromList(dep.id)}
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

          {pendingDeposits.length === 0 && (
            <div className="text-center py-8 text-muted-foreground border rounded-lg">
              No deposits added yet. Fill in the form above and click "Add to List"
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveAll}
            disabled={pendingDeposits.length === 0 || isSaving}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? "Saving..." : `Record ${pendingDeposits.length} Deposit${pendingDeposits.length !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
