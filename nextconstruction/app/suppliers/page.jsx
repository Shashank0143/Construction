"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTruck,
  FaStar,
  FaPhone,
  FaEnvelope,
  FaTimes,
  FaCheckCircle,
  FaClock,
  FaBan,
} from "react-icons/fa";
import { toast } from "react-toastify";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import {
  addSupplier,
  updateSupplier,
  deleteSupplier,
  setFilters,
  updateSupplierStatus,
} from "@/store/slices/suppliersSlice";

const statusConfig = {
  Active: { icon: FaCheckCircle, color: "text-green-600", bg: "bg-green-100" },
  Pending: { icon: FaClock, color: "text-yellow-600", bg: "bg-yellow-100" },
  Suspended: { icon: FaBan, color: "text-red-600", bg: "bg-red-100" },
};

const categories = [
  "Steel & Metals",
  "Concrete & Cement",
  "Electrical",
  "Plumbing",
  "General Supplies",
  "Safety Equipment",
];

export default function SuppliersPage() {
  const dispatch = useDispatch();
  const { suppliers, filters } = useSelector((state) => state.suppliers);
  const { activeProject } = useSelector((state) => state.projects);
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    category: "",
    status: "Pending",
    rating: 4.0,
    address: "",
    contactPerson: "",
  });

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  const filteredSuppliers = suppliers.filter((supplier) => {
    const matchesCategory =
      filters.category === "all" || supplier.category === filters.category;
    const matchesStatus =
      filters.status === "all" || supplier.status === filters.status;
    const matchesSearch =
      !filters.search ||
      supplier.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      supplier.category.toLowerCase().includes(filters.search.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const supplierStats = {
    total: suppliers.length,
    active: suppliers.filter((s) => s.status === "Active").length,
    pending: suppliers.filter((s) => s.status === "Pending").length,
    suspended: suppliers.filter((s) => s.status === "Suspended").length,
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingSupplier) {
      dispatch(updateSupplier({ ...editingSupplier, ...formData }));
      toast.success("Supplier updated successfully!");
    } else {
      dispatch(addSupplier(formData));
      toast.success("Supplier added successfully!");
    }
    closeModal();
  };

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone,
      category: supplier.category,
      status: supplier.status,
      rating: supplier.rating,
      address: supplier.address,
      contactPerson: supplier.contactPerson,
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (confirm("Are you sure you want to delete this supplier?")) {
      dispatch(deleteSupplier(id));
      toast.success("Supplier deleted successfully!");
    }
  };

  const handleStatusToggle = (supplier) => {
    const newStatus = supplier.status === "Active" ? "Suspended" : "Active";
    dispatch(updateSupplierStatus({ id: supplier.id, status: newStatus }));
    toast.success(`Supplier ${newStatus.toLowerCase()}`);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSupplier(null);
    setFormData({
      name: "",
      email: "",
      phone: "",
      category: "",
      status: "Pending",
      rating: 4.0,
      address: "",
      contactPerson: "",
    });
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <FaStar key={i} className="text-yellow-400" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <FaStar key={i} className="text-yellow-400 opacity-50" />
        );
      } else {
        stars.push(
          <FaStar key={i} className="text-gray-300" />
        );
      }
    }
    return stars;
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
            <h1 className="text-4xl font-extrabold text-gray-900">Suppliers</h1>
            <p className="text-gray-600 mt-2">
              Manage vendors and suppliers
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors duration-200 shadow-lg hover:shadow-xl"
          >
            <FaPlus /> Add Supplier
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
          <p className="text-sm opacity-90">Total Suppliers</p>
          <p className="text-3xl font-bold mt-1">{supplierStats.total}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-5 text-white shadow-lg"
        >
          <p className="text-sm opacity-90">Active</p>
          <p className="text-3xl font-bold mt-1">{supplierStats.active}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-yellow-500 to-amber-600 rounded-xl p-5 text-white shadow-lg"
        >
          <p className="text-sm opacity-90">Pending</p>
          <p className="text-3xl font-bold mt-1">{supplierStats.pending}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-red-500 to-rose-600 rounded-xl p-5 text-white shadow-lg"
        >
          <p className="text-sm opacity-90">Suspended</p>
          <p className="text-3xl font-bold mt-1">{supplierStats.suspended}</p>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex items-center bg-white border border-gray-200 px-4 py-2 rounded-lg shadow-sm flex-1 max-w-md">
          <FaSearch className="text-gray-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
            className="bg-transparent ml-3 outline-none w-full text-gray-700"
            placeholder="Search suppliers..."
          />
        </div>
        <select
          value={filters.category}
          onChange={(e) => dispatch(setFilters({ category: e.target.value }))}
          className="px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={filters.status}
          onChange={(e) => dispatch(setFilters({ status: e.target.value }))}
          className="px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        >
          <option value="all">All Status</option>
          <option value="Active">Active</option>
          <option value="Pending">Pending</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>

      {/* Suppliers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredSuppliers.map((supplier, index) => {
            const statusConf = statusConfig[supplier.status] || statusConfig.Pending;
            const StatusIcon = statusConf.icon;

            return (
              <motion.div
                key={supplier.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <FaTruck className="text-white text-xl" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{supplier.name}</h3>
                      <p className="text-sm text-gray-500">{supplier.category}</p>
                    </div>
                  </div>
                  <span
                    className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusConf.bg} ${statusConf.color}`}
                  >
                    <StatusIcon className="text-xs" />
                    {supplier.status}
                  </span>
                </div>

                <div className="flex items-center gap-1 mb-4">
                  {renderStars(supplier.rating)}
                  <span className="text-sm text-gray-500 ml-2">
                    ({supplier.rating.toFixed(1)})
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-2">
                    <FaEnvelope className="text-gray-400" />
                    <span>{supplier.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaPhone className="text-gray-400" />
                    <span>{supplier.phone}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="text-sm">
                    <span className="text-gray-500">Orders: </span>
                    <span className="font-medium">{supplier.totalOrders}</span>
                    <span className="text-gray-400 mx-2">|</span>
                    <span className="text-green-600 font-medium">
                      {formatCurrency(supplier.totalValue)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEdit(supplier)}
                      className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(supplier.id)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredSuppliers.length === 0 && (
          <div className="col-span-full flex items-center justify-center h-[40vh]">
            <div className="bg-white p-6 rounded-2xl shadow text-center">
              <FaTruck className="text-4xl text-indigo-600 mx-auto mb-3" />
              <h2 className="text-xl font-bold text-gray-800">No Suppliers Found</h2>
              <p className="text-gray-500 mt-2">
                {filters.search || filters.category !== "all" || filters.status !== "all"
                  ? "Try adjusting your filters"
                  : "Add your first supplier to get started"}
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
                  {editingSupplier ? "Edit Supplier" : "Add New Supplier"}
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
                    Company Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Enter company name"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      placeholder="email@company.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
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
                      <option value="Pending">Pending</option>
                      <option value="Active">Active</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    name="contactPerson"
                    value={formData.contactPerson}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Contact person name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    rows={2}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Enter full address"
                  />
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
                    {editingSupplier ? "Update Supplier" : "Add Supplier"}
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
