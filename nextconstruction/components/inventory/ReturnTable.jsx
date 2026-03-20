"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Plus,
  Search,
  PackageCheck,
  Download,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
} from "lucide-react";
import ReturnModal from "./ReturnModal";
import EditReturnModal from "./EditReturnModal";
import { getIssueHistory, getIssuedItems, getInventoryItems, deleteReturn } from "@/services/inventoryApi";
import { setReturns, setIssues, setItems } from "@/store/slices/inventorySlice";
import { toast } from "sonner";

const PAGE_SIZE = 5;

export default function ReturnTable() {
  const dispatch = useDispatch();
  const { returns, issues, items } = useSelector((state) => state.inventory);
  const { activeProject } = useSelector((state) => state.projects);
  const { activeDepartment } = useSelector((state) => state.departments);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [editingReturn, setEditingReturn] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, returnRecord: null });

  const fetchReturns = useCallback(async () => {
    const projectId = activeProject?.id || activeProject?._id;
    const departmentId = activeDepartment?.id || activeDepartment?._id;
    
    if (!projectId || !departmentId) return;
    
    // Fetch issues, returns, and items
    const [historyResponse, issuesResponse, itemsResponse] = await Promise.all([
      getIssueHistory(projectId, departmentId),
      getIssuedItems(projectId, departmentId),
      getInventoryItems(projectId, departmentId)
    ]);
    
    console.log('Issues response:', issuesResponse.data); // Debug log
    
    if (historyResponse.success && historyResponse.data) {
      dispatch(setReturns(historyResponse.data.returns || []));
    }
    
    // Prefer issues from getIssuedItems as it has better data
    if (issuesResponse.success && issuesResponse.data) {
      dispatch(setIssues(issuesResponse.data));
    } else if (historyResponse.success && historyResponse.data?.issues) {
      dispatch(setIssues(historyResponse.data.issues));
    }
    
    if (itemsResponse.success && itemsResponse.data) {
      dispatch(setItems(itemsResponse.data));
    }
  }, [activeProject, activeDepartment, dispatch]);

  useEffect(() => {
    fetchReturns();
  }, [fetchReturns]);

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

  const getIssueDetails = (issueId) => {
    return issues.find((i) => i.id === issueId);
  };

  const filteredReturns = useMemo(() => {
    let filtered = returns;

    // Filter by project (through issue)
    if (activeProject) {
      filtered = filtered.filter((ret) => {
        const issue = getIssueDetails(ret.issueId);
        return issue?.projectId === activeProject.id;
      });
    }

    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (ret) =>
          getItemName(ret.itemId).toLowerCase().includes(searchLower) ||
          ret.returnedBy?.name.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [returns, issues, items, activeProject, search]);

  const totalPages = Math.ceil(filteredReturns.length / PAGE_SIZE);
  const paginatedReturns = filteredReturns.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const getConditionBadge = (condition) => {
    switch (condition) {
      case "Good":
        return <Badge className="bg-green-100 text-green-800">Good</Badge>;
      case "Damaged":
        return <Badge className="bg-red-100 text-red-800">Damaged</Badge>;
      case "Partial":
        return <Badge className="bg-yellow-100 text-yellow-800">Partial</Badge>;
      default:
        return <Badge variant="outline">{condition}</Badge>;
    }
  };

  // Summary
  const totalReturned = filteredReturns.reduce(
    (sum, ret) => sum + ret.quantity,
    0
  );
  const goodCondition = filteredReturns.filter(
    (ret) => ret.condition === "Good"
  ).length;
  const damagedCondition = filteredReturns.filter(
    (ret) => ret.condition === "Damaged"
  ).length;

  const handleExport = () => {
    // Simple CSV export
    const headers = [
      "Item",
      "Quantity",
      "Returned By",
      "Received By",
      "Condition",
      "Date",
    ];
    const rows = filteredReturns.map((ret) => [
      getItemName(ret.itemId),
      ret.quantity,
      ret.returnedBy?.name || "",
      ret.receivedBy?.name || "",
      ret.condition,
      new Date(ret.createdAt).toLocaleDateString(),
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "returns_export.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleEdit = (ret) => {
    setEditingReturn(ret);
  };

  const handleDeleteClick = (ret) => {
    setDeleteConfirm({ open: true, returnRecord: ret });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.returnRecord) return;
    
    const returnId = deleteConfirm.returnRecord._id || deleteConfirm.returnRecord.id;
    const result = await deleteReturn(returnId);
    
    if (result.success) {
      toast.success("Return deleted successfully");
      fetchReturns();
    } else {
      toast.error(result.message || "Failed to delete return");
    }
    
    setDeleteConfirm({ open: false, returnRecord: null });
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <PackageCheck className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalReturned}</p>
                <p className="text-sm text-muted-foreground">Total Returned</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <PackageCheck className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{goodCondition}</p>
                <p className="text-sm text-muted-foreground">Good Condition</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-100 rounded-lg">
                <PackageCheck className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{damagedCondition}</p>
                <p className="text-sm text-muted-foreground">Damaged</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <CardTitle className="text-lg">Return History</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button onClick={() => setShowReturnModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Record Return
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search returns..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Returned By</TableHead>
                  <TableHead>Received By</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedReturns.length > 0 ? (
                  paginatedReturns.map((ret) => (
                    <TableRow key={ret._id || ret.id}>
                      <TableCell className="font-medium">
                        {getItemName(ret.itemId)}
                      </TableCell>
                      <TableCell>{ret.quantity}</TableCell>
                      <TableCell>
                        <div>
                          <p>{ret.returnedBy?.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {ret.returnedBy?.role}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{ret.receivedBy?.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {ret.receivedBy?.role}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{getConditionBadge(ret.condition)}</TableCell>
                      <TableCell>
                        {new Date(ret.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEdit(ret)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-600"
                            onClick={() => handleDeleteClick(ret)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      No returns found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Showing {(page - 1) * PAGE_SIZE + 1} to{" "}
                {Math.min(page * PAGE_SIZE, filteredReturns.length)} of{" "}
                {filteredReturns.length} returns
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Return Modal */}
      <ReturnModal
        open={showReturnModal}
        onClose={() => setShowReturnModal(false)}
        onSuccess={fetchReturns}
      />

      {/* Edit Return Modal */}
      <EditReturnModal
        open={!!editingReturn}
        onClose={() => setEditingReturn(null)}
        returnRecord={editingReturn}
        onSuccess={fetchReturns}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={deleteConfirm.open} onOpenChange={(open) => !open && setDeleteConfirm({ open: false, returnRecord: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Return Record</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this return record? This will revert the stock changes and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-red-500 hover:bg-red-600">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
