"use client";

import { useSelector } from "react-redux";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, Filter } from "lucide-react";
import { calculateBudgetSummary, formatCurrency, getVarianceColor } from "./utils";

const BudgetingForecasting = () => {
  const { budgetItems } = useSelector((state) => state.finance);

  // Calculate summary
  const summary = calculateBudgetSummary(budgetItems);

  // Add variance to budget items
  const budgetWithVariance = budgetItems.map((item) => ({
    ...item,
    variance: item.budget - item.actual,
  }));

  return (
    <div className="space-y-6">
      <h2 className="text-2xl sm:text-3xl font-bold">Budgeting & Forecasting</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-5">
            <h3 className="text-sm font-medium text-muted-foreground">Total Budget</h3>
            <p className="text-3xl font-semibold mt-2">{formatCurrency(summary.totalBudget)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <h3 className="text-sm font-medium text-muted-foreground">Total Actual Spent</h3>
            <p className="text-3xl font-semibold mt-2">{formatCurrency(summary.totalActual)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <h3 className="text-sm font-medium text-muted-foreground">Total Variance</h3>
            <p className={`text-3xl font-semibold mt-2 ${getVarianceColor(summary.totalVariance)}`}>
              {formatCurrency(summary.totalVariance)}
              <span className="text-sm ml-2">
                {summary.totalVariance >= 0 ? "(Under Budget)" : "(Over Budget)"}
              </span>
            </p>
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
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Projects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Project Alpha (All)</SelectItem>
                  <SelectItem value="siteA">Site A - Tower 1</SelectItem>
                  <SelectItem value="siteB">Site B - Commercial</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Date Range:</label>
              <Select defaultValue="quarter">
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                  <SelectItem value="total">Project to Date</SelectItem>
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

      {/* Data Table */}
      <Card>
        <CardContent className="p-0">
          <ScrollArea className="h-[400px]">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 dark:bg-gray-800">
                  <TableHead className="font-semibold">Category</TableHead>
                  <TableHead className="text-right font-semibold">Budgeted ($)</TableHead>
                  <TableHead className="text-right font-semibold">Actual ($)</TableHead>
                  <TableHead className="text-right font-semibold">Variance ($)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {budgetWithVariance.map((item) => (
                  <TableRow key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="font-medium">{item.category}</TableCell>
                    <TableCell className="text-right">{item.budget.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{item.actual.toFixed(2)}</TableCell>
                    <TableCell className={`text-right font-medium ${getVarianceColor(item.variance)}`}>
                      {item.variance.toFixed(2)}
                    </TableCell>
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

export default BudgetingForecasting;
