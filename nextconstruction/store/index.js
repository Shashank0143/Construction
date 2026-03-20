"use client";

import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import projectsReducer from "./slices/projectsSlice";
import teamReducer from "./slices/teamSlice";
import dashboardReducer from "./slices/dashboardSlice";
import uiReducer from "./slices/uiSlice";
import tasksReducer from "./slices/tasksSlice";
import suppliersReducer from "./slices/suppliersSlice";
import invoicesReducer from "./slices/invoicesSlice";
import departmentsReducer from "./slices/departmentsSlice";
import unitsReducer from "./slices/unitsSlice";
import biddingReducer from "./slices/biddingSlice";
import inventoryReducer from "./slices/inventorySlice";
import salesReducer from "./slices/salesSlice";
import purchaseReducer from "./slices/purchaseSlice";
import contractsReducer from "./slices/contractSlice";
import equipmentReducer from "./slices/equipmentSlice";
import documentsReducer from "./slices/documentsSlice";
import hrReducer from "./slices/hrSlice";
import hseReducer from "./slices/hseSlice";
import qualityReducer from "./slices/qualitySlice";
import portalReducer from "./slices/portalSlice";
import financeReducer from "./slices/financeSlice";
import crmReducer from "./slices/crmSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    projects: projectsReducer,
    team: teamReducer,
    dashboard: dashboardReducer,
    ui: uiReducer,
    tasks: tasksReducer,
    suppliers: suppliersReducer,
    invoices: invoicesReducer,
    departments: departmentsReducer,
    units: unitsReducer,
    bidding: biddingReducer,
    inventory: inventoryReducer,
    sales: salesReducer,
    purchase: purchaseReducer,
    contracts: contractsReducer,
    equipment: equipmentReducer,
    documents: documentsReducer,
    hr: hrReducer,
    hse: hseReducer,
    quality: qualityReducer,
    portal: portalReducer,
    finance: financeReducer,
    crm: crmReducer,
  },
});

export default store;
