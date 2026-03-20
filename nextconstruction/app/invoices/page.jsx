"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaPlus,
  FaSearch,
  FaFileInvoice,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaTimes,
  FaEye,
  FaDollarSign,
} from "react-icons/fa";
import { toast } from "react-toastify";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import { markAsPaid, setFilters } from "@/store/slices/invoicesSlice";

const statusConfig = {
  Paid: { icon: FaCheckCircle, color: "text-green-600", bg: "bg-green-100" },
  Pending: { icon: FaClock, color: "text-yellow-600", bg: "bg-yellow-100" },
  Overdue: { icon: FaExclamationTriangle, color: "text-red-600", bg: "bg-red-100" },
};

export default function InvoicesPage() {
  const dispatch = useDispatch();
  const { invoices, filters } = useSelector((state) => state.invoices);
  const { activeProject } = useSelector((state) => state.projects);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesStatus =
      filters.status === "all" || invoice.status === filters.status;
    const matchesSearch =
      !filters.search ||
      invoice.invoiceNo.toLowerCase().includes(filters.search.toLowerCase()) ||
      invoice.supplier.toLowerCase().includes(filters.search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const invoiceStats = {
    total: invoices.length,
    totalAmount: invoices.reduce((sum, inv) => sum + inv.amount, 0),
    paid: invoices.filter((i) => i.status === "Paid").reduce((sum, inv) => sum + inv.amount, 0),
    pending: invoices.filter((i) => i.status === "Pending").reduce((sum, inv) => sum + inv.amount, 0),
    overdue: invoices.filter((i) => i.status === "Overdue").reduce((sum, inv) => sum + inv.amount, 0),
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleMarkPaid = (id) => {
    dispatch(markAsPaid(id));
    toast.success("Invoice marked as paid!");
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
            <h1 className="text-4xl font-extrabold text-gray-900">Invoices</h1>
            <p className="text-gray-600 mt-2">
              Track and manage all supplier invoices
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-5 text-white shadow-lg"
        >
          <FaDollarSign className="text-2xl mb-2 opacity-80" />
          <p className="text-sm opacity-90">Total Amount</p>
          <p className="text-2xl font-bold mt-1">{formatCurrency(invoiceStats.totalAmount)}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-5 text-white shadow-lg"
        >
          <FaCheckCircle className="text-2xl mb-2 opacity-80" />
          <p className="text-sm opacity-90">Paid</p>
          <p className="text-2xl font-bold mt-1">{formatCurrency(invoiceStats.paid)}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-yellow-500 to-amber-600 rounded-xl p-5 text-white shadow-lg"
        >
          <FaClock className="text-2xl mb-2 opacity-80" />
          <p className="text-sm opacity-90">Pending</p>
          <p className="text-2xl font-bold mt-1">{formatCurrency(invoiceStats.pending)}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-red-500 to-rose-600 rounded-xl p-5 text-white shadow-lg"
        >
          <FaExclamationTriangle className="text-2xl mb-2 opacity-80" />
          <p className="text-sm opacity-90">Overdue</p>
          <p className="text-2xl font-bold mt-1">{formatCurrency(invoiceStats.overdue)}</p>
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
            placeholder="Search invoices..."
          />
        </div>
        <div className="flex border-b bg-white rounded-xl shadow overflow-x-auto">
          {["all", "Paid", "Pending", "Overdue"].map((status) => (
            <button
              key={status}
              onClick={() => dispatch(setFilters({ status }))}
              className={`px-4 py-3 font-semibold transition whitespace-nowrap ${
                filters.status === status
                  ? "bg-white text-indigo-700 border-b-4 border-indigo-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {status === "all" ? "All" : status}
            </button>
          ))}
        </div>
      </div>

      {/* Invoices Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow border"
      >
        <div className="overflow-x-auto overflow-y-auto max-h-[500px]">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 sticky top-0 z-10">
              <tr>
                <th className="p-4 text-left font-semibold text-gray-700">
                  Invoice #
                </th>
                <th className="p-4 text-left font-semibold text-gray-700">
                  Supplier
                </th>
                <th className="p-4 text-left font-semibold text-gray-700">
                  Project
                </th>
                <th className="p-4 text-left font-semibold text-gray-700">
                  Amount
                </th>
                <th className="p-4 text-left font-semibold text-gray-700">
                  Issue Date
                </th>
                <th className="p-4 text-left font-semibold text-gray-700">
                  Due Date
                </th>
                <th className="p-4 text-left font-semibold text-gray-700">
                  Status
                </th>
                <th className="p-4 text-left font-semibold text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filteredInvoices.map((invoice, index) => {
                  const statusConf = statusConfig[invoice.status] || statusConfig.Pending;
                  const StatusIcon = statusConf.icon;

                  return (
                    <motion.tr
                      key={invoice.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="border-b border-gray-100 hover:bg-indigo-50 transition-colors duration-200"
                    >
                      <td className="p-4 font-medium text-indigo-600">
                        {invoice.invoiceNo}
                      </td>
                      <td className="p-4">{invoice.supplier}</td>
                      <td className="p-4 text-gray-600">{invoice.project}</td>
                      <td className="p-4 font-semibold">
                        {formatCurrency(invoice.amount)}
                      </td>
                      <td className="p-4 text-gray-600">{invoice.issueDate}</td>
                      <td className="p-4 text-gray-600">{invoice.dueDate}</td>
                      <td className="p-4">
                        <span
                          className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium w-fit ${statusConf.bg} ${statusConf.color}`}
                        >
                          <StatusIcon className="text-xs" />
                          {invoice.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedInvoice(invoice)}
                            className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <FaEye />
                          </button>
                          {invoice.status !== "Paid" && (
                            <button
                              onClick={() => handleMarkPaid(invoice.id)}
                              className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                              title="Mark as Paid"
                            >
                              <FaCheckCircle />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {filteredInvoices.length === 0 && (
          <div className="flex items-center justify-center h-[40vh]">
            <div className="text-center">
              <FaFileInvoice className="text-4xl text-indigo-600 mx-auto mb-3" />
              <h2 className="text-xl font-bold text-gray-800">No Invoices Found</h2>
              <p className="text-gray-500 mt-2">
                {filters.status !== "all" || filters.search
                  ? "Try adjusting your filters"
                  : "No invoices to display"}
              </p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Invoice Detail Modal */}
      <AnimatePresence>
        {selectedInvoice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedInvoice(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">
                    Invoice Details
                  </h3>
                  <p className="text-sm text-gray-500">{selectedInvoice.invoiceNo}</p>
                </div>
                <button
                  onClick={() => setSelectedInvoice(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FaTimes className="text-gray-500" />
                </button>
              </div>

              <div className="p-6">
                {/* Invoice Header Info */}
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <p className="text-sm text-gray-500">Supplier</p>
                    <p className="font-semibold text-gray-800">{selectedInvoice.supplier}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Project</p>
                    <p className="font-semibold text-gray-800">{selectedInvoice.project}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Issue Date</p>
                    <p className="font-semibold text-gray-800">{selectedInvoice.issueDate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Due Date</p>
                    <p className="font-semibold text-gray-800">{selectedInvoice.dueDate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        statusConfig[selectedInvoice.status]?.bg
                      } ${statusConfig[selectedInvoice.status]?.color}`}
                    >
                      {selectedInvoice.status}
                    </span>
                  </div>
                  {selectedInvoice.paidDate && (
                    <div>
                      <p className="text-sm text-gray-500">Paid Date</p>
                      <p className="font-semibold text-green-600">{selectedInvoice.paidDate}</p>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="mb-6">
                  <p className="text-sm text-gray-500 mb-1">Description</p>
                  <p className="text-gray-800">{selectedInvoice.description}</p>
                </div>

                {/* Line Items */}
                <div className="mb-6">
                  <p className="text-sm text-gray-500 mb-3">Line Items</p>
                  <div className="bg-gray-50 rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="p-3 text-left font-medium text-gray-700">Item</th>
                          <th className="p-3 text-right font-medium text-gray-700">Qty</th>
                          <th className="p-3 text-right font-medium text-gray-700">Unit Price</th>
                          <th className="p-3 text-right font-medium text-gray-700">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedInvoice.items?.map((item, idx) => (
                          <tr key={idx} className="border-t border-gray-200">
                            <td className="p-3">{item.name}</td>
                            <td className="p-3 text-right">{item.quantity}</td>
                            <td className="p-3 text-right">{formatCurrency(item.unitPrice)}</td>
                            <td className="p-3 text-right font-medium">{formatCurrency(item.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Total */}
                <div className="flex justify-end mb-6">
                  <div className="bg-indigo-50 rounded-lg p-4 text-right">
                    <p className="text-sm text-gray-500">Total Amount</p>
                    <p className="text-2xl font-bold text-indigo-600">
                      {formatCurrency(selectedInvoice.amount)}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t">
                  <button
                    onClick={() => setSelectedInvoice(null)}
                    className="flex-1 px-4 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Close
                  </button>
                  {selectedInvoice.status !== "Paid" && (
                    <button
                      onClick={() => {
                        handleMarkPaid(selectedInvoice.id);
                        setSelectedInvoice(null);
                      }}
                      className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
                    >
                      Mark as Paid
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MainLayout>
  );
}
