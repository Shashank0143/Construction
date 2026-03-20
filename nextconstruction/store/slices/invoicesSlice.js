"use client";

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  invoices: [
    {
      id: 1,
      invoiceNo: "INV-2026-001",
      supplier: "Steel Works Inc.",
      supplierId: 1,
      project: "Building Construction - Phase 1",
      projectId: 1,
      amount: 125000,
      status: "Paid",
      issueDate: "2026-02-15",
      dueDate: "2026-03-15",
      paidDate: "2026-03-10",
      description: "Steel beams and reinforcement bars",
      items: [
        { name: "Steel Beams (I-Section)", quantity: 50, unitPrice: 1500, total: 75000 },
        { name: "Reinforcement Bars", quantity: 1000, unitPrice: 50, total: 50000 },
      ],
    },
    {
      id: 2,
      invoiceNo: "INV-2026-002",
      supplier: "Concrete Solutions Ltd.",
      supplierId: 2,
      project: "Road Infrastructure",
      projectId: 2,
      amount: 85000,
      status: "Pending",
      issueDate: "2026-03-01",
      dueDate: "2026-03-31",
      paidDate: null,
      description: "Ready-mix concrete delivery",
      items: [
        { name: "M30 Grade Concrete", quantity: 500, unitPrice: 120, total: 60000 },
        { name: "M40 Grade Concrete", quantity: 200, unitPrice: 125, total: 25000 },
      ],
    },
    {
      id: 3,
      invoiceNo: "INV-2026-003",
      supplier: "ElectroPro Systems",
      supplierId: 3,
      project: "Shopping Mall Complex",
      projectId: 4,
      amount: 220000,
      status: "Paid",
      issueDate: "2026-02-20",
      dueDate: "2026-03-20",
      paidDate: "2026-03-05",
      description: "Electrical panels and wiring",
      items: [
        { name: "Main Distribution Panel", quantity: 4, unitPrice: 35000, total: 140000 },
        { name: "Copper Wiring (1000m roll)", quantity: 20, unitPrice: 4000, total: 80000 },
      ],
    },
    {
      id: 4,
      invoiceNo: "INV-2026-004",
      supplier: "PlumbRight Co.",
      supplierId: 4,
      project: "Residential Complex",
      projectId: 5,
      amount: 45000,
      status: "Overdue",
      issueDate: "2026-02-01",
      dueDate: "2026-03-01",
      paidDate: null,
      description: "Plumbing fixtures and pipes",
      items: [
        { name: "PVC Pipes (4 inch)", quantity: 200, unitPrice: 150, total: 30000 },
        { name: "Bathroom Fixtures Set", quantity: 30, unitPrice: 500, total: 15000 },
      ],
    },
    {
      id: 5,
      invoiceNo: "INV-2026-005",
      supplier: "SafetyFirst Equipment",
      supplierId: 6,
      project: "Metro Rail Extension",
      projectId: 3,
      amount: 68000,
      status: "Pending",
      issueDate: "2026-03-05",
      dueDate: "2026-04-05",
      paidDate: null,
      description: "Safety equipment and signage",
      items: [
        { name: "Safety Helmets", quantity: 200, unitPrice: 150, total: 30000 },
        { name: "Safety Vests", quantity: 200, unitPrice: 80, total: 16000 },
        { name: "Warning Signs Set", quantity: 50, unitPrice: 440, total: 22000 },
      ],
    },
    {
      id: 6,
      invoiceNo: "INV-2026-006",
      supplier: "Steel Works Inc.",
      supplierId: 1,
      project: "Metro Rail Extension",
      projectId: 3,
      amount: 350000,
      status: "Paid",
      issueDate: "2026-01-25",
      dueDate: "2026-02-25",
      paidDate: "2026-02-20",
      description: "Rail tracks and structural steel",
      items: [
        { name: "Rail Tracks (per meter)", quantity: 1000, unitPrice: 250, total: 250000 },
        { name: "Structural Steel Plates", quantity: 200, unitPrice: 500, total: 100000 },
      ],
    },
    {
      id: 7,
      invoiceNo: "INV-2026-007",
      supplier: "Concrete Solutions Ltd.",
      supplierId: 2,
      project: "Building Construction - Phase 1",
      projectId: 1,
      amount: 156000,
      status: "Overdue",
      issueDate: "2026-02-10",
      dueDate: "2026-03-10",
      paidDate: null,
      description: "Foundation concrete work",
      items: [
        { name: "M45 Grade Concrete", quantity: 800, unitPrice: 130, total: 104000 },
        { name: "Admixture Chemicals", quantity: 200, unitPrice: 260, total: 52000 },
      ],
    },
    {
      id: 8,
      invoiceNo: "INV-2026-008",
      supplier: "ElectroPro Systems",
      supplierId: 3,
      project: "Residential Complex",
      projectId: 5,
      amount: 92000,
      status: "Pending",
      issueDate: "2026-03-08",
      dueDate: "2026-04-08",
      paidDate: null,
      description: "Residential electrical fittings",
      items: [
        { name: "LED Light Fixtures", quantity: 500, unitPrice: 120, total: 60000 },
        { name: "Smart Switches", quantity: 200, unitPrice: 160, total: 32000 },
      ],
    },
  ],
  filters: {
    status: "all",
    supplier: "all",
    project: "all",
    search: "",
  },
  loading: false,
  error: null,
};

const invoicesSlice = createSlice({
  name: "invoices",
  initialState,
  reducers: {
    setInvoices: (state, action) => {
      state.invoices = action.payload;
    },
    addInvoice: (state, action) => {
      const invoiceCount = state.invoices.length + 1;
      state.invoices.push({
        ...action.payload,
        id: Date.now(),
        invoiceNo: `INV-2026-${String(invoiceCount).padStart(3, "0")}`,
        issueDate: new Date().toISOString().split("T")[0],
        paidDate: null,
      });
    },
    updateInvoice: (state, action) => {
      const index = state.invoices.findIndex((i) => i.id === action.payload.id);
      if (index !== -1) {
        state.invoices[index] = { ...state.invoices[index], ...action.payload };
      }
    },
    deleteInvoice: (state, action) => {
      state.invoices = state.invoices.filter((i) => i.id !== action.payload);
    },
    markAsPaid: (state, action) => {
      const invoice = state.invoices.find((i) => i.id === action.payload);
      if (invoice) {
        invoice.status = "Paid";
        invoice.paidDate = new Date().toISOString().split("T")[0];
      }
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  setInvoices,
  addInvoice,
  updateInvoice,
  deleteInvoice,
  markAsPaid,
  setFilters,
  setLoading,
  setError,
} = invoicesSlice.actions;

export default invoicesSlice.reducer;
