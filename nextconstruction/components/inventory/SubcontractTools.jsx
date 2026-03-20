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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Plus,
  Search,
  Package,
  Users,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import SubcontractDepositModal from "./SubcontractDepositModal";
import { getSubcontractorStock } from "@/services/inventoryApi";
import { setSubcontractorStock } from "@/store/slices/inventorySlice";

const PAGE_SIZE = 5;

export default function SubcontractTools() {
  const dispatch = useDispatch();
  const { subcontractorStock, items } = useSelector((state) => state.inventory);
  const { activeProject } = useSelector((state) => state.projects);
  const { activeDepartment } = useSelector((state) => state.departments);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showDepositModal, setShowDepositModal] = useState(false);

  const fetchSubcontractorStock = useCallback(async () => {
    if (!activeProject?.id || !activeDepartment?.id) return;
    
    const response = await getSubcontractorStock(activeProject.id, activeDepartment.id);
    if (response.success && response.data) {
      dispatch(setSubcontractorStock(response.data));
    }
  }, [activeProject?.id, activeDepartment?.id, dispatch]);

  useEffect(() => {
    fetchSubcontractorStock();
  }, [fetchSubcontractorStock]);

  const getItemName = (itemId) => {
    const item = items.find((i) => i.id === itemId);
    return item?.name || "Unknown Item";
  };

  const getItemUnit = (itemId) => {
    const item = items.find((i) => i.id === itemId);
    return item?.unit || "";
  };

  const filteredStock = useMemo(() => {
    let filtered = subcontractorStock;

    // Filter by project
    if (activeProject) {
      filtered = filtered.filter(
        (stock) => stock.projectId === activeProject.id
      );
    }

    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (stock) =>
          getItemName(stock.itemId).toLowerCase().includes(searchLower) ||
          stock.subcontractor?.name.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [subcontractorStock, items, activeProject, search]);

  const totalPages = Math.ceil(filteredStock.length / PAGE_SIZE);
  const paginatedStock = filteredStock.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  // Summary
  const totalQuantity = filteredStock.reduce(
    (sum, stock) => sum + (Number(stock.quantity) || 0),
    0
  );
  const uniqueSubcontractors = new Set(
    filteredStock.map((stock) => stock.subcontractor?.id)
  ).size;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalQuantity}</p>
                <p className="text-sm text-muted-foreground">
                  Total Items with Subcontractors
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{uniqueSubcontractors}</p>
                <p className="text-sm text-muted-foreground">
                  Active Subcontractors
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <CardTitle className="text-lg">Subcontractor Stock</CardTitle>
            <Button onClick={() => setShowDepositModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Record Deposit
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by item or subcontractor..."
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
                  <TableHead>Unit</TableHead>
                  <TableHead>Subcontractor</TableHead>
                  <TableHead>Deposited At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedStock.length > 0 ? (
                  paginatedStock.map((stock) => (
                    <TableRow key={stock.id}>
                      <TableCell className="font-medium">
                        {getItemName(stock.itemId)}
                      </TableCell>
                      <TableCell>{stock.quantity}</TableCell>
                      <TableCell>{getItemUnit(stock.itemId)}</TableCell>
                      <TableCell>{stock.subcontractor?.name}</TableCell>
                      <TableCell>
                        {new Date(stock.depositedAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      No subcontractor stock found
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
                {Math.min(page * PAGE_SIZE, filteredStock.length)} of{" "}
                {filteredStock.length} records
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

      {/* Deposit Modal */}
      <SubcontractDepositModal
        open={showDepositModal}
        onClose={() => setShowDepositModal(false)}
        onSuccess={fetchSubcontractorStock}
      />
    </div>
  );
}
