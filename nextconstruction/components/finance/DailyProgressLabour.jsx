"use client";

import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, Filter, Plus, Users, Clock, DollarSign } from "lucide-react";
import { formatCurrency, formatNumber } from "./utils";

const DailyProgressLabour = () => {
  const { dailyLabourReports } = useSelector((state) => state.finance);

  // Calculate totals
  const totalWorkers = dailyLabourReports.reduce((acc, r) => acc + r.count, 0);
  const totalHours = dailyLabourReports.reduce((acc, r) => acc + r.hours, 0);
  const totalWages = dailyLabourReports.reduce((acc, r) => acc + r.wages, 0);

  // Get unique dates, projects, categories
  const dates = [...new Set(dailyLabourReports.map((r) => r.date))];
  const projects = [...new Set(dailyLabourReports.map((r) => r.project))];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl sm:text-3xl font-bold">Daily Progress Labour Report</h2>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Report
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Total Workers</h3>
                <p className="text-2xl font-semibold">{formatNumber(totalWorkers)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Clock className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Total Hours</h3>
                <p className="text-2xl font-semibold">{formatNumber(totalHours)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <DollarSign className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Total Wages</h3>
                <p className="text-2xl font-semibold">{formatCurrency(totalWages)}</p>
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
              <label className="text-sm text-muted-foreground">Date:</label>
              <Input type="date" className="w-40" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Project:</label>
              <Select defaultValue="all">
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Projects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Projects</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project} value={project}>
                      {project}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted-foreground">Category:</label>
              <Select defaultValue="all">
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="mason">Mason</SelectItem>
                  <SelectItem value="helper">Helper</SelectItem>
                  <SelectItem value="carpenter">Carpenter</SelectItem>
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
          <CardTitle>Labour Reports</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[400px]">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 dark:bg-gray-800">
                  <TableHead className="font-semibold">Date</TableHead>
                  <TableHead className="font-semibold">Project</TableHead>
                  <TableHead className="font-semibold">Category</TableHead>
                  <TableHead className="text-right font-semibold">Count</TableHead>
                  <TableHead className="text-right font-semibold">Hours</TableHead>
                  <TableHead className="text-right font-semibold">Wages ($)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dailyLabourReports.map((report) => (
                  <TableRow key={report.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell>{report.date}</TableCell>
                    <TableCell>{report.project}</TableCell>
                    <TableCell>{report.category}</TableCell>
                    <TableCell className="text-right">{report.count}</TableCell>
                    <TableCell className="text-right">{report.hours}</TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(report.wages)}</TableCell>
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

export default DailyProgressLabour;
