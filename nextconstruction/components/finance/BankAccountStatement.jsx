"use client";

import { useSelector } from "react-redux";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Filter, Upload } from "lucide-react";
import { formatCurrency } from "./utils";

const BankAccountStatement = () => {
  const { bankAccounts, bankTransactions } = useSelector((state) => state.finance);

  // Get reconciliation status badge
  const getStatusBadge = (status) => {
    if (status === "Reconciled") {
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Reconciled</Badge>;
    }
    return <Badge className="bg-gray-100 text-gray-600 hover:bg-gray-200">Unreconciled</Badge>;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl sm:text-3xl font-bold">Bank Account Statements</h2>

      {/* Filter Section */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Bank Account:</label>
              <Select defaultValue="main">
                <SelectTrigger className="w-52">
                  <SelectValue placeholder="Select Account" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="main">Main Checking (***1234)</SelectItem>
                  {bankAccounts.map((account) => (
                    <SelectItem key={account.id} value={account.id.toString()}>
                      {account.accountName} ({account.accountNumber})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Start Date:</label>
              <Input type="date" className="w-40" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">End Date:</label>
              <Input type="date" className="w-40" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Status:</label>
              <Select defaultValue="all">
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="reconciled">Reconciled</SelectItem>
                  <SelectItem value="unreconciled">Unreconciled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center justify-between mt-4">
            <Button>
              <Filter className="h-4 w-4 mr-2" />
              Apply Filters
            </Button>
            <Button className="bg-green-600 text-white hover:bg-green-700">
              <Upload className="h-4 w-4 mr-2" />
              Upload Statement
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardContent className="p-0">
          <ScrollArea className="h-[450px]">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 dark:bg-gray-800">
                  <TableHead className="font-semibold">Date</TableHead>
                  <TableHead className="font-semibold">Description</TableHead>
                  <TableHead className="text-right font-semibold">Withdrawal ($)</TableHead>
                  <TableHead className="text-right font-semibold">Deposit ($)</TableHead>
                  <TableHead className="text-right font-semibold">Balance ($)</TableHead>
                  <TableHead className="text-center font-semibold">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bankTransactions.map((txn) => (
                  <TableRow key={txn.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell>{txn.date}</TableCell>
                    <TableCell>{txn.description}</TableCell>
                    <TableCell className="text-right text-red-600">
                      {txn.withdrawal > 0 ? txn.withdrawal.toFixed(2) : "-"}
                    </TableCell>
                    <TableCell className="text-right text-green-600">
                      {txn.deposit > 0 ? txn.deposit.toFixed(2) : "-"}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {txn.balance.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-center">
                      {getStatusBadge(txn.status)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
          {bankTransactions.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No transactions found for the selected filters.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BankAccountStatement;
