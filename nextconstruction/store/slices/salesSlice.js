"use client";

import { createSlice } from "@reduxjs/toolkit";

const TAX_RATES = {
  "18% GST": 0.18,
  "12% GST": 0.12,
  "5% GST": 0.05,
  "0% GST": 0,
};

const TDS_SECTIONS = [
  { section: "194C", description: "Payment to Contractors (Individual/HUF)", rate: 1.0, threshold: 30000, type: "Vendor" },
  { section: "194C", description: "Payment to Contractors (Company/Firm)", rate: 2.0, threshold: 30000, type: "Vendor" },
  { section: "194J", description: "Professional or Technical Services", rate: 10.0, threshold: 30000, type: "Sub-Contractor" },
  { section: "194I", description: "Rent on Plant & Machinery", rate: 2.0, threshold: 240000, type: "Rental" },
  { section: "194H", description: "Commission or Brokerage", rate: 5.0, threshold: 15000, type: "Agent" },
];

const initialState = {
  // Invoices
  invoices: [
    {
      id: 1,
      invoiceNumber: "INV-2026-001",
      type: "Tax Invoice",
      customerId: 1,
      customerName: "City Development Corp",
      projectName: "High-Rise Tower A",
      projectId: 1,
      lineItems: [
        { description: "Foundation Work", hsnSac: "995411", quantity: 1, rate: 500000, taxRate: "18% GST" },
        { description: "Excavation", hsnSac: "995412", quantity: 1, rate: 150000, taxRate: "18% GST" },
      ],
      subtotal: 650000,
      taxAmount: 117000,
      tdsApplicable: true,
      tdsRate: 2,
      tdsAmount: 13000,
      totalAmount: 754000,
      status: "Paid",
      dueDate: "2026-02-15",
      issueDate: "2026-01-15",
      createdAt: "2026-01-15T10:00:00",
    },
    {
      id: 2,
      invoiceNumber: "INV-2026-002",
      type: "Proforma",
      customerId: 2,
      customerName: "Global Infrastructure Ltd",
      projectName: "Highway Segment 5",
      projectId: 1,
      lineItems: [
        { description: "Road Construction - Phase 1", hsnSac: "995421", quantity: 1, rate: 2500000, taxRate: "18% GST" },
      ],
      subtotal: 2500000,
      taxAmount: 450000,
      tdsApplicable: true,
      tdsRate: 2,
      tdsAmount: 50000,
      totalAmount: 2900000,
      status: "Pending",
      dueDate: "2026-03-01",
      issueDate: "2026-02-01",
      createdAt: "2026-02-01T14:30:00",
    },
    {
      id: 3,
      invoiceNumber: "INV-2026-003",
      type: "Tax Invoice",
      customerId: 3,
      customerName: "Metro Rail Corp",
      projectName: "Station Complex",
      projectId: 1,
      lineItems: [
        { description: "Structural Steel Work", hsnSac: "995413", quantity: 1, rate: 1800000, taxRate: "18% GST" },
        { description: "Concrete Work", hsnSac: "995414", quantity: 1, rate: 1200000, taxRate: "18% GST" },
      ],
      subtotal: 3000000,
      taxAmount: 540000,
      tdsApplicable: true,
      tdsRate: 2,
      tdsAmount: 60000,
      totalAmount: 3480000,
      status: "Overdue",
      dueDate: "2026-02-20",
      issueDate: "2026-01-20",
      createdAt: "2026-01-20T09:15:00",
    },
  ],

  // Customers
  customers: [
    { id: 1, name: "City Development Corp", gstin: "27AABCC1234D1ZG", project: "High-Rise Tower A", state: "MH" },
    { id: 2, name: "Global Infrastructure Ltd", gstin: "27AABCG5678E1ZH", project: "Highway Segment 5", state: "MH" },
    { id: 3, name: "Metro Rail Corp", gstin: "07AABCM9012F1ZI", project: "Station Complex", state: "DL" },
    { id: 4, name: "Residential Developers", gstin: "29AABCR3456G1ZJ", project: "Township Phase 2", state: "KA" },
  ],

  // Payments
  payments: [
    {
      id: 1,
      invoiceId: 1,
      amount: 754000,
      paymentDate: "2026-02-10",
      paymentMode: "Bank Transfer",
      reference: "TXN-2026-00123",
      status: "Completed",
    },
    {
      id: 2,
      invoiceId: 2,
      amount: 1000000,
      paymentDate: "2026-02-15",
      paymentMode: "Cheque",
      reference: "CHQ-456789",
      status: "Pending",
    },
  ],

  // TDS Configuration
  tdsConfig: {
    rates: TDS_SECTIONS,
    compliance: {
      totalDeducted: 155000,
      totalDeposited: 140000,
      pendingDeposit: 15000,
      nextDueDate: "2026-04-10",
    },
  },

  // Retention
  retentions: [
    {
      id: 1,
      invoiceId: 1,
      amount: 32500,
      retentionRate: 5,
      status: "Held",
      releaseDate: null,
      projectId: 1,
    },
    {
      id: 2,
      invoiceId: 2,
      amount: 145000,
      retentionRate: 5,
      status: "Held",
      releaseDate: null,
      projectId: 1,
    },
  ],

  // Debit/Credit Notes
  debitCreditNotes: [
    {
      id: 1,
      type: "Credit",
      noteNumber: "CN-2026-001",
      invoiceId: 1,
      amount: 50000,
      reason: "Discount on early payment",
      createdAt: "2026-02-10T10:00:00",
    },
  ],

  // Tax rates configuration
  taxRates: TAX_RATES,
  tdsRates: TDS_SECTIONS,

  // UI state
  selectedInvoice: null,
  loading: false,
  error: null,
};

const salesSlice = createSlice({
  name: "sales",
  initialState,
  reducers: {
    // Invoice actions
    addInvoice: (state, action) => {
      const invoiceCount = state.invoices.length + 1;
      const newInvoice = {
        ...action.payload,
        id: Date.now(),
        invoiceNumber: `INV-2026-${String(invoiceCount).padStart(3, "0")}`,
        createdAt: new Date().toISOString(),
      };
      state.invoices.push(newInvoice);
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
    updateInvoiceStatus: (state, action) => {
      const { id, status } = action.payload;
      const invoice = state.invoices.find((i) => i.id === id);
      if (invoice) {
        invoice.status = status;
      }
    },

    // Payment actions
    addPayment: (state, action) => {
      const newPayment = {
        ...action.payload,
        id: Date.now(),
      };
      state.payments.push(newPayment);

      // Update invoice status if fully paid
      const invoice = state.invoices.find((i) => i.id === action.payload.invoiceId);
      if (invoice) {
        const totalPaid = state.payments
          .filter((p) => p.invoiceId === invoice.id && p.status === "Completed")
          .reduce((sum, p) => sum + p.amount, 0);
        if (totalPaid >= invoice.totalAmount) {
          invoice.status = "Paid";
        }
      }
    },
    updatePaymentStatus: (state, action) => {
      const { id, status } = action.payload;
      const payment = state.payments.find((p) => p.id === id);
      if (payment) {
        payment.status = status;
      }
    },

    // TDS actions
    updateTdsRate: (state, action) => {
      const { index, rate } = action.payload;
      if (state.tdsConfig.rates[index]) {
        state.tdsConfig.rates[index].rate = rate;
      }
    },
    updateTdsCompliance: (state, action) => {
      state.tdsConfig.compliance = { ...state.tdsConfig.compliance, ...action.payload };
    },

    // Retention actions
    addRetention: (state, action) => {
      const newRetention = {
        ...action.payload,
        id: Date.now(),
        status: "Held",
        releaseDate: null,
      };
      state.retentions.push(newRetention);
    },
    releaseRetention: (state, action) => {
      const retention = state.retentions.find((r) => r.id === action.payload);
      if (retention) {
        retention.status = "Released";
        retention.releaseDate = new Date().toISOString();
      }
    },

    // Debit/Credit notes
    addDebitCreditNote: (state, action) => {
      const noteCount = state.debitCreditNotes.length + 1;
      const prefix = action.payload.type === "Credit" ? "CN" : "DN";
      const newNote = {
        ...action.payload,
        id: Date.now(),
        noteNumber: `${prefix}-2026-${String(noteCount).padStart(3, "0")}`,
        createdAt: new Date().toISOString(),
      };
      state.debitCreditNotes.push(newNote);
    },

    // Selection
    setSelectedInvoice: (state, action) => {
      state.selectedInvoice = action.payload;
    },
    clearSelection: (state) => {
      state.selectedInvoice = null;
    },

    // Loading state
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  addInvoice,
  updateInvoice,
  deleteInvoice,
  updateInvoiceStatus,
  addPayment,
  updatePaymentStatus,
  updateTdsRate,
  updateTdsCompliance,
  addRetention,
  releaseRetention,
  addDebitCreditNote,
  setSelectedInvoice,
  clearSelection,
  setLoading,
  setError,
} = salesSlice.actions;

export default salesSlice.reducer;
