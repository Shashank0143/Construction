import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  // Safety Inspections
  inspections: [
    {
      id: 1,
      project: "High-Rise Tower A",
      type: "Weekly Site Walk",
      inspector: "John Doe",
      date: "2025-10-28",
      status: "Completed",
      notes: "All clear. Minor debris on Floor 3, notified sub.",
    },
    {
      id: 2,
      project: "Highway Expansion Pkg 3",
      type: "Scaffolding Check",
      inspector: "Jane Smith",
      date: "2025-10-30",
      status: "In Progress",
      notes: "Tags missing on west-side scaffold.",
    },
    {
      id: 3,
      project: "High-Rise Tower A",
      type: "Electrical Safety",
      inspector: "John Doe",
      date: "2025-11-05",
      status: "Scheduled",
      notes: "",
    },
  ],

  // Incidents
  incidents: [
    {
      id: 1,
      date: "2025-10-28",
      project: "High-Rise Tower A",
      type: "Near Miss",
      description: "Tool dropped from 2nd floor, no one was hit.",
      status: "Under Investigation",
      severity: "Medium",
      correctiveAction: "Review tethering policy.",
    },
    {
      id: 2,
      date: "2025-10-25",
      project: "Highway Expansion Pkg 3",
      type: "Accident",
      description: "Minor cut on hand, required first aid.",
      status: "Closed",
      severity: "Low",
      correctiveAction: "Issued new cut-resistant gloves to team.",
    },
    {
      id: 3,
      date: "2025-10-22",
      project: "High-Rise Tower A",
      type: "Property Damage",
      description: "Forklift scraped side of delivery truck.",
      status: "Reported",
      severity: "Low",
      correctiveAction: "Pending review.",
    },
  ],

  // Compliance Audits
  audits: [
    {
      id: "A-101",
      project: "High-Rise Tower A",
      type: "Monthly Site Walk",
      status: "Completed",
      date: "2025-10-15",
      inspector: "John Doe",
    },
    {
      id: "A-102",
      project: "Highway Expansion Pkg 3",
      type: "Equipment Safety",
      status: "Scheduled",
      date: "2025-11-05",
      inspector: "Jane Smith",
    },
    {
      id: "A-103",
      project: "High-Rise Tower A",
      type: "Electrical Systems",
      status: "Pending",
      date: "2025-11-10",
      inspector: "TBD",
    },
  ],

  // Training Records
  trainingRecords: [
    {
      id: "T-201",
      employee: "Mike Johnson",
      certification: "Working at Heights",
      status: "Active",
      expiry: "2026-09-30",
    },
    {
      id: "T-202",
      employee: "Sarah Chen",
      certification: "First Aid Level 2",
      status: "Active",
      expiry: "2027-01-15",
    },
    {
      id: "T-203",
      employee: "David Lee",
      certification: "Forklift Operation",
      status: "Expired",
      expiry: "2025-10-01",
    },
    {
      id: "T-204",
      employee: "Mike Johnson",
      certification: "Confined Space Entry",
      status: "Active",
      expiry: "2026-11-20",
    },
  ],

  // Risk Assessments
  risks: [
    {
      id: 1,
      task: "Working at Heights (Roofing)",
      hazard: "Fall from height",
      likelihood: "Medium",
      impact: "High",
      mitigationPlan:
        "Full body harness, guardrails installed, 100% tie-off policy.",
      status: "In Progress",
      owner: "Site Supervisor",
    },
    {
      id: 2,
      task: "Excavation Work",
      hazard: "Trench collapse",
      likelihood: "Low",
      impact: "High",
      mitigationPlan:
        "Trench box and shoring used for all depths over 1.5m. Daily inspection.",
      status: "Closed",
      owner: "Foreman",
    },
    {
      id: 3,
      task: "Electrical Panel Installation",
      hazard: "Electric shock",
      likelihood: "Low",
      impact: "Medium",
      mitigationPlan:
        "LOTO (Lockout/Tagout) procedures followed. Only certified electricians.",
      status: "Open",
      owner: "Electrical Lead",
    },
  ],

  // Insurance & Legal Documents
  documents: [
    {
      id: 1,
      name: "General Liability Insurance Policy.pdf",
      type: "Insurance",
      project: "High-Rise Tower A",
      status: "Active",
      expiry: "2026-12-31",
      url: "/docs/placeholder.pdf",
    },
    {
      id: 2,
      name: "Workers Compensation Policy.pdf",
      type: "Insurance",
      project: "All Projects",
      status: "Active",
      expiry: "2026-10-30",
      url: "/docs/placeholder.pdf",
    },
    {
      id: 3,
      name: "Site Safety Plan v2.pdf",
      type: "Legal Compliance",
      project: "Highway Expansion Pkg 3",
      status: "Active",
      expiry: "2026-01-01",
      url: "/docs/placeholder.pdf",
    },
    {
      id: 4,
      name: "Old Insurance Claim (2024).pdf",
      type: "Insurance Claim",
      project: "N/A",
      status: "Expired",
      expiry: "2024-11-01",
      url: "/docs/placeholder.pdf",
    },
  ],

  // Options
  inspectionTypes: [
    "Weekly Site Walk",
    "Scaffolding Check",
    "Electrical Safety",
    "Fire Safety",
    "PPE Compliance",
    "Equipment Inspection",
  ],
  incidentTypes: ["Near Miss", "Accident", "Property Damage", "Safety Observation"],
  severityLevels: ["Low", "Medium", "High"],
  auditTypes: [
    "Monthly Site Walk",
    "Equipment Safety",
    "Electrical Systems",
    "Fire Safety",
    "Environmental Compliance",
  ],
  certificationTypes: [
    "Working at Heights",
    "First Aid Level 2",
    "Forklift Operation",
    "Confined Space Entry",
    "OSHA 30",
    "Scaffolding Safety",
  ],
  documentTypes: ["Insurance", "Insurance Claim", "Legal Compliance", "Permit", "Certificate"],
  inspectors: ["John Doe", "Jane Smith", "Mike Johnson", "Sarah Chen"],
};

const hseSlice = createSlice({
  name: "hse",
  initialState,
  reducers: {
    // Inspections
    addInspection: (state, action) => {
      const newId = Math.max(...state.inspections.map((i) => i.id), 0) + 1;
      state.inspections.unshift({
        id: newId,
        ...action.payload,
        status: "Scheduled",
        notes: "",
      });
    },
    updateInspection: (state, action) => {
      const index = state.inspections.findIndex((i) => i.id === action.payload.id);
      if (index !== -1) {
        state.inspections[index] = { ...state.inspections[index], ...action.payload };
      }
    },
    deleteInspection: (state, action) => {
      state.inspections = state.inspections.filter((i) => i.id !== action.payload);
    },

    // Incidents
    addIncident: (state, action) => {
      const newId = Math.max(...state.incidents.map((i) => i.id), 0) + 1;
      state.incidents.unshift({
        id: newId,
        ...action.payload,
        status: "Reported",
        correctiveAction: "Pending review.",
      });
    },
    updateIncident: (state, action) => {
      const index = state.incidents.findIndex((i) => i.id === action.payload.id);
      if (index !== -1) {
        state.incidents[index] = { ...state.incidents[index], ...action.payload };
      }
    },
    deleteIncident: (state, action) => {
      state.incidents = state.incidents.filter((i) => i.id !== action.payload);
    },

    // Audits
    addAudit: (state, action) => {
      const newId = `A-${Math.floor(Math.random() * 900) + 100}`;
      state.audits.unshift({
        id: newId,
        ...action.payload,
      });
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

    // Training Records
    addTrainingRecord: (state, action) => {
      const newId = `T-${Math.floor(Math.random() * 900) + 100}`;
      state.trainingRecords.unshift({
        id: newId,
        ...action.payload,
      });
    },
    updateTrainingRecord: (state, action) => {
      const index = state.trainingRecords.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.trainingRecords[index] = { ...state.trainingRecords[index], ...action.payload };
      }
    },
    deleteTrainingRecord: (state, action) => {
      state.trainingRecords = state.trainingRecords.filter((t) => t.id !== action.payload);
    },

    // Risks
    addRisk: (state, action) => {
      const newId = Math.max(...state.risks.map((r) => r.id), 0) + 1;
      state.risks.unshift({
        id: newId,
        ...action.payload,
        status: "Open",
      });
    },
    updateRisk: (state, action) => {
      const index = state.risks.findIndex((r) => r.id === action.payload.id);
      if (index !== -1) {
        state.risks[index] = { ...state.risks[index], ...action.payload };
      }
    },
    deleteRisk: (state, action) => {
      state.risks = state.risks.filter((r) => r.id !== action.payload);
    },

    // Documents
    addDocument: (state, action) => {
      const newId = Math.max(...state.documents.map((d) => d.id), 0) + 1;
      state.documents.unshift({
        id: newId,
        ...action.payload,
        status: "Active",
        url: "/docs/placeholder.pdf",
      });
    },
    deleteDocument: (state, action) => {
      state.documents = state.documents.filter((d) => d.id !== action.payload);
    },
  },
});

export const {
  addInspection,
  updateInspection,
  deleteInspection,
  addIncident,
  updateIncident,
  deleteIncident,
  addAudit,
  updateAudit,
  deleteAudit,
  addTrainingRecord,
  updateTrainingRecord,
  deleteTrainingRecord,
  addRisk,
  updateRisk,
  deleteRisk,
  addDocument,
  deleteDocument,
} = hseSlice.actions;

export default hseSlice.reducer;
