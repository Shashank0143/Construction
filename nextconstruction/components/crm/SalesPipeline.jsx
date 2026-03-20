"use client";

import React from "react";
import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const SalesPipeline = () => {
  const pipeline = useSelector((state) => state.crm.pipeline);

  const getProgressColor = (stage) => {
    switch (stage) {
      case "New Leads":
        return "bg-blue-500";
      case "Contacted":
        return "bg-yellow-500";
      case "Proposal Sent":
        return "bg-orange-500";
      case "Closed":
        return "bg-green-500";
      default:
        return "bg-primary";
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Sales Pipeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {pipeline.map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{item.stage}</span>
                <span className="text-muted-foreground">{item.count}</span>
              </div>
              <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${getProgressColor(item.stage)}`}
                  style={{ width: `${Math.min(item.count, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default SalesPipeline;
