"use client";

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getDepartments as fetchDepartmentsApi,
  createDepartment as createDepartmentApi,
  updateDepartment as updateDepartmentApi,
  deleteDepartment as deleteDepartmentApi,
  getDepartmentById as fetchDepartmentByIdApi,
} from "@/services/departmentApi";

// Async thunks for API integration
export const fetchDepartments = createAsyncThunk(
  "departments/fetchDepartments",
  async (projectId, { rejectWithValue }) => {
    if (!projectId) {
      return rejectWithValue("Project ID is required");
    }
    const response = await fetchDepartmentsApi(projectId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const createDepartmentAsync = createAsyncThunk(
  "departments/createDepartment",
  async ({ projectId, departmentData }, { rejectWithValue }) => {
    const response = await createDepartmentApi(projectId, departmentData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data.data || response.data;
  }
);

export const updateDepartmentAsync = createAsyncThunk(
  "departments/updateDepartment",
  async ({ departmentId, departmentData }, { rejectWithValue }) => {
    const response = await updateDepartmentApi(departmentId, departmentData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data.data || response.data;
  }
);

export const deleteDepartmentAsync = createAsyncThunk(
  "departments/deleteDepartment",
  async (departmentId, { rejectWithValue }) => {
    const response = await deleteDepartmentApi(departmentId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return departmentId;
  }
);

export const fetchDepartmentById = createAsyncThunk(
  "departments/fetchDepartmentById",
  async (departmentId, { rejectWithValue }) => {
    const response = await fetchDepartmentByIdApi(departmentId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

const initialState = {
  departments: [],
  activeDepartment: null,
  selectedDepartment: null,
  filters: {
    status: "all",
    search: "",
  },
  loading: false,
  error: null,
};

const departmentsSlice = createSlice({
  name: "departments",
  initialState,
  reducers: {
    setDepartments: (state, action) => {
      state.departments = action.payload;
    },
    addDepartment: (state, action) => {
      state.departments.push({
        ...action.payload,
        id: Date.now(),
      });
    },
    updateDepartment: (state, action) => {
      const index = state.departments.findIndex(
        (d) => d.id === action.payload.id || d._id === action.payload._id
      );
      if (index !== -1) {
        state.departments[index] = { ...state.departments[index], ...action.payload };
      }
    },
    deleteDepartment: (state, action) => {
      state.departments = state.departments.filter(
        (d) => d.id !== action.payload && d._id !== action.payload
      );
      if (state.activeDepartment?._id === action.payload || state.activeDepartment?.id === action.payload) {
        state.activeDepartment = null;
      }
    },
    selectDepartment: (state, action) => {
      state.selectedDepartment = action.payload;
    },
    setActiveDepartment: (state, action) => {
      state.activeDepartment = action.payload;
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
    clearDepartments: (state) => {
      state.departments = [];
      state.activeDepartment = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch departments
      .addCase(fetchDepartments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.loading = false;
        state.departments = action.payload;
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create department
      .addCase(createDepartmentAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createDepartmentAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.departments.push(action.payload);
      })
      .addCase(createDepartmentAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update department
      .addCase(updateDepartmentAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateDepartmentAsync.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.departments.findIndex((d) => d._id === action.payload._id);
        if (index !== -1) {
          state.departments[index] = action.payload;
        }
        if (state.activeDepartment?._id === action.payload._id) {
          state.activeDepartment = action.payload;
        }
      })
      .addCase(updateDepartmentAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete department
      .addCase(deleteDepartmentAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteDepartmentAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.departments = state.departments.filter((d) => d._id !== action.payload);
        if (state.activeDepartment?._id === action.payload) {
          state.activeDepartment = null;
        }
      })
      .addCase(deleteDepartmentAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch department by ID
      .addCase(fetchDepartmentById.fulfilled, (state, action) => {
        state.selectedDepartment = action.payload;
      });
  },
});

export const {
  setDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
  selectDepartment,
  setActiveDepartment,
  setFilters,
  setLoading,
  setError,
  clearError,
  clearDepartments,
} = departmentsSlice.actions;

export default departmentsSlice.reducer;
