"use client";

import { useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { releaseRetention } from "@/store/slices/salesSlice";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Search,
  Lock,
  Unlock,
  DollarSign,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

const PAGE_SIZE = 5;

export default function RetentionManagement() {
  const dispatch = useDispatch();
  const { retentions, invoices } = useSelector((state) => state.sales);
  const { activeProject } = useSelector((state) => state.projects);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const getInvoiceDetails = (invoiceId) => {
    return invoices.find((inv) => inv.id === invoiceId);
  };

  const filteredRetentions = useMemo(() => {
    let filtered = retentions;

    // Filter by project
    if (activeProject) {
      filtered = filtered.filter((ret) => ret.projectId === activeProject.id);
    }

    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter((ret) => {
        const invoice = getInvoiceDetails(ret.invoiceId);
        return (
          invoice?.invoiceNumber.toLowerCase().includes(searchLower) ||
          invoice?.customerName.toLowerCase().includes(searchLower)
        );
      });
    }

    return filtered;
  }, [retentions, invoices, activeProject, search]);

  const totalPages = Math.ceil(filteredRetentions.length / PAGE_SIZE);
  const paginatedRetentions = filteredRetentions.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleRelease = (id) => {
    dispatch(releaseRetention(id));
    toast.success("Retention released successfully");
  };

  // Summary
  const totalHeld = filteredRetentions
    .filter((r) => r.status === "Held")
    .reduce((sum, r) => sum + r.amount, 0);
  const totalReleased = filteredRetentions
    .filter((r) => r.status === "Released")
    .reduce((sum, r) => sum + r.amount, 0);
  const heldCount = filteredRetentions.filter((r) => r.status === "Held").length;
  const releasedCount = filteredRetentions.filter(
    (r) => r.status === "Released"
  ).length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Lock className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-lg font-bold">{formatCurrency(totalHeld)}</p>
                <p className="text-sm text-muted-foreground">Total Held</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Unlock className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-lg font-bold">
                  {formatCurrency(totalReleased)}
                </p>
                <p className="text-sm text-muted-foreground">Total Released</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{heldCount}</p>
                <p className="text-sm text-muted-foreground">
                  Pending Release
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{releasedCount}</p>
                <p className="text-sm text-muted-foreground">Released</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Retention Table */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Retention Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search retentions..."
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
                  <TableHead>Invoice</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Release Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedRetentions.length > 0 ? (
                  paginatedRetentions.map((retention) => {
                    const invoice = getInvoiceDetails(retention.invoiceId);
                    return (
                      <TableRow key={retention.id}>
                        <TableCell className="font-medium">
                          {invoice?.invoiceNumber || "-"}
                        </TableCell>
                        <TableCell>{invoice?.customerName || "-"}</TableCell>
                        <TableCell>{retention.retentionRate}%</TableCell>
                        <TableCell>
                          {formatCurrency(retention.amount)}
                        </TableCell>
                        <TableCell>
                          {retention.status === "Held" ? (
                            <Badge className="bg-orange-100 text-orange-800">
                              Held
                            </Badge>
                          ) : (
                            <Badge className="bg-green-100 text-green-800">
                              Released
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {retention.releaseDate
                            ? new Date(
                                retention.releaseDate
                              ).toLocaleDateString()
                            : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          {retention.status === "Held" && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <Unlock className="h-4 w-4 mr-2" />
                                  Release
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Release Retention
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to release{" "}
                                    {formatCurrency(retention.amount)} retention
                                    for {invoice?.customerName}? This action
                                    cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleRelease(retention.id)}
                                  >
                                    Release
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      No retention records found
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
                {Math.min(page * PAGE_SIZE, filteredRetentions.length)} of{" "}
                {filteredRetentions.length} records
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

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>About Retention</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">
                What is Retention?
              </h4>
              <p className="text-sm text-blue-700">
                Retention is a percentage of the contract value held back by the
                client until the project is completed satisfactorily. It ensures
                quality work and timely completion.
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">
                Release Conditions
              </h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Project completion and handover</li>
                <li>• Defect liability period completion</li>
                <li>• All snag points resolved</li>
                <li>• Final inspection approved</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
