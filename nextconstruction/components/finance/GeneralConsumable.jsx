"use client";

import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, Filter, Plus, Package } from "lucide-react";
import { formatCurrency, formatNumber } from "./utils";

const GeneralConsumable = () => {
  const { generalConsumables } = useSelector((state) => state.finance);

  // Calculate totals
  const totalValue = generalConsumables.reduce((acc, item) => acc + item.closing * item.unitPrice, 0);
  const totalItems = generalConsumables.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl sm:text-3xl font-bold">General Consumable Stock</h2>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Stock Entry
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Package className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Total Items</h3>
                <p className="text-2xl font-semibold">{totalItems}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Package className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Total Stock Value</h3>
                <p className="text-2xl font-semibold">{formatCurrency(totalValue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Section */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Item Category:</label>
              <Select defaultValue="all">
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="cement">Cement</SelectItem>
                  <SelectItem value="steel">Steel</SelectItem>
                  <SelectItem value="sand">Sand</SelectItem>
                  <SelectItem value="bricks">Bricks</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Stock Status:</label>
              <Select defaultValue="all">
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="low">Low Stock</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High Stock</SelectItem>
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

      {/* Stock Table */}
      <Card>
        <CardHeader>
          <CardTitle>Stock Details</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[400px]">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 dark:bg-gray-800">
                  <TableHead className="font-semibold">Item</TableHead>
                  <TableHead className="text-right font-semibold">Opening</TableHead>
                  <TableHead className="text-right font-semibold">Received</TableHead>
                  <TableHead className="text-right font-semibold">Issued</TableHead>
                  <TableHead className="text-right font-semibold">Closing</TableHead>
                  <TableHead className="text-right font-semibold">Unit Price ($)</TableHead>
                  <TableHead className="text-right font-semibold">Value ($)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {generalConsumables.map((item) => (
                  <TableRow key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="font-medium">{item.item}</TableCell>
                    <TableCell className="text-right">{formatNumber(item.opening)}</TableCell>
                    <TableCell className="text-right text-green-600">+{formatNumber(item.received)}</TableCell>
                    <TableCell className="text-right text-red-600">-{formatNumber(item.issued)}</TableCell>
                    <TableCell className="text-right font-medium text-blue-600">{formatNumber(item.closing)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                    <TableCell className="text-right font-semibold">{formatCurrency(item.closing * item.unitPrice)}</TableCell>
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

export default GeneralConsumable;
