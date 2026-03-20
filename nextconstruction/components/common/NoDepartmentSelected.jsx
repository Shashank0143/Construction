"use client";

import React from "react";
import { motion } from "framer-motion";
import { FaSitemap } from "react-icons/fa";

const NoDepartmentSelected = () => {
  return (
    <div className="flex items-center justify-center h-[70vh]">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md"
      >
        <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FaSitemap className="text-4xl text-purple-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">
          No Department Selected
        </h2>
        <p className="text-gray-500">
          Please select a department from the navbar to view this page.
        </p>
      </motion.div>
    </div>
  );
};

export default NoDepartmentSelected;
