"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { bulkImportInventoryItems, addInventoryItem, updateInventoryItem } from "@/services/inventoryApi";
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

const CATEGORIES = [
  "Construction Materials",
  "Finishing",
  "Plumbing",
  "Electrical",
  "Safety Equipment",
  "Tools",
  "Other",
];

const emptyForm = {
  name: "",
  unit: "PCS",
  currentStock: "",
  minLevel: "",
  category: "",
};

export default function AddItemModal({ open, onClose, editItem, onSuccess }) {
  const { unitOptions } = useSelector((state) => state.inventory);
  const { activeProject } = useSelector((state) => state.projects);
  const { activeDepartment } = useSelector((state) => state.departments);

  const [formData, setFormData] = useState(emptyForm);
  const [pendingItems, setPendingItems] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (open) {
      if (editItem) {
        // Edit mode - single item
        setFormData({
          name: editItem.name,
          unit: editItem.unit,
          currentStock: editItem.currentStock.toString(),
          minLevel: editItem.minLevel.toString(),
          category: editItem.category || "",
        });
        setPendingItems([]);
      } else {
        // Add mode - multiple items
        setFormData(emptyForm);
        setPendingItems([]);
      }
    }
  }, [editItem, open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error("Item name is required");
      return false;
    }
    if (!formData.currentStock || Number(formData.currentStock) < 0) {
      toast.error("Valid stock quantity is required");
      return false;
    }
    return true;
  };

  // Add item to pending list
  const handleAddToList = () => {
    if (!validateForm()) return;

    const newItem = {
      id: Date.now() + Math.random(), // Temporary ID for list
      name: formData.name.trim(),
      unit: formData.unit,
      currentStock: Number(formData.currentStock),
      minLevel: Number(formData.minLevel) || 0,
      category: formData.category || "Other",
    };

    setPendingItems((prev) => [...prev, newItem]);
    setFormData(emptyForm);
    toast.success("Item added to list");
  };

  // Remove item from pending list
  const handleRemoveFromList = (id) => {
    setPendingItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Save all items to database
  const handleSaveAll = async () => {
    if (pendingItems.length === 0) {
      toast.error("No items to save");
      return;
    }

    if (!activeProject?.id || !activeDepartment?.id) {
      toast.error("Project and Department must be selected");
      return;
    }

    setIsSaving(true);

    try {
      const result = await bulkImportInventoryItems(
        pendingItems,
        activeProject.id,
        activeDepartment.id
      );

      if (result.success) {
        toast.success(result.data.message || `Successfully added ${pendingItems.length} items`);
        setPendingItems([]);
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error(result.message || "Failed to save items");
      }
    } catch (error) {
      toast.error("Failed to save items");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle edit mode submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);

    try {
      const itemData = {
        name: formData.name.trim(),
        unit: formData.unit,
        currentStock: Number(formData.currentStock),
        minLevel: Number(formData.minLevel) || 0,
        category: formData.category || "Other",
      };

      const result = await updateInventoryItem(editItem.id || editItem._id, itemData);

      if (result.success) {
        toast.success("Item updated successfully");
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error(result.message || "Failed to update item");
      }
    } catch (error) {
      toast.error("Failed to update item");
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setPendingItems([]);
    setFormData(emptyForm);
    onClose();
  };

  // Edit mode - simple form
  if (editItem) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Item</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Item Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Enter item name"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Select
                  value={formData.unit}
                  onValueChange={(value) => handleChange("unit", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {unitOptions.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => handleChange("category", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="currentStock">Current Stock *</Label>
                <Input
                  id="currentStock"
                  type="number"
                  min="0"
                  value={formData.currentStock}
                  onChange={(e) => handleChange("currentStock", e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="minLevel">Minimum Level</Label>
                <Input
                  id="minLevel"
                  type="number"
                  min="0"
                  value={formData.minLevel}
                  onChange={(e) => handleChange("minLevel", e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Updating..." : "Update"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    );
  }

  // Add mode - multiple items
  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Add New Items</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Form for adding items */}
          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label htmlFor="name" className="text-sm">Item Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="Enter item name"
                  className="h-9"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="unit" className="text-sm">Unit</Label>
                <Select
                  value={formData.unit}
                  onValueChange={(value) => handleChange("unit", value)}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {unitOptions.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="category" className="text-sm">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => handleChange("category", value)}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="currentStock" className="text-sm">Current Stock *</Label>
                <Input
                  id="currentStock"
                  type="number"
                  min="0"
                  value={formData.currentStock}
                  onChange={(e) => handleChange("currentStock", e.target.value)}
                  placeholder="0"
                  className="h-9"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="minLevel" className="text-sm">Min Level</Label>
                <Input
                  id="minLevel"
                  type="number"
                  min="0"
                  value={formData.minLevel}
                  onChange={(e) => handleChange("minLevel", e.target.value)}
                  placeholder="0"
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

          {/* Pending items table */}
          {pendingItems.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">
                  Items to be added ({pendingItems.length})
                </Label>
              </div>
              <ScrollArea className="h-[250px] rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Min Level</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{item.unit}</Badge>
                        </TableCell>
                        <TableCell>{item.currentStock}</TableCell>
                        <TableCell>{item.minLevel}</TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleRemoveFromList(item.id)}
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

          {pendingItems.length === 0 && (
            <div className="text-center py-8 text-muted-foreground border rounded-lg">
              No items added yet. Fill in the form above and click "Add to List"
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveAll}
            disabled={pendingItems.length === 0 || isSaving}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? "Saving..." : `Save ${pendingItems.length} Item${pendingItems.length !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
