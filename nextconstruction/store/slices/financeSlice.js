"use client";

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  // Active Report Tab
  activeReport: "generalLedger",

  // General Ledger Data
  ledgerEntries: [
    { id: 1, date: "2025-11-01", account: "Cash", description: "Initial deposit", debit: 10000, credit: 0, balance: 10000 },
    { id: 2, date: "2025-11-02", account: "Office Supplies", description: "Purchase paper", debit: 150, credit: 0, balance: 9850 },
    { id: 3, date: "2025-11-02", account: "Cash", description: "Paid for supplies", debit: 0, credit: 150, balance: 9850 },
    { id: 4, date: "2025-11-03", account: "Sales Revenue", description: "Client project payment", debit: 0, credit: 5000, balance: 14850 },
    { id: 5, date: "2025-11-03", account: "Cash", description: "Received client payment", debit: 5000, credit: 0, balance: 14850 },
    { id: 6, date: "2025-11-04", account: "Rent Expense", description: "Paid November rent", debit: 1200, credit: 0, balance: 13650 },
    { id: 7, date: "2025-11-04", account: "Cash", description: "Paid November rent", debit: 0, credit: 1200, balance: 13650 },
  ],

  // Budget Data
  budgetItems: [
    { id: 1, category: "01 - Site Preparation", budget: 50000, actual: 48500 },
    { id: 2, category: "02 - Concrete & Foundation", budget: 150000, actual: 155000 },
    { id: 3, category: "03 - Framing & Structural", budget: 120000, actual: 115000 },
    { id: 4, category: "04 - Electrical", budget: 80000, actual: 75000 },
    { id: 5, category: "05 - Plumbing", budget: 70000, actual: 72500 },
    { id: 6, category: "06 - Interior Finishes", budget: 100000, actual: 90000 },
    { id: 7, category: "07 - Contingency", budget: 30000, actual: 5000 },
  ],

  // Bank Accounts Data
  bankAccounts: [
    { id: 1, accountName: "Main Operating Account", bank: "First National Bank", accountNumber: "****1234", balance: 250000, type: "Checking" },
    { id: 2, accountName: "Payroll Account", bank: "First National Bank", accountNumber: "****5678", balance: 75000, type: "Checking" },
    { id: 3, accountName: "Reserve Fund", bank: "State Credit Union", accountNumber: "****9012", balance: 150000, type: "Savings" },
  ],
  bankTransactions: [
    { id: 1, date: "2025-11-01", description: "ACH Deposit - Client A", withdrawal: 0, deposit: 5000, balance: 15000, status: "Reconciled", account: "Main Checking (***1234)" },
    { id: 2, date: "2025-11-01", description: "Wire Transfer - Supplier X", withdrawal: 2500, deposit: 0, balance: 12500, status: "Reconciled", account: "Main Checking (***1234)" },
    { id: 3, date: "2025-11-02", description: "Bank Service Fee", withdrawal: 50, deposit: 0, balance: 12450, status: "Unreconciled", account: "Main Checking (***1234)" },
    { id: 4, date: "2025-11-03", description: "Check #1045 - Rent", withdrawal: 1200, deposit: 0, balance: 11250, status: "Reconciled", account: "Main Checking (***1234)" },
    { id: 5, date: "2025-11-04", description: "POS Purchase - Office Depot", withdrawal: 135.50, deposit: 0, balance: 11114.50, status: "Unreconciled", account: "Main Checking (***1234)" },
    { id: 6, date: "2025-11-05", description: "ACH Deposit - Client B", withdrawal: 0, deposit: 3200, balance: 14314.50, status: "Reconciled", account: "Main Checking (***1234)" },
  ],

  // Cash Flow Data
  cashFlow: {
    operatingActivities: [
      { id: "op1", description: "Net Income (from P&L)", amount: 150000 },
      { id: "op2", description: "Depreciation & Amortization", amount: 25000 },
      { id: "op3", description: "Increase in Accounts Receivable", amount: -30000 },
      { id: "op4", description: "Increase in Accounts Payable", amount: 15000 },
    ],
    investingActivities: [
      { id: "inv1", description: "Purchase of Equipment", amount: -75000 },
      { id: "inv2", description: "Sale of old vehicle", amount: 8000 },
    ],
    financingActivities: [
      { id: "fin1", description: "Bank Loan Received", amount: 100000 },
      { id: "fin2", description: "Loan Repayment (Principal)", amount: -20000 },
      { id: "fin3", description: "Owner Contribution", amount: 5000 },
    ],
    cashAtStart: 50000,
  },

  // Tax Data
  taxRecords: [
    { id: 1, taxType: "GST", period: "Q4 2025", taxable: 500000, rate: 18, amount: 90000, status: "Pending", dueDate: "2026-01-15" },
    { id: 2, taxType: "TDS", period: "Nov 2025", taxable: 120000, rate: 10, amount: 12000, status: "Paid", dueDate: "2025-12-07" },
    { id: 3, taxType: "Income Tax", period: "FY 2025-26", taxable: 800000, rate: 25, amount: 200000, status: "Advance Paid", dueDate: "2026-03-15" },
    { id: 4, taxType: "Professional Tax", period: "Nov 2025", taxable: 50000, rate: 2.5, amount: 1250, status: "Paid", dueDate: "2025-12-10" },
  ],

  // Accounting Records
  journalEntries: [
    { id: 1, date: "2025-11-01", reference: "JE-001", description: "Opening Balance Entry", debits: 250000, credits: 250000, status: "Posted" },
    { id: 2, date: "2025-11-02", reference: "JE-002", description: "Material Purchase", debits: 45000, credits: 45000, status: "Posted" },
    { id: 3, date: "2025-11-03", reference: "JE-003", description: "Revenue Recognition", debits: 75000, credits: 75000, status: "Draft" },
  ],

  // Contract Wise Consumable Stock
  contractConsumables: [
    { id: 1, contract: "Project Alpha", item: "Cement Bags", issued: 500, returned: 0, consumed: 480, balance: 20 },
    { id: 2, contract: "Project Alpha", item: "Steel Rods (Ton)", issued: 25, returned: 0, consumed: 22, balance: 3 },
    { id: 3, contract: "Project Beta", item: "Cement Bags", issued: 300, returned: 50, consumed: 200, balance: 50 },
    { id: 4, contract: "Project Beta", item: "Bricks (1000s)", issued: 150, returned: 10, consumed: 120, balance: 20 },
  ],

  // Daily Progress Labour Report
  dailyLabourReports: [
    { id: 1, date: "2025-11-04", project: "Project Alpha", category: "Mason", count: 15, hours: 120, wages: 18000 },
    { id: 2, date: "2025-11-04", project: "Project Alpha", category: "Helper", count: 25, hours: 200, wages: 20000 },
    { id: 3, date: "2025-11-04", project: "Project Beta", category: "Carpenter", count: 8, hours: 64, wages: 12800 },
    { id: 4, date: "2025-11-03", project: "Project Alpha", category: "Mason", count: 14, hours: 112, wages: 16800 },
  ],

  // Employee Attendance
  employeeAttendance: [
    { id: 1, employeeId: "EMP-001", name: "John Smith", date: "2025-11-04", checkIn: "08:00", checkOut: "17:00", hours: 9, status: "Present" },
    { id: 2, employeeId: "EMP-002", name: "Jane Doe", date: "2025-11-04", checkIn: "08:30", checkOut: "17:30", hours: 9, status: "Present" },
    { id: 3, employeeId: "EMP-003", name: "Mike Johnson", date: "2025-11-04", checkIn: null, checkOut: null, hours: 0, status: "Absent" },
    { id: 4, employeeId: "EMP-004", name: "Sarah Williams", date: "2025-11-04", checkIn: "09:00", checkOut: "13:00", hours: 4, status: "Half Day" },
  ],

  // General Consumable Stock
  generalConsumables: [
    { id: 1, item: "Cement (Bags)", opening: 1000, received: 500, issued: 780, closing: 720, unitPrice: 350 },
    { id: 2, item: "Steel Rods (Ton)", opening: 50, received: 30, issued: 47, closing: 33, unitPrice: 55000 },
    { id: 3, item: "Sand (Cu.M)", opening: 200, received: 150, issued: 280, closing: 70, unitPrice: 1200 },
    { id: 4, item: "Bricks (1000s)", opening: 500, received: 200, issued: 470, closing: 230, unitPrice: 8000 },
  ],

  // Filters
  filters: {
    startDate: null,
    endDate: null,
    account: "all",
    project: "all",
    period: "all",
  },
};

const financeSlice = createSlice({
  name: "finance",
  initialState,
  reducers: {
    setActiveReport: (state, action) => {
      state.activeReport = action.payload;
    },

    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },

    // Ledger CRUD
    addLedgerEntry: (state, action) => {
      const id = state.ledgerEntries.length + 1;
      state.ledgerEntries.push({ ...action.payload, id });
    },
    updateLedgerEntry: (state, action) => {
      const index = state.ledgerEntries.findIndex((e) => e.id === action.payload.id);
      if (index !== -1) {
        state.ledgerEntries[index] = { ...state.ledgerEntries[index], ...action.payload };
      }
    },
    deleteLedgerEntry: (state, action) => {
      state.ledgerEntries = state.ledgerEntries.filter((e) => e.id !== action.payload);
    },

    // Budget CRUD
    addBudgetItem: (state, action) => {
      const id = state.budgetItems.length + 1;
      state.budgetItems.push({ ...action.payload, id });
    },
    updateBudgetItem: (state, action) => {
      const index = state.budgetItems.findIndex((b) => b.id === action.payload.id);
      if (index !== -1) {
        state.budgetItems[index] = { ...state.budgetItems[index], ...action.payload };
      }
    },
    deleteBudgetItem: (state, action) => {
      state.budgetItems = state.budgetItems.filter((b) => b.id !== action.payload);
    },

    // Bank Transactions
    addBankTransaction: (state, action) => {
      const id = state.bankTransactions.length + 1;
      state.bankTransactions.push({ ...action.payload, id });
    },

    // Tax Records
    addTaxRecord: (state, action) => {
      const id = state.taxRecords.length + 1;
      state.taxRecords.push({ ...action.payload, id });
    },
    updateTaxRecord: (state, action) => {
      const index = state.taxRecords.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.taxRecords[index] = { ...state.taxRecords[index], ...action.payload };
      }
    },

    // Journal Entries
    addJournalEntry: (state, action) => {
      const id = state.journalEntries.length + 1;
      const reference = `JE-${String(id).padStart(3, "0")}`;
      state.journalEntries.push({ ...action.payload, id, reference });
    },

    // Daily Labour Reports
    addDailyLabourReport: (state, action) => {
      const id = state.dailyLabourReports.length + 1;
      state.dailyLabourReports.push({ ...action.payload, id });
    },

    // Attendance Records
    updateAttendance: (state, action) => {
      const index = state.employeeAttendance.findIndex((a) => a.id === action.payload.id);
      if (index !== -1) {
        state.employeeAttendance[index] = { ...state.employeeAttendance[index], ...action.payload };
      }
    },
  },
});

export const {
  setActiveReport,
  setFilters,
  addLedgerEntry,
  updateLedgerEntry,
  deleteLedgerEntry,
  addBudgetItem,
  updateBudgetItem,
  deleteBudgetItem,
  addBankTransaction,
  addTaxRecord,
  updateTaxRecord,
  addJournalEntry,
  addDailyLabourReport,
  updateAttendance,
} = financeSlice.actions;

export default financeSlice.reducer;
