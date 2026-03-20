"use client";

import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaClock,
  FaTimesCircle,
} from "react-icons/fa";
import { FaCodeMerge } from "react-icons/fa6";

const statusConfig = {
  "On Track": { icon: FaCheckCircle, color: "text-green-600" },
  "Delayed": { icon: FaExclamationTriangle, color: "text-yellow-600" },
  "Ongoing": { icon: FaClock, color: "text-blue-600" },
  "Blocked": { icon: FaTimesCircle, color: "text-red-600" },
};

export default function RecentActivities() {
  const { recentActivities } = useSelector((state) => state.dashboard);

  // Transform activities to table format
  const tableData = recentActivities.map((activity) => ({
    id: activity.id,
    task: activity.action || activity.project,
    status: activity.type === "success" ? "On Track" : 
            activity.type === "warning" ? "Delayed" : 
            activity.type === "info" ? "Ongoing" : "Blocked",
    deadline: activity.time,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="bg-white p-6 shadow-xl rounded-2xl border border-gray-200 hover:shadow-2xl transition-shadow duration-300"
    >
      <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
        <FaCodeMerge className="text-yellow-500 mr-3" />
        Recent Activity
      </h3>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                Task
              </th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                Status
              </th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                Deadline
              </th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, index) => {
              const config = statusConfig[row.status] || statusConfig["Ongoing"];
              const Icon = config.icon;

              return (
                <motion.tr
                  key={row.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-4 px-4">
                    <span className="text-sm font-medium text-gray-800">
                      {row.task}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`flex items-center gap-2 text-sm font-medium ${config.color}`}>
                      <Icon className="text-base" />
                      {row.status}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-gray-600">
                      {row.deadline}
                    </span>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
