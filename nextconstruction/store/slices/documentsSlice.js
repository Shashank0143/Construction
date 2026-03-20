"use client";

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  // Document Storage - files with version control
  files: [
    {
      id: 1,
      name: "ProjectPlan.pdf",
      size: "250 KB",
      type: "application/pdf",
      version: 1,
      uploadedAt: "2025-10-10",
      uploadedBy: "Admin",
    },
    {
      id: 2,
      name: "DrawingA.dwg",
      size: "1.2 MB",
      type: "image/dwg",
      version: 2,
      uploadedAt: "2025-10-12",
      uploadedBy: "John Smith",
    },
    {
      id: 3,
      name: "SafetyGuidelines.pdf",
      size: "500 KB",
      type: "application/pdf",
      version: 1,
      uploadedAt: "2025-10-15",
      uploadedBy: "Admin",
    },
  ],

  // Shared files
  sharedFiles: [
    {
      id: 1,
      fileId: 1,
      fileName: "ProjectPlan.pdf",
      sharedWith: "contractor@example.com",
      sharedAt: "2025-10-11",
      sharedBy: "Admin",
      accessType: "View",
    },
  ],

  // Blueprints
  blueprints: [
    {
      id: 1,
      name: "SiteLayout.png",
      preview: "/placeholder-blueprint.png",
      uploadedAt: "2025-10-08",
      project: "Tower A",
      category: "Site Plan",
    },
    {
      id: 2,
      name: "FloorPlan_Level1.pdf",
      preview: "/placeholder-blueprint.png",
      uploadedAt: "2025-10-10",
      project: "Tower A",
      category: "Floor Plan",
    },
    {
      id: 3,
      name: "ElectricalLayout.dwg",
      preview: "/placeholder-blueprint.png",
      uploadedAt: "2025-10-12",
      project: "Commercial Complex",
      category: "Electrical",
    },
  ],

  // Documents with descriptions
  documents: [
    {
      id: 1,
      title: "Safety Manual",
      description: "Site safety procedures and guidelines",
      version: 1,
      createdAt: "2025-10-14",
      category: "Safety",
      status: "Active",
    },
    {
      id: 2,
      title: "Quality Standards",
      description: "Construction quality control standards",
      version: 2,
      createdAt: "2025-10-10",
      category: "Quality",
      status: "Active",
    },
    {
      id: 3,
      title: "HSE Policy",
      description: "Health, Safety & Environment policy document",
      version: 1,
      createdAt: "2025-10-05",
      category: "Safety",
      status: "Draft",
    },
  ],

  // TTPL Format entries
  ttplFormats: [
    {
      id: 1,
      format: "RFI",
      title: "RFI - 23",
      fileName: "RFI_23.pdf",
      createdAt: "2025-10-14",
      project: "Tower A",
      status: "Open",
    },
    {
      id: 2,
      format: "MIR",
      title: "Material Inspection - Steel Rebar",
      fileName: "MIR_Steel_001.pdf",
      createdAt: "2025-10-12",
      project: "Commercial Complex",
      status: "Closed",
    },
    {
      id: 3,
      format: "DPR",
      title: "Daily Progress Report - Oct 15",
      fileName: "DPR_2025_10_15.pdf",
      createdAt: "2025-10-15",
      project: "Tower A",
      status: "Submitted",
    },
  ],

  // Format types
  formatTypes: ["RFI", "JMS", "DC", "MIR", "Checklist", "RFQ", "DPR", "DLR", "Other"],

  // Blueprint categories
  blueprintCategories: [
    "Site Plan",
    "Floor Plan",
    "Elevation",
    "Section",
    "Electrical",
    "Plumbing",
    "HVAC",
    "Structural",
    "Other",
  ],

  // Document categories
  documentCategories: ["Safety", "Quality", "Technical", "Administrative", "Legal", "Financial"],
};

const documentsSlice = createSlice({
  name: "documents",
  initialState,
  reducers: {
    // File Storage CRUD
    addFile: (state, action) => {
      state.files.unshift({
        ...action.payload,
        id: Date.now(),
        version: 1,
        uploadedAt: new Date().toISOString().slice(0, 10),
      });
    },
    updateFileVersion: (state, action) => {
      const file = state.files.find((f) => f.id === action.payload);
      if (file) {
        file.version += 1;
        file.uploadedAt = new Date().toISOString().slice(0, 10);
      }
    },
    deleteFile: (state, action) => {
      state.files = state.files.filter((f) => f.id !== action.payload);
    },

    // Shared Files CRUD
    shareFile: (state, action) => {
      state.sharedFiles.push({
        ...action.payload,
        id: Date.now(),
        sharedAt: new Date().toISOString().slice(0, 10),
      });
    },
    removeSharedAccess: (state, action) => {
      state.sharedFiles = state.sharedFiles.filter((s) => s.id !== action.payload);
    },

    // Blueprints CRUD
    addBlueprint: (state, action) => {
      state.blueprints.unshift({
        ...action.payload,
        id: Date.now(),
        uploadedAt: new Date().toISOString().slice(0, 10),
      });
    },
    updateBlueprint: (state, action) => {
      const index = state.blueprints.findIndex((b) => b.id === action.payload.id);
      if (index !== -1) {
        state.blueprints[index] = action.payload;
      }
    },
    deleteBlueprint: (state, action) => {
      state.blueprints = state.blueprints.filter((b) => b.id !== action.payload);
    },

    // Documents CRUD
    addDocument: (state, action) => {
      state.documents.unshift({
        ...action.payload,
        id: Date.now(),
        version: 1,
        createdAt: new Date().toISOString().slice(0, 10),
      });
    },
    updateDocument: (state, action) => {
      const index = state.documents.findIndex((d) => d.id === action.payload.id);
      if (index !== -1) {
        state.documents[index] = action.payload;
      }
    },
    bumpDocumentVersion: (state, action) => {
      const doc = state.documents.find((d) => d.id === action.payload);
      if (doc) {
        doc.version += 1;
      }
    },
    deleteDocument: (state, action) => {
      state.documents = state.documents.filter((d) => d.id !== action.payload);
    },

    // TTPL Formats CRUD
    addTTPLFormat: (state, action) => {
      state.ttplFormats.unshift({
        ...action.payload,
        id: Date.now(),
        createdAt: new Date().toISOString().slice(0, 10),
      });
    },
    updateTTPLFormat: (state, action) => {
      const index = state.ttplFormats.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.ttplFormats[index] = action.payload;
      }
    },
    deleteTTPLFormat: (state, action) => {
      state.ttplFormats = state.ttplFormats.filter((t) => t.id !== action.payload);
    },
  },
});

export const {
  addFile,
  updateFileVersion,
  deleteFile,
  shareFile,
  removeSharedAccess,
  addBlueprint,
  updateBlueprint,
  deleteBlueprint,
  addDocument,
  updateDocument,
  bumpDocumentVersion,
  deleteDocument,
  addTTPLFormat,
  updateTTPLFormat,
  deleteTTPLFormat,
} = documentsSlice.actions;

export default documentsSlice.reducer;
