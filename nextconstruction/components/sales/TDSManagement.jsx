"use client";

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateTdsRate } from "@/store/slices/salesSlice";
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
import { DollarSign, Check, Clock, AlertTriangle, Edit2, Save, X } from "lucide-react";
import { toast } from "sonner";

export default function TDSManagement() {
  const dispatch = useDispatch();
  const { tdsConfig } = useSelector((state) => state.sales);

  const [isEditing, setIsEditing] = useState(false);
  const [editedRates, setEditedRates] = useState([]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleEdit = () => {
    setEditedRates([...tdsConfig.rates]);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedRates([]);
  };

  const handleRateChange = (index, newRate) => {
    const updated = [...editedRates];
    updated[index] = { ...updated[index], rate: Number(newRate) };
    setEditedRates(updated);
  };

  const handleSave = () => {
    editedRates.forEach((rate, index) => {
      if (rate.rate !== tdsConfig.rates[index].rate) {
        dispatch(updateTdsRate({ index, rate: rate.rate }));
      }
    });
    setIsEditing(false);
    toast.success("TDS rates updated successfully");
  };

  const { compliance } = tdsConfig;
  const rates = isEditing ? editedRates : tdsConfig.rates;

  return (
    <div className="space-y-6">
      {/* Compliance Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-lg font-bold">
                  {formatCurrency(compliance.totalDeducted)}
                </p>
                <p className="text-sm text-muted-foreground">Total Deducted</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-lg font-bold">
                  {formatCurrency(compliance.totalDeposited)}
                </p>
                <p className="text-sm text-muted-foreground">Total Deposited</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-lg font-bold">
                  {formatCurrency(compliance.pendingDeposit)}
                </p>
                <p className="text-sm text-muted-foreground">Pending Deposit</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-lg font-bold">{compliance.nextDueDate}</p>
                <p className="text-sm text-muted-foreground">Next Due Date</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* TDS Rate Configuration */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>TDS Rate Configuration</CardTitle>
            {!isEditing ? (
              <Button variant="outline" onClick={handleEdit}>
                <Edit2 className="h-4 w-4 mr-2" />
                Edit Rates
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleCancel}>
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Section</TableHead>
                  <TableHead>Recipient Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Threshold (₹)</TableHead>
                  <TableHead className="text-center">Rate (%)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rates.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium text-indigo-600">
                      {item.section}
                    </TableCell>
                    <TableCell>{item.type}</TableCell>
                    <TableCell>{item.description}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(item.threshold)}
                    </TableCell>
                    <TableCell className="text-center">
                      {isEditing ? (
                        <Input
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          value={item.rate}
                          onChange={(e) =>
                            handleRateChange(index, e.target.value)
                          }
                          className="w-20 mx-auto text-center"
                        />
                      ) : (
                        <span className="font-medium">{item.rate}%</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>TDS Compliance Guidelines</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">
                Payment Deadlines
              </h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• TDS must be deposited by 7th of the following month</li>
                <li>• For March, deadline is 30th April</li>
                <li>• Late payment attracts 1.5% interest per month</li>
              </ul>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">
                Filing Requirements
              </h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Quarterly TDS returns (Form 26Q)</li>
                <li>• Issue TDS certificates (Form 16A) within 15 days</li>
                <li>• Annual returns by May 31st</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
