"use client";

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  vendorTenders: [
    { id: 1, name: "Office Supply Tender", status: "Submitted", deadline: "2026-04-30", description: "Supply of office furniture and equipment" },
    { id: 2, name: "IT Services Contract", status: "Draft", deadline: "2026-05-15", description: "IT infrastructure and support services" },
    { id: 3, name: "Construction Materials", status: "Awarded", deadline: "2026-03-01", description: "Supply of cement, steel, and aggregates" },
  ],
  
  issuedTenders: [
    { id: 101, name: "HVAC Installation for New Building", status: "Open", bidCount: 5, deadline: "2026-04-20" },
    { id: 102, name: "Electrical Wiring Upgrade", status: "Closed", bidCount: 3, awardedTo: "Sparky Co.", deadline: "2026-03-15" },
    { id: 103, name: "Plumbing Work - Phase 2", status: "Open", bidCount: 2, deadline: "2026-05-01" },
  ],
  
  subcontractorBids: [
    { id: 1, tender: "HVAC Installation", subcontractor: "Cool Air Inc.", bidAmount: 85000, status: "Received" },
    { id: 2, tender: "Electrical Wiring", subcontractor: "Watt's Up", bidAmount: 42000, status: "Awarded" },
    { id: 3, tender: "HVAC Installation", subcontractor: "Arctic Comfort", bidAmount: 82000, status: "Received" },
    { id: 4, tender: "Plumbing Work", subcontractor: "Pipe Masters", bidAmount: 35000, status: "Received" },
  ],
  
  vendorBidComparison: [
    { id: 1, tender: "IT Services", yourBid: 120000, avgBid: 130000, status: "Under Review" },
    { id: 2, tender: "Office Supplies", yourBid: 5000, avgBid: 4800, status: "Awarded" },
    { id: 3, tender: "Construction Materials", yourBid: 250000, avgBid: 275000, status: "Won" },
  ],
  
  subcontractorBidComparison: [
    { id: 1, tender: "HVAC Installation", bid1: 85000, bid2: 82000, bid3: 90000, lowestBid: 82000 },
    { id: 2, tender: "Electrical Wiring", bid1: 42000, bid2: 45000, bid3: null, lowestBid: 42000 },
    { id: 3, tender: "Plumbing Work", bid1: 35000, bid2: 38000, bid3: null, lowestBid: 35000 },
  ],
  
  profitabilityData: [
    { name: "Q1 2026", projected: 15, actual: 12 },
    { name: "Q2 2026", projected: 20, actual: 18 },
    { name: "Q3 2026", projected: 18, actual: 22 },
    { name: "Q4 2026", projected: 25, actual: 0 },
  ],
  
  costVarianceData: [
    { name: "Project A", variance: 5000, type: "overrun" },
    { name: "Project B", variance: -2000, type: "savings" },
    { name: "Project C", variance: 8000, type: "overrun" },
    { name: "Project D", variance: -3500, type: "savings" },
  ],
  
  costBreakdown: {
    labor: 0,
    materials: 0,
    equipment: 0,
    overhead: 0,
    subcontractor: 0,
    other: 0,
  },
  
  defaultMarkup: 15,
  
  selectedTender: null,
  
  modals: {
    addTender: false,
    viewTender: false,
    editTender: false,
    register: false,
  },
  
  loading: false,
  error: null,
};

const biddingSlice = createSlice({
  name: "bidding",
  initialState,
  reducers: {
    addVendorTender: (state, action) => {
      const newTender = {
        ...action.payload,
        id: Date.now(),
        status: "Draft",
      };
      state.vendorTenders.push(newTender);
    },
    updateVendorTender: (state, action) => {
      const index = state.vendorTenders.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.vendorTenders[index] = action.payload;
      }
    },
    deleteVendorTender: (state, action) => {
      state.vendorTenders = state.vendorTenders.filter((t) => t.id !== action.payload);
    },
    submitVendorTender: (state, action) => {
      const tender = state.vendorTenders.find((t) => t.id === action.payload);
      if (tender) {
        tender.status = "Submitted";
      }
    },
    
    addIssuedTender: (state, action) => {
      const newTender = {
        ...action.payload,
        id: Date.now(),
        status: "Open",
        bidCount: 0,
      };
      state.issuedTenders.push(newTender);
    },
    updateIssuedTender: (state, action) => {
      const index = state.issuedTenders.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.issuedTenders[index] = action.payload;
      }
    },
    closeIssuedTender: (state, action) => {
      const tender = state.issuedTenders.find((t) => t.id === action.payload);
      if (tender) {
        tender.status = "Closed";
      }
    },
    
    awardBid: (state, action) => {
      const bid = state.subcontractorBids.find((b) => b.id === action.payload);
      if (bid) {
        bid.status = "Awarded";
        // Mark other bids for same tender as rejected
        state.subcontractorBids.forEach((b) => {
          if (b.tender === bid.tender && b.id !== bid.id) {
            b.status = "Rejected";
          }
        });
      }
    },
    
    updateCostBreakdown: (state, action) => {
      state.costBreakdown = { ...state.costBreakdown, ...action.payload };
    },
    
    setDefaultMarkup: (state, action) => {
      state.defaultMarkup = action.payload;
    },
    
    // Selection actions
    setSelectedTender: (state, action) => {
      state.selectedTender = action.payload;
    },
    clearSelectedTender: (state) => {
      state.selectedTender = null;
    },
    
    // Modal actions
    openModal: (state, action) => {
      state.modals[action.payload] = true;
    },
    closeModal: (state, action) => {
      state.modals[action.payload] = false;
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach((key) => {
        state.modals[key] = false;
      });
      state.selectedTender = null;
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
  addVendorTender,
  updateVendorTender,
  deleteVendorTender,
  submitVendorTender,
  addIssuedTender,
  updateIssuedTender,
  closeIssuedTender,
  awardBid,
  updateCostBreakdown,
  setDefaultMarkup,
  setSelectedTender,
  clearSelectedTender,
  openModal,
  closeModal,
  closeAllModals,
  setLoading,
  setError,
} = biddingSlice.actions;

export default biddingSlice.reducer;
