"use client";

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  // Quality Audits
  audits: [
    {
      id: "AUD-001",
      date: "2025-10-28",
      status: "Completed",
      details: "All compliance checks passed. Minor observations noted in section 4.2.",
      reportFile: "Audit_Report_001.pdf",
    },
    {
      id: "AUD-002",
      date: "2025-11-05",
      status: "Scheduled",
      details: "Audit scheduled for next week. Pre-audit documents submitted.",
      reportFile: null,
    },
  ],

  // Corrective Action Plans
  correctiveActions: [
    {
      id: "CAP-001",
      issue: "Concrete strength below specification",
      assignedTo: "John Smith",
      action: "Re-test samples, adjust mix design if necessary",
      status: "Open",
    },
    {
      id: "CAP-002",
      issue: "Missing safety documentation",
      assignedTo: "Sarah Johnson",
      action: "Compile all safety records and submit for review",
      status: "In Progress",
    },
  ],

  // Inspection Records (Checklists, RFI, MIR, Testing)
  checklists: [
    { id: "CHK-001", name: "Foundation Inspection Checklist", status: "Completed" },
    { id: "CHK-002", name: "Structural Steel Checklist", status: "Pending" },
  ],
  rfis: [
    { id: "RFI-001", subject: "Foundation reinforcement clarification", date: "2025-01-15", status: "Approved" },
    { id: "RFI-002", subject: "HVAC duct routing query", date: "2025-01-20", status: "Submitted" },
  ],
  mirs: [
    { id: "MIR-001", material: "Concrete Grade M30", date: "2025-01-10", status: "Approved" },
    { id: "MIR-002", material: "Steel Rebar Fe500", date: "2025-01-18", status: "Inspected" },
  ],
  testingLogs: [
    { id: "TST-001", testName: "Concrete Cube Test", date: "2025-01-12", result: "Pass" },
    { id: "TST-002", testName: "Soil Compaction Test", date: "2025-01-19", result: "Pending" },
  ],

  // Defects
  defects: [
    {
      id: "DEF-001",
      location: "Floor 5, Column C2",
      severity: "High",
      status: "Open",
      details: "Visible cracks on column C2, requires immediate inspection.",
    },
    {
      id: "DEF-002",
      location: "Basement, Waterproofing",
      severity: "Medium",
      status: "In Progress",
      details: "Minor seepage reported after rainfall. Rectification work ongoing.",
    },
    {
      id: "DEF-003",
      location: "Floor 2, Window W-12",
      severity: "Low",
      status: "Closed",
      details: "Window sealant was misaligned. Fixed and verified.",
    },
  ],

  // Standards
  standards: [
    { id: "ISO-9001", name: "ISO 9001:2015", lastReview: "2025-06-01", status: "Compliant" },
    { id: "IS-456", name: "IS 456:2000 (Concrete)", lastReview: "2025-01-15", status: "Compliant" },
    { id: "NBC-2016", name: "National Building Code", lastReview: "2024-12-10", status: "Under Review" },
  ],

  // Options
  auditStatuses: ["Scheduled", "In Progress", "Completed", "Cancelled"],
  capStatuses: ["Open", "In Progress", "Closed"],
  checklistStatuses: ["Pending", "Completed"],
  rfiStatuses: ["Submitted", "Approved", "Rejected"],
  mirStatuses: ["Submitted", "Inspected", "Approved", "Rejected"],
  testingStatuses: ["Pending", "Pass", "Fail"],
  defectStatuses: ["Open", "In Progress", "Closed"],
  severityLevels: ["Low", "Medium", "High"],
  standardStatuses: ["Compliant", "Under Review", "Expired"],
};

const qualitySlice = createSlice({
  name: "quality",
  initialState,
  reducers: {
    // Audits
    addAudit: (state, action) => {
      const id = `AUD-${String(state.audits.length + 1).padStart(3, "0")}`;
      state.audits.push({ ...action.payload, id });
    },
    updateAudit: (state, action) => {
      const index = state.audits.findIndex((a) => a.id === action.payload.id);
      if (index !== -1) {
        state.audits[index] = { ...state.audits[index], ...action.payload };
      }
    },
    deleteAudit: (state, action) => {
      state.audits = state.audits.filter((a) => a.id !== action.payload);
    },

    // Corrective Actions
    addCorrectiveAction: (state, action) => {
      const id = `CAP-${String(state.correctiveActions.length + 1).padStart(3, "0")}`;
      state.correctiveActions.push({ ...action.payload, id });
    },
    updateCorrectiveAction: (state, action) => {
      const index = state.correctiveActions.findIndex((c) => c.id === action.payload.id);
      if (index !== -1) {
        state.correctiveActions[index] = { ...state.correctiveActions[index], ...action.payload };
      }
    },
    deleteCorrectiveAction: (state, action) => {
      state.correctiveActions = state.correctiveActions.filter((c) => c.id !== action.payload);
    },

    // Checklists
    addChecklist: (state, action) => {
      const id = `CHK-${String(state.checklists.length + 1).padStart(3, "0")}`;
      state.checklists.push({ ...action.payload, id });
    },
    updateChecklist: (state, action) => {
      const index = state.checklists.findIndex((c) => c.id === action.payload.id);
      if (index !== -1) {
        state.checklists[index] = { ...state.checklists[index], ...action.payload };
      }
    },
    deleteChecklist: (state, action) => {
      state.checklists = state.checklists.filter((c) => c.id !== action.payload);
    },

    // RFIs
    addRfi: (state, action) => {
      const id = `RFI-${String(state.rfis.length + 1).padStart(3, "0")}`;
      state.rfis.push({ ...action.payload, id });
    },
    updateRfi: (state, action) => {
      const index = state.rfis.findIndex((r) => r.id === action.payload.id);
      if (index !== -1) {
        state.rfis[index] = { ...state.rfis[index], ...action.payload };
      }
    },
    deleteRfi: (state, action) => {
      state.rfis = state.rfis.filter((r) => r.id !== action.payload);
    },

    // MIRs
    addMir: (state, action) => {
      const id = `MIR-${String(state.mirs.length + 1).padStart(3, "0")}`;
      state.mirs.push({ ...action.payload, id });
    },
    updateMir: (state, action) => {
      const index = state.mirs.findIndex((m) => m.id === action.payload.id);
      if (index !== -1) {
        state.mirs[index] = { ...state.mirs[index], ...action.payload };
      }
    },
    deleteMir: (state, action) => {
      state.mirs = state.mirs.filter((m) => m.id !== action.payload);
    },

    // Testing Logs
    addTestingLog: (state, action) => {
      const id = `TST-${String(state.testingLogs.length + 1).padStart(3, "0")}`;
      state.testingLogs.push({ ...action.payload, id });
    },
    updateTestingLog: (state, action) => {
      const index = state.testingLogs.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.testingLogs[index] = { ...state.testingLogs[index], ...action.payload };
      }
    },
    deleteTestingLog: (state, action) => {
      state.testingLogs = state.testingLogs.filter((t) => t.id !== action.payload);
    },

    // Defects
    addDefect: (state, action) => {
      const id = `DEF-${String(state.defects.length + 1).padStart(3, "0")}`;
      state.defects.push({ ...action.payload, id });
    },
    updateDefect: (state, action) => {
      const index = state.defects.findIndex((d) => d.id === action.payload.id);
      if (index !== -1) {
        state.defects[index] = { ...state.defects[index], ...action.payload };
      }
    },
    deleteDefect: (state, action) => {
      state.defects = state.defects.filter((d) => d.id !== action.payload);
    },

    // Standards
    addStandard: (state, action) => {
      state.standards.push(action.payload);
    },
    updateStandard: (state, action) => {
      const index = state.standards.findIndex((s) => s.id === action.payload.id);
      if (index !== -1) {
        state.standards[index] = { ...state.standards[index], ...action.payload };
      }
    },
    deleteStandard: (state, action) => {
      state.standards = state.standards.filter((s) => s.id !== action.payload);
    },
  },
});

export const {
  addAudit,
  updateAudit,
  deleteAudit,
  addCorrectiveAction,
  updateCorrectiveAction,
  deleteCorrectiveAction,
  addChecklist,
  updateChecklist,
  deleteChecklist,
  addRfi,
  updateRfi,
  deleteRfi,
  addMir,
  updateMir,
  deleteMir,
  addTestingLog,
  updateTestingLog,
  deleteTestingLog,
  addDefect,
  updateDefect,
  deleteDefect,
  addStandard,
  updateStandard,
  deleteStandard,
} = qualitySlice.actions;

export default qualitySlice.reducer;
