"use client";

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  suppliers: [
    {
      id: 1,
      name: "Steel Works Inc.",
      email: "contact@steelworks.com",
      phone: "+1 (555) 123-4567",
      category: "Steel & Metals",
      status: "Active",
      rating: 4.8,
      address: "123 Industrial Ave, Chicago, IL",
      totalOrders: 45,
      totalValue: 2500000,
      lastOrderDate: "2026-03-10",
      contactPerson: "James Anderson",
    },
    {
      id: 2,
      name: "Concrete Solutions Ltd.",
      email: "info@concretesolutions.com",
      phone: "+1 (555) 234-5678",
      category: "Concrete & Cement",
      status: "Active",
      rating: 4.5,
      address: "456 Builder Blvd, Houston, TX",
      totalOrders: 38,
      totalValue: 1800000,
      lastOrderDate: "2026-03-08",
      contactPerson: "Maria Garcia",
    },
    {
      id: 3,
      name: "ElectroPro Systems",
      email: "sales@electropro.com",
      phone: "+1 (555) 345-6789",
      category: "Electrical",
      status: "Active",
      rating: 4.7,
      address: "789 Tech Park, San Jose, CA",
      totalOrders: 52,
      totalValue: 3200000,
      lastOrderDate: "2026-03-12",
      contactPerson: "David Chen",
    },
    {
      id: 4,
      name: "PlumbRight Co.",
      email: "orders@plumbright.com",
      phone: "+1 (555) 456-7890",
      category: "Plumbing",
      status: "Pending",
      rating: 4.2,
      address: "321 Water St, Phoenix, AZ",
      totalOrders: 15,
      totalValue: 450000,
      lastOrderDate: "2026-02-28",
      contactPerson: "Lisa Thompson",
    },
    {
      id: 5,
      name: "BuildMart Supplies",
      email: "support@buildmart.com",
      phone: "+1 (555) 567-8901",
      category: "General Supplies",
      status: "Suspended",
      rating: 3.5,
      address: "654 Commerce Way, Dallas, TX",
      totalOrders: 8,
      totalValue: 120000,
      lastOrderDate: "2026-01-15",
      contactPerson: "Tom Wilson",
    },
    {
      id: 6,
      name: "SafetyFirst Equipment",
      email: "sales@safetyfirst.com",
      phone: "+1 (555) 678-9012",
      category: "Safety Equipment",
      status: "Active",
      rating: 4.9,
      address: "987 Safety Lane, Atlanta, GA",
      totalOrders: 28,
      totalValue: 680000,
      lastOrderDate: "2026-03-11",
      contactPerson: "Karen Miller",
    },
  ],
  selectedSupplier: null,
  filters: {
    category: "all",
    status: "all",
    search: "",
  },
  loading: false,
  error: null,
};

const suppliersSlice = createSlice({
  name: "suppliers",
  initialState,
  reducers: {
    setSuppliers: (state, action) => {
      state.suppliers = action.payload;
    },
    addSupplier: (state, action) => {
      state.suppliers.push({
        ...action.payload,
        id: Date.now(),
        totalOrders: 0,
        totalValue: 0,
        lastOrderDate: null,
      });
    },
    updateSupplier: (state, action) => {
      const index = state.suppliers.findIndex((s) => s.id === action.payload.id);
      if (index !== -1) {
        state.suppliers[index] = { ...state.suppliers[index], ...action.payload };
      }
    },
    deleteSupplier: (state, action) => {
      state.suppliers = state.suppliers.filter((s) => s.id !== action.payload);
    },
    selectSupplier: (state, action) => {
      state.selectedSupplier = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    updateSupplierStatus: (state, action) => {
      const { id, status } = action.payload;
      const supplier = state.suppliers.find((s) => s.id === id);
      if (supplier) {
        supplier.status = status;
      }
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
  setSuppliers,
  addSupplier,
  updateSupplier,
  deleteSupplier,
  selectSupplier,
  setFilters,
  updateSupplierStatus,
  setLoading,
  setError,
} = suppliersSlice.actions;

export default suppliersSlice.reducer;
