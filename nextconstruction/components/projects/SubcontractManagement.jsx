"use client";

import { memo } from "react";
import { FaPlusCircle, FaHandshake, FaEdit, FaTrash } from "react-icons/fa";

// Move static data outside component
const SUBCONTRACTS = [
  { id: 1, name: "ABC Constructions", scope: "Foundation Work", value: "₹45,00,000", status: "Active", progress: 75 },
  { id: 2, name: "XYZ Steel Works", scope: "Steel Framework", value: "₹1,20,00,000", status: "Active", progress: 40 },
  { id: 3, name: "Metro Electricals", scope: "Electrical Installation", value: "₹35,00,000", status: "Pending", progress: 0 },
  { id: 4, name: "Modern Plumbing Co.", scope: "Plumbing Works", value: "₹28,00,000", status: "Completed", progress: 100 },
];

function SubcontractManagement() {

  return (
    <div className="space-y-8">
      <h3 className="text-xl font-bold text-gray-800 border-b-2 border-indigo-200 pb-2">
        Subcontract Management
      </h3>

      {/* Overview Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-xl shadow text-center">
          <h4 className="text-2xl font-bold text-blue-700">4</h4>
          <p className="text-sm text-gray-600">Total Subcontracts</p>
        </div>
        <div className="bg-green-50 p-4 rounded-xl shadow text-center">
          <h4 className="text-2xl font-bold text-green-700">2</h4>
          <p className="text-sm text-gray-600">Active</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-xl shadow text-center">
          <h4 className="text-2xl font-bold text-yellow-700">1</h4>
          <p className="text-sm text-gray-600">Pending</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-xl shadow text-center">
          <h4 className="text-2xl font-bold text-purple-700">1</h4>
          <p className="text-sm text-gray-600">Completed</p>
        </div>
      </div>

      {/* Subcontracts Table */}
      <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500">
        <div className="flex justify-between items-center mb-4">
          <p className="font-semibold text-purple-700 text-lg flex items-center gap-2">
            <FaHandshake /> Subcontractor List
          </p>
          <button className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700 transition">
            <FaPlusCircle /> Add Subcontract
          </button>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="py-3">Subcontractor</th>
              <th className="py-3">Scope of Work</th>
              <th className="py-3 text-center">Contract Value</th>
              <th className="py-3 text-center">Progress</th>
              <th className="py-3 text-center">Status</th>
              <th className="py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {SUBCONTRACTS.map((sub) => (
              <tr key={sub.id} className="border-b hover:bg-gray-50">
                <td className="py-3 font-medium text-gray-900">{sub.name}</td>
                <td className="py-3 text-gray-600">{sub.scope}</td>
                <td className="py-3 text-center font-semibold">{sub.value}</td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          sub.progress === 100
                            ? "bg-green-500"
                            : sub.progress > 0
                            ? "bg-blue-500"
                            : "bg-gray-400"
                        }`}
                        style={{ width: `${sub.progress}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500">{sub.progress}%</span>
                  </div>
                </td>
                <td className="py-3 text-center">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      sub.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : sub.status === "Pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-purple-100 text-purple-700"
                    }`}
                  >
                    {sub.status}
                  </span>
                </td>
                <td className="py-3 text-center">
                  <button className="text-blue-600 hover:text-blue-800 mx-1">
                    <FaEdit />
                  </button>
                  <button className="text-red-600 hover:text-red-800 mx-1">
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default memo(SubcontractManagement);
