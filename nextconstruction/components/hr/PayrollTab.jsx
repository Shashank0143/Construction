"use client";

import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  IndianRupee,
  TrendingUp,
  FileText,
  CheckCircle,
  Download,
  Loader2,
} from "lucide-react";
import {
  fetchPayroll,
  generatePayrollAsync,
  markPayrollPaidAsync,
} from "@/store/slices/hrSlice";
import { toast } from "sonner";
import { getStatusBadge, formatINR } from "./utils";

export function PayrollTab() {
  const dispatch = useDispatch();
  const { payroll, payrollLoading, payrollError } = useSelector((state) => state.hr);

  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  // Fetch payroll on mount and when month changes
  useEffect(() => {
    const [year, month] = selectedMonth.split("-");
    dispatch(fetchPayroll({ month: parseInt(month), year: parseInt(year) }));
  }, [dispatch, selectedMonth]);

  const totalPayroll = payroll.reduce((sum, p) => sum + (p.netPay || 0), 0);

  const handleMarkPaid = async (id) => {
    try {
      await dispatch(markPayrollPaidAsync(id)).unwrap();
      toast.success("Marked as paid!");
    } catch (error) {
      toast.error(error || "Failed to mark as paid");
    }
  };

  const handleGeneratePayroll = async () => {
    const [year, month] = selectedMonth.split("-");
    try {
      await dispatch(generatePayrollAsync({ month: parseInt(month), year: parseInt(year) })).unwrap();
      toast.success("Payroll generated successfully!");
    } catch (error) {
      toast.error(error || "Failed to generate payroll");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-indigo-600" />
            Payroll Summary
          </CardTitle>
          <Input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="mt-2 w-48"
          />
        </div>
        <Card className="bg-linear-to-r from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 border-green-200">
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total Payout</p>
            <p className="text-3xl font-extrabold text-green-700 dark:text-green-400">
              {formatINR(totalPayroll)}
            </p>
          </CardContent>
        </Card>
      </CardHeader>
      <CardContent>
        {/* Action Bar */}
        <div className="flex flex-wrap gap-3 mb-4">
          <Button
            className="bg-indigo-600 hover:bg-indigo-700"
            onClick={handleGeneratePayroll}
            disabled={payrollLoading}
          >
            {payrollLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <TrendingUp className="h-4 w-4 mr-2" />
            )}
            Generate Payroll
          </Button>
          <Button
            variant="outline"
            className="bg-gray-800 text-white hover:bg-gray-700"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {payrollLoading && !payroll.length ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          </div>
        ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead className="text-center">Present</TableHead>
              <TableHead className="text-center">Absent</TableHead>
              <TableHead>Net Pay</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payroll.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-gray-500 py-8"
                >
                  No payroll records for this month
                </TableCell>
              </TableRow>
            ) : (
              payroll.map((p) => (
                <TableRow key={p._id || p.id}>
                  <TableCell>
                    <div className="font-semibold">{p.userId?.fullName || p.employeeName}</div>
                    <div className="text-xs text-gray-500">{p.userId?.role || p.role}</div>
                  </TableCell>
                  <TableCell className="text-center">{p.presentDays || p.daysWorked || 0}</TableCell>
                  <TableCell className="text-center">{p.absentDays || 0}</TableCell>
                  <TableCell className="font-bold text-green-700 dark:text-green-400">
                    {formatINR(p.netPay || 0)}
                  </TableCell>
                  <TableCell>{getStatusBadge(p.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm">
                        <FileText className="h-4 w-4 mr-1" />
                        Slip
                      </Button>
                      {p.status !== "Paid" && (
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleMarkPaid(p._id || p.id)}
                          disabled={payrollLoading}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Paid
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        )}
      </CardContent>
    </Card>
  );
}
