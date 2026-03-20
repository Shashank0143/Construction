"use client";

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { 
  getProjects as fetchProjectsApi, 
  createProject as createProjectApi,
  updateProject as updateProjectApi,
  deleteProject as deleteProjectApi,
  getProjectById as fetchProjectByIdApi
} from "@/services/projectApi";

// Async thunks for API integration
export const fetchProjects = createAsyncThunk(
  "projects/fetchProjects",
  async (_, { rejectWithValue }) => {
    const response = await fetchProjectsApi();
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const createProjectAsync = createAsyncThunk(
  "projects/createProject",
  async (projectData, { rejectWithValue }) => {
    const response = await createProjectApi(projectData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data.data || response.data;
  }
);

export const updateProjectAsync = createAsyncThunk(
  "projects/updateProject",
  async ({ projectId, projectData }, { rejectWithValue }) => {
    const response = await updateProjectApi(projectId, projectData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data.data || response.data;
  }
);

export const deleteProjectAsync = createAsyncThunk(
  "projects/deleteProject",
  async (projectId, { rejectWithValue }) => {
    const response = await deleteProjectApi(projectId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return projectId;
  }
);

export const fetchProjectById = createAsyncThunk(
  "projects/fetchProjectById",
  async (projectId, { rejectWithValue }) => {
    const response = await fetchProjectByIdApi(projectId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

// Helper function to get active project from localStorage
const getStoredActiveProjectId = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("activeProjectId");
  }
  return null;
};

// Helper function to save active project to localStorage
const saveActiveProjectId = (projectId) => {
  if (typeof window !== "undefined") {
    if (projectId) {
      localStorage.setItem("activeProjectId", projectId);
    } else {
      localStorage.removeItem("activeProjectId");
    }
  }
};

const initialState = {
  projects: [],
  activeProject: null,
  selectedProject: null,
  loading: false,
  error: null,
  filters: {
    status: "all",
    search: "",
  },
};

const projectsSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    setProjects: (state, action) => {
      state.projects = action.payload;
    },
    addProject: (state, action) => {
      const newProject = {
        id: Date.now(),
        ...action.payload,
        status: "On Track",
        progress: 0,
        budget: 0,
        spent: 0,
        startDate: new Date().toISOString().split("T")[0],
        endDate: "",
        manager: "",
        team: 0,
        description: "",
      };
      state.projects.push(newProject);
    },
    updateProject: (state, action) => {
      const index = state.projects.findIndex((p) => p.id === action.payload.id || p._id === action.payload._id);
      if (index !== -1) {
        state.projects[index] = { ...state.projects[index], ...action.payload };
      }
      // Also update activeProject if it's the same
      if (state.activeProject?.id === action.payload.id || state.activeProject?._id === action.payload._id) {
        state.activeProject = { ...state.activeProject, ...action.payload };
      }
    },
    deleteProject: (state, action) => {
      state.projects = state.projects.filter((p) => p.id !== action.payload && p._id !== action.payload);
      // Clear activeProject if deleted
      if (state.activeProject?.id === action.payload || state.activeProject?._id === action.payload) {
        state.activeProject = null;
        saveActiveProjectId(null);
      }
    },
    setActiveProject: (state, action) => {
      state.activeProject = action.payload;
      // Persist to localStorage
      saveActiveProjectId(action.payload?._id || action.payload?.id || null);
    },
    selectProject: (state, action) => {
      state.selectedProject = action.payload;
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
  },
  extraReducers: (builder) => {
    builder
      // Fetch projects
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.projects = action.payload;
        // Restore active project from localStorage if not already set
        if (!state.activeProject && action.payload?.length > 0) {
          const storedProjectId = getStoredActiveProjectId();
          if (storedProjectId) {
            const savedProject = action.payload.find(
              (p) => p._id === storedProjectId || p.id === storedProjectId
            );
            if (savedProject) {
              state.activeProject = savedProject;
            }
          }
        }
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create project
      .addCase(createProjectAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProjectAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.projects.push(action.payload);
      })
      .addCase(createProjectAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update project
      .addCase(updateProjectAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProjectAsync.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.projects.findIndex((p) => p._id === action.payload._id);
        if (index !== -1) {
          state.projects[index] = action.payload;
        }
        if (state.activeProject?._id === action.payload._id) {
          state.activeProject = action.payload;
        }
      })
      .addCase(updateProjectAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete project
      .addCase(deleteProjectAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteProjectAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.projects = state.projects.filter((p) => p._id !== action.payload);
        if (state.activeProject?._id === action.payload) {
          state.activeProject = null;
          // Clear from localStorage when deleted
          saveActiveProjectId(null);
        }
      })
      .addCase(deleteProjectAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch project by ID
      .addCase(fetchProjectById.fulfilled, (state, action) => {
        state.selectedProject = action.payload;
      });
  },
});

export const {
  setProjects,
  addProject,
  updateProject,
  deleteProject,
  setActiveProject,
  selectProject,
  setFilters,
  setLoading,
  setError,
  clearError,
} = projectsSlice.actions;

export default projectsSlice.reducer;
