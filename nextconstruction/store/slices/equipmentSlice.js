"use client";

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  // Equipment inventory/registry
  equipment: [
    {
      id: 1,
      name: "Excavator CAT320",
      category: "Heavy Machinery",
      serialNumber: "CAT-EX-001",
      purchaseDate: "2023-05-15",
      purchasePrice: 250000,
      status: "Available",
      location: "Main Warehouse",
      lastMaintenance: "2025-09-01",
      nextMaintenance: "2025-12-01",
    },
    {
      id: 2,
      name: "Concrete Mixer X120",
      category: "Mixing Equipment",
      serialNumber: "CMX-120-002",
      purchaseDate: "2024-01-20",
      purchasePrice: 15000,
      status: "In Use",
      location: "Site A - Tower Project",
      lastMaintenance: "2025-08-15",
      nextMaintenance: "2025-11-15",
    },
    {
      id: 3,
      name: "Welding Machine WM-450",
      category: "Welding Equipment",
      serialNumber: "WM-450-003",
      purchaseDate: "2024-03-10",
      purchasePrice: 5000,
      status: "Available",
      location: "Tool Storage B",
      lastMaintenance: "2025-10-01",
      nextMaintenance: "2026-01-01",
    },
    {
      id: 4,
      name: "Tower Crane TC-500",
      category: "Heavy Machinery",
      serialNumber: "TC-500-004",
      purchaseDate: "2022-11-01",
      purchasePrice: 500000,
      status: "In Use",
      location: "Site B - Commercial Complex",
      lastMaintenance: "2025-07-20",
      nextMaintenance: "2025-10-20",
    },
    {
      id: 5,
      name: "Scaffolding Set A",
      category: "Safety Equipment",
      serialNumber: "SCF-SET-005",
      purchaseDate: "2023-08-01",
      purchasePrice: 8000,
      status: "Under Maintenance",
      location: "Maintenance Workshop",
      lastMaintenance: "2025-10-05",
      nextMaintenance: "2026-01-05",
    },
  ],

  // Issue & Return records
  issueRecords: [
    {
      id: 1,
      equipmentId: 2,
      equipmentName: "Concrete Mixer X120",
      issuedTo: "Amit Sharma",
      issueDate: "2025-10-01",
      expectedReturnDate: "2025-10-15",
      returned: false,
      actualReturnDate: null,
      project: "Tower Project A",
      notes: "For foundation work",
    },
    {
      id: 2,
      equipmentId: 4,
      equipmentName: "Tower Crane TC-500",
      issuedTo: "Ravi Kumar",
      issueDate: "2025-09-15",
      expectedReturnDate: "2025-12-15",
      returned: false,
      actualReturnDate: null,
      project: "Commercial Complex B",
      notes: "Long-term assignment",
    },
    {
      id: 3,
      equipmentId: 1,
      equipmentName: "Excavator CAT320",
      issuedTo: "Suresh Patel",
      issueDate: "2025-08-01",
      expectedReturnDate: "2025-09-30",
      returned: true,
      actualReturnDate: "2025-09-28",
      project: "Residential Phase 1",
      notes: "Earthwork completed",
    },
  ],

  // Maintenance records
  maintenanceRecords: [
    {
      id: 1,
      equipmentId: 5,
      equipmentName: "Scaffolding Set A",
      maintenanceType: "Repair",
      description: "Replacing damaged joints and safety locks",
      startDate: "2025-10-05",
      completionDate: null,
      cost: 1200,
      technician: "Workshop Team",
      status: "In Progress",
    },
    {
      id: 2,
      equipmentId: 1,
      equipmentName: "Excavator CAT320",
      maintenanceType: "Scheduled",
      description: "Oil change, filter replacement, hydraulic check",
      startDate: "2025-09-01",
      completionDate: "2025-09-02",
      cost: 3500,
      technician: "CAT Service Center",
      status: "Completed",
    },
    {
      id: 3,
      equipmentId: 3,
      equipmentName: "Welding Machine WM-450",
      maintenanceType: "Scheduled",
      description: "Annual calibration and safety inspection",
      startDate: "2025-10-01",
      completionDate: "2025-10-01",
      cost: 500,
      technician: "Internal Team",
      status: "Completed",
    },
  ],

  // Equipment categories
  categories: [
    "Heavy Machinery",
    "Mixing Equipment",
    "Welding Equipment",
    "Safety Equipment",
    "Power Tools",
    "Measurement Tools",
    "Transportation",
    "Lifting Equipment",
  ],
};

const equipmentSlice = createSlice({
  name: "equipment",
  initialState,
  reducers: {
    // Equipment CRUD
    addEquipment: (state, action) => {
      state.equipment.push({
        ...action.payload,
        id: Date.now(),
      });
    },
    updateEquipment: (state, action) => {
      const index = state.equipment.findIndex((e) => e.id === action.payload.id);
      if (index !== -1) {
        state.equipment[index] = action.payload;
      }
    },
    deleteEquipment: (state, action) => {
      state.equipment = state.equipment.filter((e) => e.id !== action.payload);
    },

    // Issue Records CRUD
    addIssueRecord: (state, action) => {
      state.issueRecords.push({
        ...action.payload,
        id: Date.now(),
        returned: false,
        actualReturnDate: null,
      });
      // Update equipment status
      const eqIndex = state.equipment.findIndex(
        (e) => e.id === action.payload.equipmentId
      );
      if (eqIndex !== -1) {
        state.equipment[eqIndex].status = "In Use";
        state.equipment[eqIndex].location = action.payload.project;
      }
    },
    markReturned: (state, action) => {
      const { id, actualReturnDate } = action.payload;
      const record = state.issueRecords.find((r) => r.id === id);
      if (record) {
        record.returned = true;
        record.actualReturnDate = actualReturnDate;
        // Update equipment status
        const eqIndex = state.equipment.findIndex(
          (e) => e.id === record.equipmentId
        );
        if (eqIndex !== -1) {
          state.equipment[eqIndex].status = "Available";
          state.equipment[eqIndex].location = "Main Warehouse";
        }
      }
    },
    deleteIssueRecord: (state, action) => {
      state.issueRecords = state.issueRecords.filter(
        (r) => r.id !== action.payload
      );
    },

    // Maintenance Records CRUD
    addMaintenanceRecord: (state, action) => {
      state.maintenanceRecords.push({
        ...action.payload,
        id: Date.now(),
      });
      // Update equipment status if maintenance started
      if (action.payload.status === "In Progress") {
        const eqIndex = state.equipment.findIndex(
          (e) => e.id === action.payload.equipmentId
        );
        if (eqIndex !== -1) {
          state.equipment[eqIndex].status = "Under Maintenance";
        }
      }
    },
    updateMaintenanceRecord: (state, action) => {
      const index = state.maintenanceRecords.findIndex(
        (m) => m.id === action.payload.id
      );
      if (index !== -1) {
        state.maintenanceRecords[index] = action.payload;
        // If completed, update equipment
        if (action.payload.status === "Completed") {
          const eqIndex = state.equipment.findIndex(
            (e) => e.id === action.payload.equipmentId
          );
          if (eqIndex !== -1) {
            state.equipment[eqIndex].status = "Available";
            state.equipment[eqIndex].lastMaintenance = action.payload.completionDate;
          }
        }
      }
    },
    deleteMaintenanceRecord: (state, action) => {
      state.maintenanceRecords = state.maintenanceRecords.filter(
        (m) => m.id !== action.payload
      );
    },

    // Category management
    addCategory: (state, action) => {
      if (!state.categories.includes(action.payload)) {
        state.categories.push(action.payload);
      }
    },
  },
});

export const {
  addEquipment,
  updateEquipment,
  deleteEquipment,
  addIssueRecord,
  markReturned,
  deleteIssueRecord,
  addMaintenanceRecord,
  updateMaintenanceRecord,
  deleteMaintenanceRecord,
  addCategory,
} = equipmentSlice.actions;

export default equipmentSlice.reducer;
