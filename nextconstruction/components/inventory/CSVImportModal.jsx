"use client";

import { useState, useRef } from "react";
import { useSelector } from "react-redux";
import { bulkImportInventoryItems } from "@/services/inventoryApi";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Upload, FileText, AlertCircle, CheckCircle2, Download, X } from "lucide-react";

const REQUIRED_COLUMNS = ["name", "unit", "currentStock"];
const OPTIONAL_COLUMNS = ["minLevel", "category"];
const ALL_COLUMNS = [...REQUIRED_COLUMNS, ...OPTIONAL_COLUMNS];

const SAMPLE_CSV = `name,unit,currentStock,minLevel,category
Cement Bags,BAG,100,20,Construction Materials
Steel Rods 10mm,KG,500,100,Construction Materials
Paint White,LTR,50,10,Finishing
PVC Pipes 4inch,PCS,200,50,Plumbing
Electrical Wire,MTR,1000,200,Electrical`;

export default function CSVImportModal({ open, onClose, onImportSuccess }) {
  const { activeProject } = useSelector((state) => state.projects);
  const { activeDepartment } = useSelector((state) => state.departments);
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [parsedData, setParsedData] = useState([]);
  const [errors, setErrors] = useState([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importComplete, setImportComplete] = useState(false);

  const resetState = () => {
    setFile(null);
    setParsedData([]);
    setErrors([]);
    setIsImporting(false);
    setImportComplete(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const parseCSV = (text) => {
    const lines = text.trim().split("\n");
    if (lines.length < 2) {
      return { data: [], errors: ["CSV file must have a header row and at least one data row"] };
    }

    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const missingRequired = REQUIRED_COLUMNS.filter((col) => !headers.includes(col.toLowerCase()));

    if (missingRequired.length > 0) {
      return {
        data: [],
        errors: [`Missing required columns: ${missingRequired.join(", ")}`],
      };
    }

    const data = [];
    const parseErrors = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim());
      
      if (values.length !== headers.length) {
        parseErrors.push(`Row ${i}: Column count mismatch`);
        continue;
      }

      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index];
      });

      // Validate required fields
      if (!row.name) {
        parseErrors.push(`Row ${i}: Name is required`);
        continue;
      }

      if (!row.unit) {
        parseErrors.push(`Row ${i}: Unit is required`);
        continue;
      }

      const currentStock = Number(row.currentstock || row.currentStock);
      if (isNaN(currentStock) || currentStock < 0) {
        parseErrors.push(`Row ${i}: Invalid currentStock value`);
        continue;
      }

      const minLevel = Number(row.minlevel || row.minLevel || 0);

      data.push({
        name: row.name,
        unit: row.unit.toUpperCase(),
        currentStock: currentStock,
        minLevel: isNaN(minLevel) ? 0 : minLevel,
        category: row.category || "Other",
        isValid: true,
      });
    }

    return { data, errors: parseErrors };
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith(".csv")) {
      toast.error("Please select a CSV file");
      return;
    }

    setFile(selectedFile);
    setImportComplete(false);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      const { data, errors } = parseCSV(text);
      setParsedData(data);
      setErrors(errors);
    };
    reader.readAsText(selectedFile);
  };

  const handleImport = async () => {
    if (parsedData.length === 0) {
      toast.error("No valid data to import");
      return;
    }

    if (!activeProject?.id || !activeDepartment?.id) {
      toast.error("Project and Department must be selected");
      return;
    }

    setIsImporting(true);

    try {
      const result = await bulkImportInventoryItems(
        parsedData,
        activeProject.id,
        activeDepartment.id
      );

      if (result.success) {
        toast.success(result.data.message || `Successfully imported ${parsedData.length} items`);
        setImportComplete(true);
        // Callback to refresh the inventory list
        if (onImportSuccess) {
          onImportSuccess();
        }
      } else {
        toast.error(result.message || "Failed to import items");
      }
    } catch (error) {
      toast.error("Failed to import items");
    } finally {
      setIsImporting(false);
    }
  };

  const downloadSampleCSV = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventory_sample.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Import Inventory from CSV
          </DialogTitle>
          <DialogDescription>
            Upload a CSV file to bulk import inventory items
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Instructions */}
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <p className="text-sm font-medium">CSV Format Requirements:</p>
            <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
              <li>Required columns: <code className="bg-background px-1 rounded">name, unit, currentStock</code></li>
              <li>Optional columns: <code className="bg-background px-1 rounded">minLevel, category</code></li>
              <li>First row must be the header row</li>
            </ul>
            <Button variant="outline" size="sm" onClick={downloadSampleCSV} className="mt-2">
              <Download className="h-4 w-4 mr-2" />
              Download Sample CSV
            </Button>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="csvFile">Select CSV File</Label>
            <div className="flex gap-2">
              <Input
                id="csvFile"
                type="file"
                accept=".csv"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="flex-1"
              />
              {file && (
                <Button variant="ghost" size="icon" onClick={resetState}>
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            {file && (
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <FileText className="h-4 w-4" />
                {file.name}
              </p>
            )}
          </div>

          {/* Errors */}
          {errors.length > 0 && (
            <div className="bg-destructive/10 border border-destructive/20 p-3 rounded-lg">
              <p className="text-sm font-medium text-destructive flex items-center gap-2 mb-2">
                <AlertCircle className="h-4 w-4" />
                Validation Errors ({errors.length})
              </p>
              <ScrollArea className="max-h-[100px]">
                <ul className="text-sm text-destructive list-disc list-inside space-y-1">
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </ScrollArea>
            </div>
          )}

          {/* Preview */}
          {parsedData.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                Preview ({parsedData.length} items ready to import)
              </p>
              <ScrollArea className="h-[200px] rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Min Level</TableHead>
                      <TableHead>Category</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedData.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{item.unit}</Badge>
                        </TableCell>
                        <TableCell>{item.currentStock}</TableCell>
                        <TableCell>{item.minLevel}</TableCell>
                        <TableCell>{item.category}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </div>
          )}

          {/* Import Complete Message */}
          {importComplete && (
            <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
              <p className="text-sm text-green-700 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Import completed successfully! You can close this dialog or import more items.
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClose}>
            {importComplete ? "Close" : "Cancel"}
          </Button>
          <Button
            onClick={handleImport}
            disabled={parsedData.length === 0 || isImporting}
          >
            {isImporting ? "Importing..." : `Import ${parsedData.length} Items`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
