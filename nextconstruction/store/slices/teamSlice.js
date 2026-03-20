"use client";

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getUsers as fetchUsersApi,
  createUser as createUserApi,
  updateUser as updateUserApi,
  deleteUser as deleteUserApi,
  getUserById as fetchUserByIdApi,
} from "@/services/userApi";

// Async thunks for API integration
export const fetchUsers = createAsyncThunk(
  "team/fetchUsers",
  async ({ projectId, departmentId = null }, { rejectWithValue }) => {
    if (!projectId) {
      return rejectWithValue("Project ID is required");
    }
    const response = await fetchUsersApi(projectId, departmentId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const createUserAsync = createAsyncThunk(
  "team/createUser",
  async ({ projectId, userData }, { rejectWithValue }) => {
    const response = await createUserApi(projectId, userData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data.data || response.data;
  }
);

export const updateUserAsync = createAsyncThunk(
  "team/updateUser",
  async ({ userId, userData }, { rejectWithValue }) => {
    const response = await updateUserApi(userId, userData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data.data || response.data;
  }
);

export const deleteUserAsync = createAsyncThunk(
  "team/deleteUser",
  async (userId, { rejectWithValue }) => {
    const response = await deleteUserApi(userId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return userId;
  }
);

export const fetchUserById = createAsyncThunk(
  "team/fetchUserById",
  async (userId, { rejectWithValue }) => {
    const response = await fetchUserByIdApi(userId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

const initialState = {
  members: [],
  selectedMember: null,
  loading: false,
  error: null,
  filters: {
    department: "all",
    status: "all",
    search: "",
  },
  tasks: [
    { id: 1, name: "Site Inspection" },
    { id: 2, name: "Material Procurement" },
    { id: 3, name: "Safety Audit" },
    { id: 4, name: "Quality Check" },
    { id: 5, name: "Progress Report" },
  ],
  assignedTasks: [],
};

const teamSlice = createSlice({
  name: "team",
  initialState,
  reducers: {
    setMembers: (state, action) => {
      state.members = action.payload;
    },
    addMember: (state, action) => {
      const newMember = {
        id: Date.now(),
        ...action.payload,
        permissions: action.payload.permissions || ["DASHBOARD"],
      };
      state.members.push(newMember);
    },
    updateMember: (state, action) => {
      const id = action.payload._id || action.payload.id;
      const index = state.members.findIndex((m) => (m._id || m.id) === id);
      if (index !== -1) {
        state.members[index] = { ...state.members[index], ...action.payload };
      }
      if ((state.selectedMember?._id || state.selectedMember?.id) === id) {
        state.selectedMember = { ...state.selectedMember, ...action.payload };
      }
    },
    deleteMember: (state, action) => {
      state.members = state.members.filter((m) => (m._id || m.id) !== action.payload);
      if ((state.selectedMember?._id || state.selectedMember?.id) === action.payload) {
        state.selectedMember = null;
      }
    },
    selectMember: (state, action) => {
      state.selectedMember = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    assignTask: (state, action) => {
      state.assignedTasks.push({
        id: Date.now(),
        ...action.payload,
      });
    },
    updatePermissions: (state, action) => {
      const { memberId, permissions } = action.payload;
      const index = state.members.findIndex((m) => (m._id || m.id) === memberId);
      if (index !== -1) {
        state.members[index].permissions = permissions;
      }
      if ((state.selectedMember?._id || state.selectedMember?.id) === memberId) {
        state.selectedMember.permissions = permissions;
      }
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
    clearMembers: (state) => {
      state.members = [];
      state.selectedMember = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch users
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.members = action.payload;
        // Select first member if none selected
        if (!state.selectedMember && action.payload.length > 0) {
          state.selectedMember = action.payload[0];
        }
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create user
      .addCase(createUserAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createUserAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.members.push(action.payload);
      })
      .addCase(createUserAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update user
      .addCase(updateUserAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserAsync.fulfilled, (state, action) => {
        state.loading = false;
        const updatedUser = action.payload;
        const id = updatedUser._id || updatedUser.id;
        const index = state.members.findIndex((m) => (m._id || m.id) === id);
        if (index !== -1) {
          state.members[index] = updatedUser;
        }
        if ((state.selectedMember?._id || state.selectedMember?.id) === id) {
          state.selectedMember = updatedUser;
        }
      })
      .addCase(updateUserAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete user
      .addCase(deleteUserAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteUserAsync.fulfilled, (state, action) => {
        state.loading = false;
        const deletedId = action.payload;
        state.members = state.members.filter((m) => (m._id || m.id) !== deletedId);
        if ((state.selectedMember?._id || state.selectedMember?.id) === deletedId) {
          state.selectedMember = state.members.length > 0 ? state.members[0] : null;
        }
      })
      .addCase(deleteUserAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch user by ID
      .addCase(fetchUserById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedMember = action.payload;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setMembers,
  addMember,
  updateMember,
  deleteMember,
  selectMember,
  setFilters,
  assignTask,
  updatePermissions,
  setLoading,
  setError,
  clearError,
  clearMembers,
} = teamSlice.actions;

export default teamSlice.reducer;
