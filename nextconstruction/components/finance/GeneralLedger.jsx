"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, Filter } from "lucide-react";
import { setFilters } from "@/store/slices/financeSlice";

const GeneralLedger = () => {
  const dispatch = useDispatch();
  const { ledgerEntries, filters } = useSelector((state) => state.finance);
  const [localFilters, setLocalFilters] = useState({
    startDate: filters.startDate || "",
    endDate: filters.endDate || "",
    account: filters.account || "all",
  });

  const handleApplyFilters = () => {
    dispatch(setFilters(localFilters));
  };

  const handleExport = () => {
    // Export to Excel functionality
    console.log("Exporting to Excel...");
  };

  // Get unique accounts for filter dropdown
  const uniqueAccounts = [...new Set(ledgerEntries.map((e) => e.account))];

  // Filter entries based on current filters
  const filteredEntries = ledgerEntries.filter((entry) => {
    if (localFilters.account !== "all" && entry.account !== localFilters.account) return false;
    if (localFilters.startDate && entry.date < localFilters.startDate) return false;
    if (localFilters.endDate && entry.date > localFilters.endDate) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl sm:text-3xl font-bold">General Ledger & Accounts</h2>

      {/* Filter Section */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Start Date:</label>
              <Input
                type="date"
                value={localFilters.startDate}
                onChange={(e) => setLocalFilters({ ...localFilters, startDate: e.target.value })}
                className="w-40"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">End Date:</label>
              <Input
                type="date"
                value={localFilters.endDate}
                onChange={(e) => setLocalFilters({ ...localFilters, endDate: e.target.value })}
                className="w-40"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Account:</label>
              <Select
                value={localFilters.account}
                onValueChange={(value) => setLocalFilters({ ...localFilters, account: value })}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Accounts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Accounts</SelectItem>
                  {uniqueAccounts.map((account) => (
                    <SelectItem key={account} value={account}>
                      {account}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleApplyFilters}>
              <Filter className="h-4 w-4 mr-2" />
              Apply Filters
            </Button>
            <Button variant="outline" className="ml-auto bg-green-600 text-white hover:bg-green-700" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export to Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardContent className="p-0">
          <ScrollArea className="h-[500px]">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 dark:bg-gray-800">
                  <TableHead className="font-semibold">Date</TableHead>
                  <TableHead className="font-semibold">Account</TableHead>
                  <TableHead className="font-semibold">Description</TableHead>
                  <TableHead className="text-right font-semibold">Debit ($)</TableHead>
                  <TableHead className="text-right font-semibold">Credit ($)</TableHead>
                  <TableHead className="text-right font-semibold">Balance ($)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEntries.map((entry) => (
                  <TableRow key={entry.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell>{entry.date}</TableCell>
                    <TableCell>{entry.account}</TableCell>
                    <TableCell>{entry.description}</TableCell>
                    <TableCell className="text-right">
                      {entry.debit > 0 ? entry.debit.toFixed(2) : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      {entry.credit > 0 ? entry.credit.toFixed(2) : "-"}
                    </TableCell>
                    <TableCell className="text-right font-medium">{entry.balance.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
          {filteredEntries.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No ledger entries found for the selected filters.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GeneralLedger;
