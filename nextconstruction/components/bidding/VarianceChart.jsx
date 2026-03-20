"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function VarianceChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <Card>
        <CardContent className="py-8">
          <p className="text-gray-500 text-center">No variance data available.</p>
        </CardContent>
      </Card>
    );
  }

  const getBarColor = (value) => {
    return value >= 0 ? "#ef4444" : "#10b981"; // Red for overrun, green for savings
  };

  const formatTooltip = (value) => {
    const formatted = Math.abs(value).toLocaleString();
    return value >= 0 ? `+$${formatted} (Overrun)` : `-$${formatted} (Savings)`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Cost Variance Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200" />
              <XAxis 
                dataKey="name" 
                tick={{ fill: "#6b7280", fontSize: 12 }}
                axisLine={{ stroke: "#e5e7eb" }}
              />
              <YAxis 
                tick={{ fill: "#6b7280", fontSize: 12 }}
                axisLine={{ stroke: "#e5e7eb" }}
                tickFormatter={(value) => {
                  const formatted = Math.abs(value).toLocaleString();
                  return value >= 0 ? `$${formatted}` : `-$${formatted}`;
                }}
                label={{ value: "Variance ($)", angle: -90, position: "insideLeft", fill: "#6b7280" }}
              />
              <Tooltip 
                formatter={(value) => [formatTooltip(value), "Variance"]}
                contentStyle={{ 
                  backgroundColor: "white", 
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                }}
              />
              <Legend 
                payload={[
                  { value: "Cost Overrun", type: "square", color: "#ef4444" },
                  { value: "Cost Savings", type: "square", color: "#10b981" },
                ]}
              />
              <Bar 
                dataKey="variance" 
                name="Variance" 
                radius={[4, 4, 0, 0]}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBarColor(entry.variance)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
