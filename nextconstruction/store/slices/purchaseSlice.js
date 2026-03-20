import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Purchase Requisitions
  requisitions: [],
  currentRequisition: null,
  
  // Request for Quotations
  rfqs: [],
  currentRFQ: null,
  
  // Purchase Orders
  purchaseOrders: [],
  currentPO: null,
  
  // Goods Receipt Notes
  grns: [],
  currentGRN: null,
  
  // Vendors
  vendors: [],
  currentVendor: null,
  
  // Work Orders
  workOrders: [],
  currentWorkOrder: null,
  
  // Vendor Running Bills (RA)
  runningBills: [],
  currentRunningBill: null,
  
  // UI State
  loading: false,
  error: null,
};

const purchaseSlice = createSlice({
  name: 'purchase',
  initialState,
  reducers: {
    // Requisition actions
    addRequisition: (state, action) => {
      state.requisitions.push(action.payload);
    },
    updateRequisition: (state, action) => {
      const index = state.requisitions.findIndex(r => r.id === action.payload.id);
      if (index !== -1) {
        state.requisitions[index] = action.payload;
      }
    },
    deleteRequisition: (state, action) => {
      state.requisitions = state.requisitions.filter(r => r.id !== action.payload);
    },
    setCurrentRequisition: (state, action) => {
      state.currentRequisition = action.payload;
    },
    
    // RFQ actions
    addRFQ: (state, action) => {
      state.rfqs.push(action.payload);
    },
    updateRFQ: (state, action) => {
      const index = state.rfqs.findIndex(r => r.id === action.payload.id);
      if (index !== -1) {
        state.rfqs[index] = action.payload;
      }
    },
    deleteRFQ: (state, action) => {
      state.rfqs = state.rfqs.filter(r => r.id !== action.payload);
    },
    setCurrentRFQ: (state, action) => {
      state.currentRFQ = action.payload;
    },
    
    // Purchase Order actions
    addPurchaseOrder: (state, action) => {
      state.purchaseOrders.push(action.payload);
    },
    updatePurchaseOrder: (state, action) => {
      const index = state.purchaseOrders.findIndex(po => po.id === action.payload.id);
      if (index !== -1) {
        state.purchaseOrders[index] = action.payload;
      }
    },
    deletePurchaseOrder: (state, action) => {
      state.purchaseOrders = state.purchaseOrders.filter(po => po.id !== action.payload);
    },
    setCurrentPO: (state, action) => {
      state.currentPO = action.payload;
    },
    
    // GRN actions
    addGRN: (state, action) => {
      state.grns.push(action.payload);
    },
    updateGRN: (state, action) => {
      const index = state.grns.findIndex(g => g.id === action.payload.id);
      if (index !== -1) {
        state.grns[index] = action.payload;
      }
    },
    deleteGRN: (state, action) => {
      state.grns = state.grns.filter(g => g.id !== action.payload);
    },
    setCurrentGRN: (state, action) => {
      state.currentGRN = action.payload;
    },
    
    // Vendor actions
    addVendor: (state, action) => {
      state.vendors.push(action.payload);
    },
    updateVendor: (state, action) => {
      const index = state.vendors.findIndex(v => v.id === action.payload.id);
      if (index !== -1) {
        state.vendors[index] = action.payload;
      }
    },
    deleteVendor: (state, action) => {
      state.vendors = state.vendors.filter(v => v.id !== action.payload);
    },
    setCurrentVendor: (state, action) => {
      state.currentVendor = action.payload;
    },
    
    // Work Order actions
    addWorkOrder: (state, action) => {
      state.workOrders.push(action.payload);
    },
    updateWorkOrder: (state, action) => {
      const index = state.workOrders.findIndex(wo => wo.id === action.payload.id);
      if (index !== -1) {
        state.workOrders[index] = action.payload;
      }
    },
    deleteWorkOrder: (state, action) => {
      state.workOrders = state.workOrders.filter(wo => wo.id !== action.payload);
    },
    setCurrentWorkOrder: (state, action) => {
      state.currentWorkOrder = action.payload;
    },
    
    // Running Bill actions
    addRunningBill: (state, action) => {
      state.runningBills.push(action.payload);
    },
    updateRunningBill: (state, action) => {
      const index = state.runningBills.findIndex(rb => rb.id === action.payload.id);
      if (index !== -1) {
        state.runningBills[index] = action.payload;
      }
    },
    deleteRunningBill: (state, action) => {
      state.runningBills = state.runningBills.filter(rb => rb.id !== action.payload);
    },
    setCurrentRunningBill: (state, action) => {
      state.currentRunningBill = action.payload;
    },
    
    // UI State actions
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  addRequisition,
  updateRequisition,
  deleteRequisition,
  setCurrentRequisition,
  addRFQ,
  updateRFQ,
  deleteRFQ,
  setCurrentRFQ,
  addPurchaseOrder,
  updatePurchaseOrder,
  deletePurchaseOrder,
  setCurrentPO,
  addGRN,
  updateGRN,
  deleteGRN,
  setCurrentGRN,
  addVendor,
  updateVendor,
  deleteVendor,
  setCurrentVendor,
  addWorkOrder,
  updateWorkOrder,
  deleteWorkOrder,
  setCurrentWorkOrder,
  addRunningBill,
  updateRunningBill,
  deleteRunningBill,
  setCurrentRunningBill,
  setLoading,
  setError,
  clearError,
} = purchaseSlice.actions;

export default purchaseSlice.reducer;
