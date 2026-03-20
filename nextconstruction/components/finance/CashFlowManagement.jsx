"use client";

import { useSelector } from "react-redux";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, Filter } from "lucide-react";
import { formatCurrency, calculateCashFlowSummary, getVarianceColor } from "./utils";

const CashFlowManagement = () => {
  const { cashFlow } = useSelector((state) => state.finance);

  // Calculate summary
  const summary = calculateCashFlowSummary(cashFlow);

  const formatAmount = (amount) => {
    const value = formatCurrency(Math.abs(amount));
    return amount < 0 ? `(${value})` : value;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl sm:text-3xl font-bold">Cash Flow Management</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-5">
            <h3 className="text-sm font-medium text-muted-foreground">Starting Cash</h3>
            <p className="text-3xl font-semibold mt-2">{formatCurrency(summary.cashAtStart)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <h3 className="text-sm font-medium text-muted-foreground">Net Cash Flow</h3>
            <p className={`text-3xl font-semibold mt-2 ${getVarianceColor(summary.netCashFlow)}`}>
              {formatAmount(summary.netCashFlow)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <h3 className="text-sm font-medium text-muted-foreground">Ending Cash</h3>
            <p className="text-3xl font-semibold mt-2">{formatCurrency(summary.cashAtEnd)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Section */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Project:</label>
              <Select defaultValue="all">
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Projects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Projects</SelectItem>
                  <SelectItem value="alpha">Project Alpha</SelectItem>
                  <SelectItem value="beta">Project Beta</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Period:</label>
              <Select defaultValue="monthly">
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select Period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">November 2025</SelectItem>
                  <SelectItem value="quarter">Q4 2025</SelectItem>
                  <SelectItem value="year">2025</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button>
              <Filter className="h-4 w-4 mr-2" />
              Apply Filters
            </Button>
            <Button variant="outline" className="ml-auto bg-green-600 text-white hover:bg-green-700">
              <Download className="h-4 w-4 mr-2" />
              Export as PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Cash Flow Statement Table */}
      <Card>
        <CardContent className="p-0">
          <ScrollArea className="h-[500px]">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 dark:bg-gray-800">
                  <TableHead className="font-semibold w-3/4">Description</TableHead>
                  <TableHead className="text-right font-semibold w-1/4">Amount ($)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Operating Activities */}
                <TableRow className="bg-gray-100 dark:bg-gray-700">
                  <TableCell colSpan={2} className="font-semibold">
                    Cash Flow from Operating Activities
                  </TableCell>
                </TableRow>
                {cashFlow.operatingActivities.map((item) => (
                  <TableRow key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="pl-8">{item.description}</TableCell>
                    <TableCell className={`text-right ${item.amount < 0 ? "text-red-600" : ""}`}>
                      {formatAmount(item.amount)}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="border-t-2">
                  <TableCell className="font-semibold text-right">Net Cash from Operating Activities</TableCell>
                  <TableCell className={`text-right font-semibold ${getVarianceColor(summary.netOperating)}`}>
                    {formatAmount(summary.netOperating)}
                  </TableCell>
                </TableRow>

                {/* Investing Activities */}
                <TableRow className="bg-gray-100 dark:bg-gray-700">
                  <TableCell colSpan={2} className="font-semibold">
                    Cash Flow from Investing Activities
                  </TableCell>
                </TableRow>
                {cashFlow.investingActivities.map((item) => (
                  <TableRow key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="pl-8">{item.description}</TableCell>
                    <TableCell className={`text-right ${item.amount < 0 ? "text-red-600" : ""}`}>
                      {formatAmount(item.amount)}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="border-t-2">
                  <TableCell className="font-semibold text-right">Net Cash from Investing Activities</TableCell>
                  <TableCell className={`text-right font-semibold ${getVarianceColor(summary.netInvesting)}`}>
                    {formatAmount(summary.netInvesting)}
                  </TableCell>
                </TableRow>

                {/* Financing Activities */}
                <TableRow className="bg-gray-100 dark:bg-gray-700">
                  <TableCell colSpan={2} className="font-semibold">
                    Cash Flow from Financing Activities
                  </TableCell>
                </TableRow>
                {cashFlow.financingActivities.map((item) => (
                  <TableRow key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="pl-8">{item.description}</TableCell>
                    <TableCell className={`text-right ${item.amount < 0 ? "text-red-600" : ""}`}>
                      {formatAmount(item.amount)}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="border-t-2">
                  <TableCell className="font-semibold text-right">Net Cash from Financing Activities</TableCell>
                  <TableCell className={`text-right font-semibold ${getVarianceColor(summary.netFinancing)}`}>
                    {formatAmount(summary.netFinancing)}
                  </TableCell>
                </TableRow>

                {/* Summary */}
                <TableRow className="bg-blue-50 dark:bg-blue-900">
                  <TableCell className="font-bold">Net Change in Cash</TableCell>
                  <TableCell className={`text-right font-bold ${getVarianceColor(summary.netCashFlow)}`}>
                    {formatAmount(summary.netCashFlow)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

export default CashFlowManagement;
