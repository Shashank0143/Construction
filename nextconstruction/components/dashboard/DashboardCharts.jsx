"use client";

import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { FaChartLine, FaTasks, FaUsers } from "react-icons/fa";

export default function DashboardCharts() {
  const { revenueData, projectProgress, departmentData } = useSelector(
    (state) => state.dashboard
  );

  const formatCurrency = (value) => {
    return `$${(value / 1000000).toFixed(1)}M`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Revenue Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="bg-white p-6 shadow-xl rounded-2xl border border-gray-200 hover:shadow-2xl transition-shadow duration-300"
      >
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <FaChartLine className="text-indigo-600 mr-3" />
          Revenue vs Expenses
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" stroke="#6b7280" />
            <YAxis stroke="#6b7280" tickFormatter={formatCurrency} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#f9fafb",
                border: "none",
                borderRadius: "8px",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              }}
              formatter={(value) => formatCurrency(value)}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#4f46e5"
              strokeWidth={3}
              dot={{ fill: "#4f46e5", r: 5 }}
              name="Revenue"
            />
            <Line
              type="monotone"
              dataKey="expenses"
              stroke="#f97316"
              strokeWidth={3}
              dot={{ fill: "#f97316", r: 5 }}
              name="Expenses"
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Project Progress Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="bg-white p-6 shadow-xl rounded-2xl border border-gray-200 hover:shadow-2xl transition-shadow duration-300"
      >
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <FaTasks className="text-indigo-600 mr-3" />
          Project Progress
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={projectProgress} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis type="number" domain={[0, 100]} stroke="#6b7280" />
            <YAxis dataKey="name" type="category" stroke="#6b7280" width={120} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#f9fafb",
                border: "none",
                borderRadius: "8px",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              }}
              formatter={(value) => [`${value}%`, "Progress"]}
            />
            <Bar
              dataKey="progress"
              fill="#4f46e5"
              radius={[0, 4, 4, 0]}
              barSize={20}
            />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Department Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="bg-white p-6 shadow-xl rounded-2xl border border-gray-200 hover:shadow-2xl transition-shadow duration-300 lg:col-span-2"
      >
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <FaUsers className="text-indigo-600 mr-3" />
          Team Distribution by Department
        </h3>
        <div className="flex flex-col md:flex-row items-center justify-center gap-8">
          <ResponsiveContainer width="100%" height={300} className="max-w-md">
            <PieChart>
              <Pie
                data={departmentData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {departmentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#f9fafb",
                  border: "none",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-4">
            {departmentData.map((dept, index) => (
              <div key={index} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: dept.fill }}
                />
                <span className="text-sm text-gray-600">
                  {dept.name}: {dept.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
