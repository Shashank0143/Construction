"use client";

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getUnits as fetchUnitsApi,
  createUnit as createUnitApi,
  updateUnit as updateUnitApi,
  deleteUnit as deleteUnitApi,
  getUnitById as fetchUnitByIdApi,
} from "@/services/unitApi";

// Helper function to get active unit from localStorage
const getStoredActiveUnitId = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("activeUnitId");
  }
  return null;
};

// Helper function to save active unit to localStorage
const saveActiveUnitId = (unitId) => {
  if (typeof window !== "undefined") {
    if (unitId) {
      localStorage.setItem("activeUnitId", unitId);
    } else {
      localStorage.removeItem("activeUnitId");
    }
  }
};

// Async thunks for API integration
export const fetchUnits = createAsyncThunk(
  "units/fetchUnits",
  async (projectId, { rejectWithValue }) => {
    if (!projectId) {
      return rejectWithValue("Project ID is required");
    }
    const response = await fetchUnitsApi(projectId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const createUnitAsync = createAsyncThunk(
  "units/createUnit",
  async ({ projectId, unitData }, { rejectWithValue }) => {
    const response = await createUnitApi(projectId, unitData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data.data || response.data;
  }
);

export const updateUnitAsync = createAsyncThunk(
  "units/updateUnit",
  async ({ unitId, unitData }, { rejectWithValue }) => {
    const response = await updateUnitApi(unitId, unitData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data.data || response.data;
  }
);

export const deleteUnitAsync = createAsyncThunk(
  "units/deleteUnit",
  async (unitId, { rejectWithValue }) => {
    const response = await deleteUnitApi(unitId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return unitId;
  }
);

export const fetchUnitById = createAsyncThunk(
  "units/fetchUnitById",
  async (unitId, { rejectWithValue }) => {
    const response = await fetchUnitByIdApi(unitId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

const initialState = {
  units: [],
  activeUnit: null,
  selectedUnit: null,
  filters: {
    status: "all",
    search: "",
  },
  loading: false,
  error: null,
};

const unitsSlice = createSlice({
  name: "units",
  initialState,
  reducers: {
    setUnits: (state, action) => {
      state.units = action.payload;
    },
    addUnit: (state, action) => {
      state.units.push({
        ...action.payload,
        id: Date.now(),
      });
    },
    updateUnit: (state, action) => {
      const index = state.units.findIndex(
        (u) => u.id === action.payload.id || u._id === action.payload._id
      );
      if (index !== -1) {
        state.units[index] = { ...state.units[index], ...action.payload };
      }
      // Also update activeUnit if it's the same
      if (state.activeUnit?._id === action.payload._id || state.activeUnit?.id === action.payload.id) {
        state.activeUnit = { ...state.activeUnit, ...action.payload };
      }
    },
    deleteUnit: (state, action) => {
      state.units = state.units.filter(
        (u) => u.id !== action.payload && u._id !== action.payload
      );
      if (state.activeUnit?._id === action.payload || state.activeUnit?.id === action.payload) {
        state.activeUnit = null;
        saveActiveUnitId(null);
      }
    },
    selectUnit: (state, action) => {
      state.selectedUnit = action.payload;
    },
    setActiveUnit: (state, action) => {
      state.activeUnit = action.payload;
      // Persist to localStorage
      saveActiveUnitId(action.payload?._id || action.payload?.id || null);
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearUnits: (state) => {
      state.units = [];
      state.activeUnit = null;
      saveActiveUnitId(null);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch units
      .addCase(fetchUnits.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUnits.fulfilled, (state, action) => {
        state.loading = false;
        state.units = action.payload;
        // Restore active unit from localStorage if not already set
        if (!state.activeUnit && action.payload?.length > 0) {
          const storedUnitId = getStoredActiveUnitId();
          if (storedUnitId) {
            const savedUnit = action.payload.find(
              (u) => u._id === storedUnitId || u.id === storedUnitId
            );
            if (savedUnit) {
              state.activeUnit = savedUnit;
            }
          }
        }
      })
      .addCase(fetchUnits.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create unit
      .addCase(createUnitAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createUnitAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.units.push(action.payload);
      })
      .addCase(createUnitAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update unit
      .addCase(updateUnitAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUnitAsync.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.units.findIndex(
          (u) => u._id === action.payload._id
        );
        if (index !== -1) {
          state.units[index] = action.payload;
        }
        if (state.activeUnit?._id === action.payload._id) {
          state.activeUnit = action.payload;
        }
      })
      .addCase(updateUnitAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete unit
      .addCase(deleteUnitAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteUnitAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.units = state.units.filter((u) => u._id !== action.payload);
        if (state.activeUnit?._id === action.payload) {
          state.activeUnit = null;
          saveActiveUnitId(null);
        }
      })
      .addCase(deleteUnitAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch unit by ID
      .addCase(fetchUnitById.fulfilled, (state, action) => {
        state.selectedUnit = action.payload;
      });
  },
});

export const {
  setUnits,
  addUnit,
  updateUnit,
  deleteUnit,
  selectUnit,
  setActiveUnit,
  setFilters,
  setLoading,
  setError,
  clearError,
  clearUnits,
} = unitsSlice.actions;

export default unitsSlice.reducer;
