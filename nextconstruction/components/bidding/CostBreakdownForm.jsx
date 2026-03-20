"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import { updateCostBreakdown } from "@/store/slices/biddingSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "react-toastify";

const costFields = [
  { key: "labor", label: "Labor Cost" },
  { key: "materials", label: "Materials Cost" },
  { key: "equipment", label: "Equipment Cost" },
  { key: "overhead", label: "Overhead Cost" },
  { key: "subcontractor", label: "Subcontractor Cost" },
  { key: "other", label: "Other Costs" },
];

export default function CostBreakdownForm({ initialCosts = {}, onSave }) {
  const dispatch = useDispatch();
  const [costs, setCosts] = useState({
    labor: initialCosts.labor || "",
    materials: initialCosts.materials || "",
    equipment: initialCosts.equipment || "",
    overhead: initialCosts.overhead || "",
    subcontractor: initialCosts.subcontractor || "",
    other: initialCosts.other || "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCosts((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const calculateTotal = () => {
    return Object.values(costs).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const numericCosts = {};
    Object.keys(costs).forEach((key) => {
      numericCosts[key] = parseFloat(costs[key]) || 0;
    });
    
    dispatch(updateCostBreakdown(numericCosts));
    
    if (onSave) {
      onSave(numericCosts);
    }
    
    toast.success("Cost breakdown saved successfully!");
  };

  return (
    <Card className="bg-gray-50 border-0 shadow-inner">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {costFields.map(({ key, label }) => (
              <div key={key} className="space-y-2">
                <Label htmlFor={key} className="text-sm font-medium text-gray-700">
                  {label}
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <Input
                    type="number"
                    id={key}
                    name={key}
                    value={costs[key]}
                    onChange={handleChange}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className="pl-7"
                  />
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-white rounded-lg border">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-gray-700">Total Estimated Cost:</span>
              <span className="text-2xl font-bold text-indigo-600">
                ${calculateTotal().toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
          
          <div className="mt-6">
            <Button
              type="submit"
              className="w-full bg-green-500 hover:bg-green-600"
            >
              Save Cost Breakdown
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
