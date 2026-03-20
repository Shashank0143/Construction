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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  PackageMinus,
  PackageCheck,
  Clock,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
} from "lucide-react";
import IssueModal from "./IssueModal";
import EditIssueModal from "./EditIssueModal";
import { getIssuedItems, getInventoryItems, deleteIssue } from "@/services/inventoryApi";
import { setIssues, setItems } from "@/store/slices/inventorySlice";
import { toast } from "sonner";

const PAGE_SIZE = 5;

export default function IssueTable() {
  const dispatch = useDispatch();
  const { issues, items } = useSelector((state) => state.inventory);
  const { activeProject } = useSelector((state) => state.projects);
  const { activeDepartment } = useSelector((state) => state.departments);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [editingIssue, setEditingIssue] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchIssues = useCallback(async () => {
    const projectId = activeProject?.id || activeProject?._id;
    const departmentId = activeDepartment?.id || activeDepartment?._id;
    
    if (!projectId || !departmentId) return;
    
    // Fetch both issues and items
    const [issuesResponse, itemsResponse] = await Promise.all([
      getIssuedItems(projectId, departmentId),
      getInventoryItems(projectId, departmentId)
    ]);
    
    console.log('Fetched issues:', issuesResponse.data); // Debug log
    
    if (issuesResponse.success && issuesResponse.data) {
      dispatch(setIssues(issuesResponse.data));
    }
    if (itemsResponse.success && itemsResponse.data) {
      dispatch(setItems(itemsResponse.data));
    }
  }, [activeProject, activeDepartment, dispatch]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  const getItemName = (itemId) => {
    // Handle populated item object from API (when itemId is an object with name)
    if (itemId && typeof itemId === 'object') {
      return itemId.name || "Unknown Item";
    }
    // Handle string/ObjectId - lookup from items array
    if (itemId) {
      const itemIdStr = String(itemId);
      const item = items.find((i) => String(i.id || i._id) === itemIdStr);
      return item?.name || "Unknown Item";
    }
    return "Unknown Item";
  };

  // Get issued to name from issue object
  const getIssuedToInfo = (issue) => {
    // Try populated user object first
    if (issue.issuedToUserId && typeof issue.issuedToUserId === 'object') {
      const user = issue.issuedToUserId;
      const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
      if (name) {
        return { name, role: user.role || issue.issuedToRole || '' };
      }
    }
    // Fallback to direct fields on the issue
    const name = issue.issuedToName || issue.issuedTo?.name;
    const role = issue.issuedToRole || issue.issuedTo?.role || '';
    return { name: name || '-', role };
  };

  // Get issue type
  const getIssueType = (issue) => {
    return issue.issueType || issue.type || 'Internal';
  };

  // Get issue date
  const getIssueDate = (issue) => {
    const date = issue.issuedAt || issue.createdAt;
    return date ? new Date(date).toLocaleDateString() : '-';
  };

  const filteredIssues = useMemo(() => {
    let filtered = issues;

    // Filter by project - compare as strings to handle ObjectId
    if (activeProject) {
      const projectIdStr = String(activeProject.id || activeProject._id);
      filtered = filtered.filter(
        (issue) => String(issue.projectId) === projectIdStr
      );
    }

    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter((issue) => {
        const itemName = getItemName(issue.itemId).toLowerCase();
        const issuedTo = getIssuedToInfo(issue);
        return (
          itemName.includes(searchLower) ||
          issuedTo.name.toLowerCase().includes(searchLower)
        );
      });
    }

    // Filter by status
    if (statusFilter && statusFilter !== "all") {
      filtered = filtered.filter((issue) => issue.status === statusFilter);
    }

    return filtered;
  }, [issues, items, activeProject, search, statusFilter]);

  const totalPages = Math.ceil(filteredIssues.length / PAGE_SIZE);
  const paginatedIssues = filteredIssues.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case "Pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
        );
      case "Partial Return":
        return (
          <Badge className="bg-blue-100 text-blue-800">Partial Return</Badge>
        );
      case "Returned":
        return (
          <Badge className="bg-green-100 text-green-800">Returned</Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const handleEditClick = (issue) => {
    setEditingIssue(issue);
  };

  const handleDeleteClick = (issue) => {
    setDeleteConfirm(issue);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;
    
    setIsDeleting(true);
    try {
      const issueId = deleteConfirm._id || deleteConfirm.id;
      const result = await deleteIssue(issueId);
      
      if (result.success) {
        toast.success("Issue deleted successfully");
        fetchIssues();
      } else {
        toast.error(result.message || "Failed to delete issue");
      }
    } catch (error) {
      toast.error("Failed to delete issue");
    } finally {
      setIsDeleting(false);
      setDeleteConfirm(null);
    }
  };

  // Summary cards
  const totalIssued = filteredIssues.reduce(
    (sum, issue) => sum + issue.quantity,
    0
  );
  const pendingReturns = filteredIssues.filter(
    (issue) => issue.status === "Pending"
  ).length;
  const partialReturns = filteredIssues.filter(
    (issue) => issue.status === "Partial Return"
  ).length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <PackageMinus className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalIssued}</p>
                <p className="text-sm text-muted-foreground">Total Issued</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingReturns}</p>
                <p className="text-sm text-muted-foreground">Pending Returns</p>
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
                <p className="text-2xl font-bold">{partialReturns}</p>
                <p className="text-sm text-muted-foreground">Partial Returns</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <CardTitle className="text-lg">Issue History</CardTitle>
            <Button onClick={() => setShowIssueModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Issue Item
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by item or recipient..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Partial Return">Partial Return</SelectItem>
                <SelectItem value="Returned">Returned</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Returned</TableHead>
                  <TableHead>Issued To</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedIssues.length > 0 ? (
                  paginatedIssues.map((issue) => {
                    const issuedTo = getIssuedToInfo(issue);
                    return (
                      <TableRow key={issue._id || issue.id}>
                        <TableCell className="font-medium">
                          {getItemName(issue.itemId)}
                        </TableCell>
                        <TableCell>{issue.quantity}</TableCell>
                        <TableCell>{issue.returnedQuantity || 0}</TableCell>
                        <TableCell>
                          <div>
                            <p>{issuedTo.name}</p>
                            {issuedTo.role && (
                              <p className="text-xs text-muted-foreground">
                                {issuedTo.role}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{getIssueType(issue)}</Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(issue.status)}</TableCell>
                        <TableCell>{getIssueDate(issue)}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleEditClick(issue)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-500 hover:text-red-700"
                              onClick={() => handleDeleteClick(issue)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      No issues found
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
                {Math.min(page * PAGE_SIZE, filteredIssues.length)} of{" "}
                {filteredIssues.length} issues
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

      {/* Issue Modal */}
      <IssueModal
        open={showIssueModal}
        onClose={() => setShowIssueModal(false)}
        onSuccess={fetchIssues}
      />

      {/* Edit Issue Modal */}
      <EditIssueModal
        open={!!editingIssue}
        onClose={() => setEditingIssue(null)}
        issue={editingIssue}
        onSuccess={fetchIssues}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Issue</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this issue? This will restore the stock back to inventory.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
