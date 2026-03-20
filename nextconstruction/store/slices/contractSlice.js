import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Vendor Contracts
  vendorContracts: [
    { id: 1, type: 'vendor', title: 'Office Building HVAC', vendor: 'Cooling Systems Inc.', status: 'Active', amount: 120000 },
    { id: 2, type: 'vendor', title: 'Plumbing Services Q3', vendor: 'Reliable Pipes', status: 'Draft', amount: 45000 },
  ],
  
  // Subcontractor Contracts
  subcontractorContracts: [
    { id: 3, type: 'subcontractor', title: 'Electrical Wiring - Site A', vendor: 'Spark Solutions', status: 'Active', amount: 80000 },
    { id: 4, type: 'subcontractor', title: 'Foundation Work - Site B', vendor: 'Concrete Pros', status: 'Draft', amount: 250000 },
  ],
  
  // Workorders
  workorders: [
    { id: 1, description: 'Perimeter Fencing - Site B', subcontractor: 'SecureFence Ltd.', status: 'In Progress', hours: 80 },
    { id: 2, description: 'Foundation Waterproofing', subcontractor: 'DryBase Solutions', status: 'Pending', hours: 40 },
  ],
  
  // Vendor Change Orders
  vendorChangeOrders: [
    { id: 1, type: 'vendor', title: 'Change of Materials - Lobby', project: 'Plumbing Services Q3', status: 'Pending', amount: -2000 },
    { id: 2, type: 'vendor', title: 'Additional HVAC Ductwork', project: 'Office Building HVAC', status: 'Approved', amount: 7500 },
  ],
  
  // Subcontractor Change Orders
  subcontractorChangeOrders: [
    { id: 3, type: 'subcontractor', title: 'Additional Lighting - 2nd Floor', project: 'Electrical Wiring - Site A', status: 'Approved', amount: 5000 },
    { id: 4, type: 'subcontractor', title: 'Extended Scaffolding Rental', project: 'Foundation Work - Site B', status: 'Pending', amount: 3000 },
  ],
  
  currentContract: null,
  currentWorkorder: null,
  currentChangeOrder: null,
  loading: false,
  error: null,
};

const contractSlice = createSlice({
  name: 'contracts',
  initialState,
  reducers: {
    // Vendor Contract actions
    addVendorContract: (state, action) => {
      state.vendorContracts.push({ ...action.payload, id: Date.now(), type: 'vendor' });
    },
    updateVendorContract: (state, action) => {
      const index = state.vendorContracts.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.vendorContracts[index] = action.payload;
      }
    },
    deleteVendorContract: (state, action) => {
      state.vendorContracts = state.vendorContracts.filter(c => c.id !== action.payload);
    },
    
    // Subcontractor Contract actions
    addSubcontractorContract: (state, action) => {
      state.subcontractorContracts.push({ ...action.payload, id: Date.now(), type: 'subcontractor' });
    },
    updateSubcontractorContract: (state, action) => {
      const index = state.subcontractorContracts.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.subcontractorContracts[index] = action.payload;
      }
    },
    deleteSubcontractorContract: (state, action) => {
      state.subcontractorContracts = state.subcontractorContracts.filter(c => c.id !== action.payload);
    },
    
    // Workorder actions
    addWorkorder: (state, action) => {
      state.workorders.push({ ...action.payload, id: Date.now() });
    },
    updateWorkorder: (state, action) => {
      const index = state.workorders.findIndex(w => w.id === action.payload.id);
      if (index !== -1) {
        state.workorders[index] = action.payload;
      }
    },
    deleteWorkorder: (state, action) => {
      state.workorders = state.workorders.filter(w => w.id !== action.payload);
    },
    
    // Vendor Change Order actions
    addVendorChangeOrder: (state, action) => {
      state.vendorChangeOrders.push({ ...action.payload, id: Date.now(), type: 'vendor' });
    },
    updateVendorChangeOrder: (state, action) => {
      const index = state.vendorChangeOrders.findIndex(o => o.id === action.payload.id);
      if (index !== -1) {
        state.vendorChangeOrders[index] = action.payload;
      }
    },
    deleteVendorChangeOrder: (state, action) => {
      state.vendorChangeOrders = state.vendorChangeOrders.filter(o => o.id !== action.payload);
    },
    
    // Subcontractor Change Order actions
    addSubcontractorChangeOrder: (state, action) => {
      state.subcontractorChangeOrders.push({ ...action.payload, id: Date.now(), type: 'subcontractor' });
    },
    updateSubcontractorChangeOrder: (state, action) => {
      const index = state.subcontractorChangeOrders.findIndex(o => o.id === action.payload.id);
      if (index !== -1) {
        state.subcontractorChangeOrders[index] = action.payload;
      }
    },
    deleteSubcontractorChangeOrder: (state, action) => {
      state.subcontractorChangeOrders = state.subcontractorChangeOrders.filter(o => o.id !== action.payload);
    },
    
    // Current item setters
    setCurrentContract: (state, action) => {
      state.currentContract = action.payload;
    },
    setCurrentWorkorder: (state, action) => {
      state.currentWorkorder = action.payload;
    },
    setCurrentChangeOrder: (state, action) => {
      state.currentChangeOrder = action.payload;
    },
    
    // UI State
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
  addVendorContract,
  updateVendorContract,
  deleteVendorContract,
  addSubcontractorContract,
  updateSubcontractorContract,
  deleteSubcontractorContract,
  addWorkorder,
  updateWorkorder,
  deleteWorkorder,
  addVendorChangeOrder,
  updateVendorChangeOrder,
  deleteVendorChangeOrder,
  addSubcontractorChangeOrder,
  updateSubcontractorChangeOrder,
  deleteSubcontractorChangeOrder,
  setCurrentContract,
  setCurrentWorkorder,
  setCurrentChangeOrder,
  setLoading,
  setError,
  clearError,
} = contractSlice.actions;

export default contractSlice.reducer;
