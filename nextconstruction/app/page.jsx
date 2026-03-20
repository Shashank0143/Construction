"use client";

import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import {
  FaProjectDiagram,
  FaUsers,
  FaDollarSign,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
} from "react-icons/fa";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import StatCard from "@/components/dashboard/StatCard";
import DashboardCharts from "@/components/dashboard/DashboardCharts";
import RecentActivities from "@/components/dashboard/RecentActivities";

export default function Dashboard() {
  const { stats } = useSelector((state) => state.dashboard);
  const { activeProject } = useSelector((state) => state.projects);

  const formatCurrency = (value) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    }
    return `$${(value / 1000).toFixed(0)}K`;
  };

  // No Project Selected State
  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-extrabold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Project: <span className="font-semibold">{activeProject.name}</span>
        </p>
      </motion.div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={FaProjectDiagram}
          title="Active Projects"
          value={stats.activeProjects}
          gradient="blue"
          delay={0}
        />
        <StatCard
          icon={FaUsers}
          title="Team Members"
          value={stats.teamMembers}
          gradient="green"
          delay={0.1}
        />
        <StatCard
          icon={FaDollarSign}
          title="Total Budget"
          value={formatCurrency(stats.totalBudget)}
          gradient="purple"
          delay={0.2}
        />
        <StatCard
          icon={FaDollarSign}
          title="Total Spent"
          value={formatCurrency(stats.totalSpent)}
          gradient="orange"
          delay={0.3}
        />
      </div>

      {/* Project Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
        >
          <div className="text-green-500 text-3xl mb-3">
            <FaCheckCircle />
          </div>
          <h3 className="text-sm font-medium text-gray-500">On Track</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {stats.onTrackProjects}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
        >
          <div className="text-yellow-500 text-3xl mb-3">
            <FaClock />
          </div>
          <h3 className="text-sm font-medium text-gray-500">Delayed</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {stats.delayedProjects}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
        >
          <div className="text-red-500 text-3xl mb-3">
            <FaExclamationTriangle />
          </div>
          <h3 className="text-sm font-medium text-gray-500">Critical</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {stats.criticalProjects}
          </p>
        </motion.div>
      </div>

      {/* Charts Section */}
      <DashboardCharts />

      {/* Recent Activities */}
      <div className="mt-8">
        <RecentActivities />
      </div>
    </MainLayout>
  );
}
