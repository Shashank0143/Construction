"use client";

import { useState, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import { toast } from "react-toastify";

// Move initial data outside component to prevent recreation
const INITIAL_ROADMAP = [
  { phase: "Site Preparation", start: "Jan 2025", end: "Feb 2025", progress: 100, details: "Clearing completed." },
  { phase: "Foundation & Basement", start: "Mar 2025", end: "May 2025", progress: 75, details: "Basement slab ongoing." },
  { phase: "Superstructure", start: "Jun 2025", end: "Dec 2025", progress: 40, details: "1st floor work started." },
  { phase: "Finishing & Interiors", start: "Jan 2026", end: "Jun 2026", progress: 10, details: "Material procurement started." },
  { phase: "Final Inspection & Handover", start: "Jul 2026", end: "Aug 2026", progress: 0, details: "Pending final touches." },
];

const MILESTONES = [
  { name: "Foundation Complete", status: "Done", completion: 100 },
  { name: "Structure - Ground Floor", status: "In Progress", completion: 65 },
  { name: "MEP Rough-In", status: "Pending", completion: 0 },
];

function PlanningAndScheduling() {
  const [openIndex, setOpenIndex] = useState(null);
  const [roadmap, setRoadmap] = useState(INITIAL_ROADMAP);

  const handleChange = useCallback((index, field, value) => {
    setRoadmap((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  }, []);

  const handleToggleIndex = useCallback((index) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  }, []);

  const handleSave = useCallback(() => {
    toast.success("Updated Successfully!");
  }, []);

  return (
    <div className="space-y-8">
      <h3 className="text-xl font-bold text-gray-800 border-b-2 border-indigo-200 pb-2">
        Roadmap & Deadlines
      </h3>

      {/* Editable Roadmap */}
      <div className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-purple-700">
        <p className="font-semibold text-purple-700 text-lg mb-4">
          🚀 Project Roadmap (Editable)
        </p>

        <div className="space-y-4">
          {roadmap.map((step, index) => (
            <div
              key={index}
              className="p-4 rounded-xl bg-purple-50 border border-purple-200 hover:shadow-md transition"
            >
              <div
                className="flex justify-between items-center cursor-pointer"
                onClick={() => handleToggleIndex(index)}
              >
                <div>
                  <p className="text-lg font-bold text-gray-800">{step.phase}</p>
                  <p className="text-xs text-gray-500">
                    {step.start} → {step.end}
                  </p>
                </div>
                {openIndex === index ? (
                  <FaChevronUp className="text-purple-700" />
                ) : (
                  <FaChevronDown className="text-purple-700" />
                )}
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-300 rounded-full h-2 mt-3">
                <div
                  className="h-2 bg-purple-600 rounded-full transition-all"
                  style={{ width: `${step.progress}%` }}
                />
              </div>
              <p className="text-sm font-semibold text-purple-700 mt-1">
                {step.progress}% Complete
              </p>

              {/* Expandable Area */}
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 bg-white border p-3 rounded-lg"
                  >
                    <label className="text-sm font-semibold text-gray-700">
                      Adjust Progress:
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={step.progress}
                      onChange={(e) =>
                        handleChange(index, "progress", Number(e.target.value))
                      }
                      className="w-full mt-1"
                    />

                    <label className="text-sm font-semibold text-gray-700 mt-3 block">
                      Update Work Done:
                    </label>
                    <textarea
                      value={step.details}
                      onChange={(e) =>
                        handleChange(index, "details", e.target.value)
                      }
                      className="w-full p-2 border rounded-lg mt-1"
                      rows="3"
                    />

                    <button
                      onClick={handleSave}
                      className="mt-3 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700 transition"
                    >
                      Save Update
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {/* WBS Section */}
      <div className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-indigo-500">
        <p className="font-semibold text-indigo-700 text-lg mb-3">
          Work Breakdown Structure (WBS) Tracker
        </p>

        <div className="space-y-3">
          {MILESTONES.map((m, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
            >
              <div>
                <p className="font-medium text-gray-800">{m.name}</p>
                <span
                  className={`text-xs px-2 py-0.5 rounded ${
                    m.status === "Done"
                      ? "bg-green-100 text-green-700"
                      : m.status === "In Progress"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {m.status}
                </span>
              </div>
              <div className="w-32">
                <div className="w-full bg-gray-300 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      m.completion === 100
                        ? "bg-green-500"
                        : m.completion > 0
                        ? "bg-yellow-500"
                        : "bg-gray-400"
                    }`}
                    style={{ width: `${m.completion}%` }}
                  />
                </div>
                <p className="text-xs text-right text-gray-500 mt-1">
                  {m.completion}%
                </p>
              </div>
            </div>
          ))}
        </div>

        <button className="mt-5 text-sm font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 p-2 rounded-lg">
          + Update Milestone Completion
        </button>
      </div>
    </div>
  );
}

export default memo(PlanningAndScheduling);
