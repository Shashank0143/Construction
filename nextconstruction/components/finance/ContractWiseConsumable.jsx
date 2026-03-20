"use client";

import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, Filter } from "lucide-react";
import { formatNumber } from "./utils";

const ContractWiseConsumable = () => {
  const { contractConsumables } = useSelector((state) => state.finance);

  // Get unique contracts
  const contracts = [...new Set(contractConsumables.map((c) => c.contract))];

  // Calculate totals per contract
  const contractSummary = contracts.map((contract) => {
    const items = contractConsumables.filter((c) => c.contract === contract);
    return {
      contract,
      totalIssued: items.reduce((acc, i) => acc + i.issued, 0),
      totalConsumed: items.reduce((acc, i) => acc + i.consumed, 0),
      totalBalance: items.reduce((acc, i) => acc + i.balance, 0),
    };
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl sm:text-3xl font-bold">Contract Wise Consumable Stock</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {contractSummary.map((summary) => (
          <Card key={summary.contract}>
            <CardContent className="p-5">
              <h3 className="font-semibold text-sm text-muted-foreground">{summary.contract}</h3>
              <div className="mt-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Issued:</span>
                  <span className="font-medium">{formatNumber(summary.totalIssued)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Consumed:</span>
                  <span className="font-medium">{formatNumber(summary.totalConsumed)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Balance:</span>
                  <span className="font-medium text-blue-600">{formatNumber(summary.totalBalance)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter Section */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Contract:</label>
              <Select defaultValue="all">
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Contracts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Contracts</SelectItem>
                  {contracts.map((contract) => (
                    <SelectItem key={contract} value={contract}>
                      {contract}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Item:</label>
              <Select defaultValue="all">
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Items" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Items</SelectItem>
                  <SelectItem value="cement">Cement Bags</SelectItem>
                  <SelectItem value="steel">Steel Rods</SelectItem>
                  <SelectItem value="bricks">Bricks</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button>
              <Filter className="h-4 w-4 mr-2" />
              Apply Filters
            </Button>
            <Button variant="outline" className="ml-auto bg-green-600 text-white hover:bg-green-700">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Stock Details</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[400px]">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 dark:bg-gray-800">
                  <TableHead className="font-semibold">Contract</TableHead>
                  <TableHead className="font-semibold">Item</TableHead>
                  <TableHead className="text-right font-semibold">Issued</TableHead>
                  <TableHead className="text-right font-semibold">Returned</TableHead>
                  <TableHead className="text-right font-semibold">Consumed</TableHead>
                  <TableHead className="text-right font-semibold">Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contractConsumables.map((item) => (
                  <TableRow key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="font-medium">{item.contract}</TableCell>
                    <TableCell>{item.item}</TableCell>
                    <TableCell className="text-right">{formatNumber(item.issued)}</TableCell>
                    <TableCell className="text-right">{formatNumber(item.returned)}</TableCell>
                    <TableCell className="text-right">{formatNumber(item.consumed)}</TableCell>
                    <TableCell className="text-right font-medium text-blue-600">{formatNumber(item.balance)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractWiseConsumable;
