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
  AreaChart,
  Area,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  FaChartLine,
  FaChartBar,
  FaChartPie,
  FaDownload,
  FaFilePdf,
  FaFileExcel,
} from "react-icons/fa";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";

export default function ReportsPage() {
  const { stats, revenueData, projectProgress, departmentData } = useSelector(
    (state) => state.dashboard
  );
  const { projects, activeProject } = useSelector((state) => state.projects);
  const { invoices } = useSelector((state) => state.invoices);

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  const formatCurrency = (value) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    }
    return `$${(value / 1000).toFixed(0)}K`;
  };

  // Calculate budget utilization data
  const budgetData = [
    { name: "Allocated", value: stats.totalBudget, fill: "#4f46e5" },
    { name: "Spent", value: stats.totalSpent, fill: "#22c55e" },
    { name: "Remaining", value: stats.totalBudget - stats.totalSpent, fill: "#f97316" },
  ];

  // Invoice status data
  const invoiceStatusData = [
    {
      name: "Paid",
      value: invoices.filter((i) => i.status === "Paid").length,
      fill: "#22c55e",
    },
    {
      name: "Pending",
      value: invoices.filter((i) => i.status === "Pending").length,
      fill: "#f59e0b",
    },
    {
      name: "Overdue",
      value: invoices.filter((i) => i.status === "Overdue").length,
      fill: "#ef4444",
    },
  ];

  // Project status data
  const projectStatusData = [
    {
      name: "On Track",
      value: projects.filter((p) => p.status === "On Track").length,
      fill: "#22c55e",
    },
    {
      name: "Delayed",
      value: projects.filter((p) => p.status === "Delayed").length,
      fill: "#f59e0b",
    },
    {
      name: "Critical",
      value: projects.filter((p) => p.status === "Critical").length,
      fill: "#ef4444",
    },
  ];

  // Monthly spending trend
  const monthlySpending = [
    { month: "Jan", budget: 15000000, actual: 12500000 },
    { month: "Feb", budget: 18000000, actual: 16200000 },
    { month: "Mar", budget: 22000000, actual: 19800000 },
    { month: "Apr", budget: 25000000, actual: 24100000 },
    { month: "May", budget: 28000000, actual: 26500000 },
    { month: "Jun", budget: 32000000, actual: 30200000 },
  ];

  return (
    <MainLayout>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900">Reports</h1>
            <p className="text-gray-600 mt-2">
              Analytics and insights for your projects
            </p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors">
              <FaFilePdf /> Export PDF
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors">
              <FaFileExcel /> Export Excel
            </button>
          </div>
        </div>
      </motion.div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
        >
          <p className="text-sm text-gray-500">Total Projects</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalProjects}</p>
          <p className="text-sm text-green-600 mt-2">+3 this month</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
        >
          <p className="text-sm text-gray-500">Total Budget</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">
            {formatCurrency(stats.totalBudget)}
          </p>
          <p className="text-sm text-blue-600 mt-2">
            {((stats.totalSpent / stats.totalBudget) * 100).toFixed(0)}% utilized
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
        >
          <p className="text-sm text-gray-500">Team Members</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{stats.teamMembers}</p>
          <p className="text-sm text-green-600 mt-2">+12 new hires</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
        >
          <p className="text-sm text-gray-500">Completion Rate</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">78%</p>
          <p className="text-sm text-green-600 mt-2">+5% from last month</p>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Revenue vs Expenses */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 shadow-xl rounded-2xl border border-gray-200"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <FaChartLine className="text-indigo-600 mr-3" />
            Revenue vs Expenses Trend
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

        {/* Budget vs Actual Spending */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 shadow-xl rounded-2xl border border-gray-200"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <FaChartBar className="text-indigo-600 mr-3" />
            Budget vs Actual Spending
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlySpending}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" tickFormatter={formatCurrency} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#f9fafb",
                  border: "none",
                  borderRadius: "8px",
                }}
                formatter={(value) => formatCurrency(value)}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="budget"
                stroke="#4f46e5"
                fill="#4f46e5"
                fillOpacity={0.2}
                name="Budget"
              />
              <Area
                type="monotone"
                dataKey="actual"
                stroke="#22c55e"
                fill="#22c55e"
                fillOpacity={0.3}
                name="Actual"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Project Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 shadow-xl rounded-2xl border border-gray-200"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <FaChartBar className="text-indigo-600 mr-3" />
            Project Progress
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={projectProgress} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" domain={[0, 100]} stroke="#6b7280" />
              <YAxis dataKey="name" type="category" stroke="#6b7280" width={140} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#f9fafb",
                  border: "none",
                  borderRadius: "8px",
                }}
                formatter={(value) => [`${value}%`, "Progress"]}
              />
              <Bar dataKey="progress" fill="#4f46e5" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Department Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 shadow-xl rounded-2xl border border-gray-200"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <FaChartPie className="text-indigo-600 mr-3" />
            Team by Department
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={departmentData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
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
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Additional Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Project Status Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-6 shadow-xl rounded-2xl border border-gray-200"
        >
          <h3 className="text-lg font-bold text-gray-800 mb-4">Project Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={projectStatusData}
                cx="50%"
                cy="50%"
                outerRadius={70}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {projectStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Invoice Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white p-6 shadow-xl rounded-2xl border border-gray-200"
        >
          <h3 className="text-lg font-bold text-gray-800 mb-4">Invoice Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={invoiceStatusData}
                cx="50%"
                cy="50%"
                outerRadius={70}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {invoiceStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Budget Utilization */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white p-6 shadow-xl rounded-2xl border border-gray-200"
        >
          <h3 className="text-lg font-bold text-gray-800 mb-4">Budget Utilization</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Total Budget</span>
                <span className="font-medium">{formatCurrency(stats.totalBudget)}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div className="bg-indigo-600 h-3 rounded-full" style={{ width: "100%" }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Spent</span>
                <span className="font-medium text-green-600">{formatCurrency(stats.totalSpent)}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full"
                  style={{ width: `${(stats.totalSpent / stats.totalBudget) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Remaining</span>
                <span className="font-medium text-orange-600">
                  {formatCurrency(stats.totalBudget - stats.totalSpent)}
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div
                  className="bg-orange-500 h-3 rounded-full"
                  style={{
                    width: `${((stats.totalBudget - stats.totalSpent) / stats.totalBudget) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
