"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaBuilding,
  FaUsers,
  FaDollarSign,
  FaTasks,
  FaTimes,
} from "react-icons/fa";
import { toast } from "react-toastify";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import {
  addDepartment,
  updateDepartment,
  deleteDepartment,
  setFilters,
} from "@/store/slices/departmentsSlice";

export default function DepartmentsPage() {
  const dispatch = useDispatch();
  const { departments, filters } = useSelector((state) => state.departments);
  const { members } = useSelector((state) => state.team);
  const { activeProject } = useSelector((state) => state.projects);
  const [showModal, setShowModal] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    manager: "",
    managerId: "",
    headCount: 0,
    budget: 0,
    status: "Active",
    color: "#4f46e5",
  });

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  const filteredDepartments = departments.filter((dept) => {
    const matchesStatus =
      filters.status === "all" || dept.status === filters.status;
    const matchesSearch =
      !filters.search ||
      dept.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      dept.manager.toLowerCase().includes(filters.search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const departmentStats = {
    total: departments.length,
    totalHeadCount: departments.reduce((sum, d) => sum + d.headCount, 0),
    totalBudget: departments.reduce((sum, d) => sum + d.budget, 0),
    totalSpent: departments.reduce((sum, d) => sum + d.spent, 0),
  };

  const formatCurrency = (value) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    }
    return `$${(value / 1000).toFixed(0)}K`;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "managerId") {
      const member = members.find((m) => m.id === parseInt(value));
      if (member) {
        setFormData((prev) => ({ ...prev, manager: member.name, managerId: value }));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingDepartment) {
      dispatch(
        updateDepartment({
          ...editingDepartment,
          ...formData,
          headCount: parseInt(formData.headCount),
          budget: parseFloat(formData.budget),
        })
      );
      toast.success("Department updated successfully!");
    } else {
      dispatch(
        addDepartment({
          ...formData,
          headCount: parseInt(formData.headCount),
          budget: parseFloat(formData.budget),
        })
      );
      toast.success("Department created successfully!");
    }
    closeModal();
  };

  const handleEdit = (dept) => {
    setEditingDepartment(dept);
    setFormData({
      name: dept.name,
      description: dept.description,
      manager: dept.manager,
      managerId: dept.managerId?.toString() || "",
      headCount: dept.headCount,
      budget: dept.budget,
      status: dept.status,
      color: dept.color,
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (confirm("Are you sure you want to delete this department?")) {
      dispatch(deleteDepartment(id));
      toast.success("Department deleted successfully!");
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingDepartment(null);
    setFormData({
      name: "",
      description: "",
      manager: "",
      managerId: "",
      headCount: 0,
      budget: 0,
      status: "Active",
      color: "#4f46e5",
    });
  };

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
            <h1 className="text-4xl font-extrabold text-gray-900">Departments</h1>
            <p className="text-gray-600 mt-2">
              Manage organizational departments
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors duration-200 shadow-lg hover:shadow-xl"
          >
            <FaPlus /> Add Department
          </button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-5 text-white shadow-lg"
        >
          <FaBuilding className="text-2xl mb-2 opacity-80" />
          <p className="text-sm opacity-90">Total Departments</p>
          <p className="text-3xl font-bold mt-1">{departmentStats.total}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-5 text-white shadow-lg"
        >
          <FaUsers className="text-2xl mb-2 opacity-80" />
          <p className="text-sm opacity-90">Total Staff</p>
          <p className="text-3xl font-bold mt-1">{departmentStats.totalHeadCount}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-500 to-fuchsia-600 rounded-xl p-5 text-white shadow-lg"
        >
          <FaDollarSign className="text-2xl mb-2 opacity-80" />
          <p className="text-sm opacity-90">Total Budget</p>
          <p className="text-3xl font-bold mt-1">{formatCurrency(departmentStats.totalBudget)}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl p-5 text-white shadow-lg"
        >
          <FaDollarSign className="text-2xl mb-2 opacity-80" />
          <p className="text-sm opacity-90">Total Spent</p>
          <p className="text-3xl font-bold mt-1">{formatCurrency(departmentStats.totalSpent)}</p>
        </motion.div>
      </div>

      {/* Search */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex items-center bg-white border border-gray-200 px-4 py-2 rounded-lg shadow-sm flex-1 max-w-md">
          <FaSearch className="text-gray-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
            className="bg-transparent ml-3 outline-none w-full text-gray-700"
            placeholder="Search departments..."
          />
        </div>
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredDepartments.map((dept, index) => {
            const spentPercentage = (dept.spent / dept.budget) * 100;
            const taskCompletion = dept.tasks > 0 
              ? (dept.completedTasks / dept.tasks) * 100 
              : 0;

            return (
              <motion.div
                key={dept.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow"
              >
                {/* Color Bar */}
                <div
                  className="h-2"
                  style={{ backgroundColor: dept.color }}
                />

                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${dept.color}20` }}
                      >
                        <FaBuilding className="text-xl" style={{ color: dept.color }} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{dept.name}</h3>
                        <p className="text-sm text-gray-500">Manager: {dept.manager}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        dept.status === "Active"
                          ? "bg-green-100 text-green-600"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {dept.status}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {dept.description}
                  </p>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Team Size</p>
                      <p className="text-lg font-bold text-gray-800">{dept.headCount}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Tasks</p>
                      <p className="text-lg font-bold text-gray-800">
                        {dept.completedTasks}/{dept.tasks}
                      </p>
                    </div>
                  </div>

                  {/* Budget Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-500">Budget Used</span>
                      <span className="font-medium">
                        {formatCurrency(dept.spent)} / {formatCurrency(dept.budget)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${Math.min(spentPercentage, 100)}%`,
                          backgroundColor: spentPercentage > 90 ? "#ef4444" : dept.color,
                        }}
                      />
                    </div>
                  </div>

                  {/* Task Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-500">Task Completion</span>
                      <span className="font-medium">{taskCompletion.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all"
                        style={{ width: `${taskCompletion}%` }}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex flex-wrap gap-1">
                      {dept.projects?.slice(0, 2).map((proj, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded"
                        >
                          {proj.length > 15 ? `${proj.slice(0, 15)}...` : proj}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(dept)}
                        className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(dept.id)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredDepartments.length === 0 && (
          <div className="col-span-full flex items-center justify-center h-[40vh]">
            <div className="bg-white p-6 rounded-2xl shadow text-center">
              <FaBuilding className="text-4xl text-indigo-600 mx-auto mb-3" />
              <h2 className="text-xl font-bold text-gray-800">No Departments Found</h2>
              <p className="text-gray-500 mt-2">
                {filters.search
                  ? "Try adjusting your search"
                  : "Create your first department to get started"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white">
                <h3 className="text-xl font-bold text-gray-800">
                  {editingDepartment ? "Edit Department" : "Add New Department"}
                </h3>
                <button
                  onClick={closeModal}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FaTimes className="text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Enter department name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={2}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Department description"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Manager
                    </label>
                    <select
                      name="managerId"
                      value={formData.managerId}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="">Select Manager</option>
                      {members.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Head Count
                    </label>
                    <input
                      type="number"
                      name="headCount"
                      value={formData.headCount}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Budget ($)
                    </label>
                    <input
                      type="number"
                      name="budget"
                      value={formData.budget}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      name="color"
                      value={formData.color}
                      onChange={handleInputChange}
                      className="w-12 h-12 rounded-lg cursor-pointer border-0"
                    />
                    <span className="text-gray-500">{formData.color}</span>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 px-4 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    {editingDepartment ? "Update" : "Create"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MainLayout>
  );
}
