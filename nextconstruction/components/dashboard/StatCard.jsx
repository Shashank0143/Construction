"use client";

import { motion } from "framer-motion";

const gradientMap = {
  blue: "from-blue-500 to-indigo-600",
  green: "from-green-500 to-emerald-600",
  orange: "from-orange-500 to-amber-600",
  red: "from-red-500 to-rose-600",
  purple: "from-purple-500 to-fuchsia-600",
};

export default function StatCard({ icon: Icon, title, value, gradient = "blue", delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className={`bg-gradient-to-br ${gradientMap[gradient]} p-6 shadow-2xl rounded-2xl hover:scale-105 transition-transform duration-300 text-white`}
    >
      <Icon className="text-4xl mb-4 opacity-90" />
      <h3 className="text-sm font-semibold uppercase tracking-wider opacity-90">
        {title}
      </h3>
      <p className="text-4xl font-bold mt-2">{value}</p>
    </motion.div>
  );
}
