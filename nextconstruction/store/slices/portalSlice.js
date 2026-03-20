"use client";

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  // Client Data
  clientInfo: {
    clientName: "Acme Corporation",
    entityType: "Client",
    currentProject: "Project Titan: Q4 System Integration",
    verificationStatus: "Verified",
  },

  clientKpis: [
    { id: 1, title: "Budget Utilized", value: "65%", icon: "BarChart2", color: "text-blue-500", bg: "bg-blue-100" },
    { id: 2, title: "Milestones Completed", value: "4/6", icon: "CheckCircle", color: "text-green-500", bg: "bg-green-100" },
    { id: 3, title: "Project Health", value: "On Track", icon: "TrendingUp", color: "text-green-500", bg: "bg-green-100" },
    { id: 4, title: "Pending Feedback", value: "1 item", icon: "MessageSquare", color: "text-yellow-500", bg: "bg-yellow-100" },
  ],

  milestones: [
    { id: 1, name: "Initial Planning & Scoping", status: "Completed", date: "2025-08-15", detail: "Scope finalized and signed off." },
    { id: 2, name: "System Architecture Design", status: "Completed", date: "2025-09-10", detail: "High-level design approved." },
    { id: 3, name: "Module A Development", status: "In Progress", date: "2025-10-30", detail: "80% complete, entering UAT." },
    { id: 4, name: "Module B Development", status: "Upcoming", date: "2025-11-20", detail: "Dependencies from Module A required." },
    { id: 5, name: "Client Training & Handoff", status: "Upcoming", date: "2025-12-05", detail: "Schedule pending completion of development." },
  ],

  clientReports: [
    { id: "R-001", name: "Weekly Progress Report - Oct 25", date: "2025-10-26", type: "Progress", link: "#" },
    { id: "R-002", name: "Financial Summary - Sep 2025", date: "2025-10-01", type: "Financial", link: "#" },
    { id: "R-003", name: "Scope Change Log", date: "2025-09-15", type: "Log", link: "#" },
  ],

  clientFeedback: [],

  // Vendor Data
  vendorInfo: {
    vendorName: "Global Tech Solutions",
    entityType: "Vendor",
    currentContract: "Service Agreement #VTS-1209",
    verificationStatus: "Auto-Verified",
  },

  vendorKpis: [
    { id: 1, title: "Total Invoiced Value", value: "$125k", icon: "DollarSign", color: "text-green-500", bg: "bg-green-100" },
    { id: 2, title: "Outstanding Payments", value: "$25k", icon: "Clock", color: "text-red-500", bg: "bg-red-100" },
    { id: 3, title: "Available Resources", value: "10", icon: "Users", color: "text-blue-500", bg: "bg-blue-100" },
    { id: 4, title: "Open Tickets", value: "3", icon: "HardHat", color: "text-yellow-500", bg: "bg-yellow-100" },
  ],

  invoices: [
    { id: "INV-101", name: "October Services - Q4", amount: "$45,000", status: "Paid", date: "2025-10-30", link: "#" },
    { id: "INV-102", name: "September Services - Q4", amount: "$25,000", status: "Pending", date: "2025-09-30", link: "#" },
    { id: "INV-103", name: "Aug Services - Q4 (Reimbursable)", amount: "$5,000", status: "Paid", date: "2025-08-30", link: "#" },
  ],

  resources: [
    { id: 1, name: "John Smith", role: "Senior Developer", project: "Module A", hours: 40 },
    { id: 2, name: "Jane Doe", role: "QA Engineer", project: "Testing", hours: 35 },
    { id: 3, name: "Mike Johnson", role: "DevOps", project: "Infrastructure", hours: 32 },
  ],

  // Active View
  activeView: "Client", // "Client" or "Vendor"
};

const portalSlice = createSlice({
  name: "portal",
  initialState,
  reducers: {
    setActiveView: (state, action) => {
      state.activeView = action.payload;
    },

    // Milestones
    addMilestone: (state, action) => {
      const id = state.milestones.length + 1;
      state.milestones.push({ ...action.payload, id });
    },
    updateMilestone: (state, action) => {
      const index = state.milestones.findIndex((m) => m.id === action.payload.id);
      if (index !== -1) {
        state.milestones[index] = { ...state.milestones[index], ...action.payload };
      }
    },
    deleteMilestone: (state, action) => {
      state.milestones = state.milestones.filter((m) => m.id !== action.payload);
    },

    // Reports
    addReport: (state, action) => {
      const id = `R-${String(state.clientReports.length + 1).padStart(3, "0")}`;
      state.clientReports.push({ ...action.payload, id });
    },
    deleteReport: (state, action) => {
      state.clientReports = state.clientReports.filter((r) => r.id !== action.payload);
    },

    // Feedback
    addFeedback: (state, action) => {
      const id = state.clientFeedback.length + 1;
      state.clientFeedback.push({
        id,
        text: action.payload,
        date: new Date().toISOString().split("T")[0],
        status: "Submitted",
      });
    },

    // Invoices
    addInvoice: (state, action) => {
      const id = `INV-${String(state.invoices.length + 100).padStart(3, "0")}`;
      state.invoices.push({ ...action.payload, id });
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

    // Resources
    addResource: (state, action) => {
      const id = state.resources.length + 1;
      state.resources.push({ ...action.payload, id });
    },
    updateResource: (state, action) => {
      const index = state.resources.findIndex((r) => r.id === action.payload.id);
      if (index !== -1) {
        state.resources[index] = { ...state.resources[index], ...action.payload };
      }
    },
    deleteResource: (state, action) => {
      state.resources = state.resources.filter((r) => r.id !== action.payload);
    },
  },
});

export const {
  setActiveView,
  addMilestone,
  updateMilestone,
  deleteMilestone,
  addReport,
  deleteReport,
  addFeedback,
  addInvoice,
  updateInvoice,
  deleteInvoice,
  addResource,
  updateResource,
  deleteResource,
} = portalSlice.actions;

export default portalSlice.reducer;
