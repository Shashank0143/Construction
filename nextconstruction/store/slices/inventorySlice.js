"use client";

import { createSlice } from "@reduxjs/toolkit";

const UNIT_OPTIONS = ["PCS", "KG", "LTR", "MTR", "BOX", "NOS"];

const initialState = {
  // Inventory items
  items: [
    {
      id: 1,
      name: "Cement (50kg bags)",
      unit: "PCS",
      currentStock: 500,
      minLevel: 100,
      category: "Construction Materials",
      projectId: 1,
      createdAt: "2026-01-15T10:30:00",
      createdBy: { name: "John Smith", role: "Admin" },
    },
    {
      id: 2,
      name: "Steel Rods (12mm)",
      unit: "KG",
      currentStock: 2500,
      minLevel: 500,
      category: "Construction Materials",
      projectId: 1,
      createdAt: "2026-01-16T09:00:00",
      createdBy: { name: "Sarah Johnson", role: "Manager" },
    },
    {
      id: 3,
      name: "Sand",
      unit: "MTR",
      currentStock: 150,
      minLevel: 50,
      category: "Construction Materials",
      projectId: 1,
      createdAt: "2026-01-17T14:20:00",
      createdBy: { name: "John Smith", role: "Admin" },
    },
    {
      id: 4,
      name: "Bricks",
      unit: "PCS",
      currentStock: 10000,
      minLevel: 2000,
      category: "Construction Materials",
      projectId: 1,
      createdAt: "2026-01-18T11:45:00",
      createdBy: { name: "Mike Chen", role: "Supervisor" },
    },
    {
      id: 5,
      name: "Paint (20L)",
      unit: "PCS",
      currentStock: 50,
      minLevel: 20,
      category: "Finishing",
      projectId: 1,
      createdAt: "2026-01-20T08:30:00",
      createdBy: { name: "Emily Davis", role: "Admin" },
    },
    {
      id: 6,
      name: "PVC Pipes (4 inch)",
      unit: "MTR",
      currentStock: 200,
      minLevel: 50,
      category: "Plumbing",
      projectId: 1,
      createdAt: "2026-01-22T16:00:00",
      createdBy: { name: "Robert Wilson", role: "Manager" },
    },
  ],

  // Issued items
  issues: [
    {
      id: 1,
      itemId: 1,
      quantity: 50,
      returnedQuantity: 10,
      issuedTo: { name: "Worker A", role: "Laborer" },
      issuedBy: { name: "John Smith", role: "Admin" },
      type: "Internal",
      status: "Partial Return",
      projectId: 1,
      createdAt: "2026-02-01T09:00:00",
    },
    {
      id: 2,
      itemId: 2,
      quantity: 500,
      returnedQuantity: 0,
      issuedTo: { name: "Contractor B", role: "Subcontractor" },
      issuedBy: { name: "Sarah Johnson", role: "Manager" },
      type: "Subcontractor",
      status: "Pending",
      projectId: 1,
      createdAt: "2026-02-02T10:30:00",
    },
    {
      id: 3,
      itemId: 3,
      quantity: 20,
      returnedQuantity: 20,
      issuedTo: { name: "Worker C", role: "Mason" },
      issuedBy: { name: "Mike Chen", role: "Supervisor" },
      type: "Internal",
      status: "Returned",
      projectId: 1,
      createdAt: "2026-02-03T11:15:00",
    },
    {
      id: 4,
      itemId: 4,
      quantity: 1000,
      returnedQuantity: 200,
      issuedTo: { name: "Team D", role: "Construction" },
      issuedBy: { name: "Emily Davis", role: "Admin" },
      type: "Internal",
      status: "Partial Return",
      projectId: 1,
      createdAt: "2026-02-05T14:00:00",
    },
  ],

  // Returns
  returns: [
    {
      id: 1,
      issueId: 1,
      itemId: 1,
      quantity: 10,
      returnedBy: { name: "Worker A", role: "Laborer" },
      receivedBy: { name: "John Smith", role: "Admin" },
      condition: "Good",
      createdAt: "2026-02-10T09:30:00",
    },
    {
      id: 2,
      issueId: 3,
      itemId: 3,
      quantity: 20,
      returnedBy: { name: "Worker C", role: "Mason" },
      receivedBy: { name: "Mike Chen", role: "Supervisor" },
      condition: "Good",
      createdAt: "2026-02-12T15:00:00",
    },
    {
      id: 3,
      issueId: 4,
      itemId: 4,
      quantity: 200,
      returnedBy: { name: "Team D", role: "Construction" },
      receivedBy: { name: "Emily Davis", role: "Admin" },
      condition: "Damaged",
      createdAt: "2026-02-15T11:00:00",
    },
  ],

  // Subcontractor stock
  subcontractorStock: [
    {
      id: 1,
      itemId: 2,
      quantity: 500,
      subcontractor: { id: 1, name: "ABC Construction" },
      projectId: 1,
      depositedAt: "2026-02-02T10:30:00",
    },
    {
      id: 2,
      itemId: 1,
      quantity: 100,
      subcontractor: { id: 2, name: "XYZ Builders" },
      projectId: 1,
      depositedAt: "2026-02-08T14:00:00",
    },
    {
      id: 3,
      itemId: 6,
      quantity: 50,
      subcontractor: { id: 1, name: "ABC Construction" },
      projectId: 1,
      depositedAt: "2026-02-10T09:00:00",
    },
  ],

  // Unit options
  unitOptions: UNIT_OPTIONS,

  // UI state
  selectedItem: null,
  selectedIssue: null,
  loading: false,
  error: null,
};

const inventorySlice = createSlice({
  name: "inventory",
  initialState,
  reducers: {
    // Item actions
    addItem: (state, action) => {
      const newItem = {
        ...action.payload,
        id: action.payload._uniqueOffset || Date.now() + Math.random(),
        currentStock: Number(action.payload.currentStock) || 0,
        minLevel: Number(action.payload.minLevel) || 0,
        createdAt: new Date().toISOString(),
      };
      delete newItem._uniqueOffset;
      state.items.push(newItem);
    },
    updateItem: (state, action) => {
      const index = state.items.findIndex((i) => i.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = {
          ...state.items[index],
          ...action.payload,
          currentStock: Number(action.payload.currentStock) || state.items[index].currentStock,
          minLevel: Number(action.payload.minLevel) || state.items[index].minLevel,
        };
      }
    },
    deleteItem: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },

    // Issue actions
    issueItem: (state, action) => {
      const newIssue = {
        ...action.payload,
        id: Date.now(),
        returnedQuantity: 0,
        status: "Pending",
        createdAt: new Date().toISOString(),
      };
      state.issues.push(newIssue);

      // Update item stock
      const item = state.items.find((i) => i.id === action.payload.itemId);
      if (item) {
        item.currentStock -= action.payload.quantity;
      }
    },
    updateIssue: (state, action) => {
      const index = state.issues.findIndex((i) => i.id === action.payload.id);
      if (index !== -1) {
        state.issues[index] = { ...state.issues[index], ...action.payload };
      }
    },

    // Return actions
    returnItem: (state, action) => {
      const newReturn = {
        ...action.payload,
        id: Date.now(),
        createdAt: new Date().toISOString(),
      };
      state.returns.push(newReturn);

      // Update issue returned quantity
      const issue = state.issues.find((i) => i.id === action.payload.issueId);
      if (issue) {
        issue.returnedQuantity += action.payload.quantity;
        if (issue.returnedQuantity >= issue.quantity) {
          issue.status = "Returned";
        } else {
          issue.status = "Partial Return";
        }
      }

      // Update item stock
      const item = state.items.find((i) => i.id === action.payload.itemId);
      if (item) {
        item.currentStock += action.payload.quantity;
      }
    },

    // Subcontractor stock actions
    depositToSubcontractor: (state, action) => {
      const newDeposit = {
        ...action.payload,
        id: Date.now(),
        depositedAt: new Date().toISOString(),
      };
      state.subcontractorStock.push(newDeposit);
    },

    // Selection actions
    setSelectedItem: (state, action) => {
      state.selectedItem = action.payload;
    },
    setSelectedIssue: (state, action) => {
      state.selectedIssue = action.payload;
    },
    clearSelection: (state) => {
      state.selectedItem = null;
      state.selectedIssue = null;
    },

    // Set items from API
    setItems: (state, action) => {
      state.items = action.payload;
    },
    setIssues: (state, action) => {
      state.issues = action.payload;
    },
    setReturns: (state, action) => {
      state.returns = action.payload;
    },
    setSubcontractorStock: (state, action) => {
      state.subcontractorStock = action.payload;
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
  addItem,
  updateItem,
  deleteItem,
  issueItem,
  updateIssue,
  returnItem,
  depositToSubcontractor,
  setSelectedItem,
  setSelectedIssue,
  clearSelection,
  setItems,
  setIssues,
  setReturns,
  setSubcontractorStock,
  setLoading,
  setError,
} = inventorySlice.actions;

export default inventorySlice.reducer;
