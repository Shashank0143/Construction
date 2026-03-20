"use client";

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  tasks: [
    {
      id: 1,
      title: "Foundation concrete pouring",
      description: "Complete foundation concrete work for Block A",
      project: "Building Construction - Phase 1",
      projectId: 1,
      assignee: "John Smith",
      assigneeId: 1,
      status: "In Progress",
      priority: "High",
      dueDate: "2026-03-20",
      createdAt: "2026-03-01",
      progress: 65,
    },
    {
      id: 2,
      title: "Electrical wiring inspection",
      description: "Inspect and approve electrical wiring for floors 1-5",
      project: "Building Construction - Phase 1",
      projectId: 1,
      assignee: "Sarah Johnson",
      assigneeId: 2,
      status: "Todo",
      priority: "Medium",
      dueDate: "2026-03-25",
      createdAt: "2026-03-05",
      progress: 0,
    },
    {
      id: 3,
      title: "Plumbing system testing",
      description: "Pressure test all plumbing connections",
      project: "Road Infrastructure",
      projectId: 2,
      assignee: "Mike Wilson",
      assigneeId: 3,
      status: "Done",
      priority: "High",
      dueDate: "2026-03-10",
      createdAt: "2026-02-28",
      progress: 100,
    },
    {
      id: 4,
      title: "Safety equipment audit",
      description: "Audit all safety equipment on site",
      project: "Metro Rail Extension",
      projectId: 3,
      assignee: "Emily Davis",
      assigneeId: 4,
      status: "In Progress",
      priority: "Critical",
      dueDate: "2026-03-15",
      createdAt: "2026-03-02",
      progress: 45,
    },
    {
      id: 5,
      title: "Material procurement review",
      description: "Review and approve pending material orders",
      project: "Shopping Mall Complex",
      projectId: 4,
      assignee: "Robert Brown",
      assigneeId: 5,
      status: "Blocked",
      priority: "High",
      dueDate: "2026-03-18",
      createdAt: "2026-03-04",
      progress: 30,
    },
    {
      id: 6,
      title: "Structural beam installation",
      description: "Install main structural beams for level 3",
      project: "Building Construction - Phase 1",
      projectId: 1,
      assignee: "John Smith",
      assigneeId: 1,
      status: "Todo",
      priority: "High",
      dueDate: "2026-03-28",
      createdAt: "2026-03-08",
      progress: 0,
    },
    {
      id: 7,
      title: "HVAC system design approval",
      description: "Get final approval for HVAC system design",
      project: "Shopping Mall Complex",
      projectId: 4,
      assignee: "Sarah Johnson",
      assigneeId: 2,
      status: "In Progress",
      priority: "Medium",
      dueDate: "2026-03-22",
      createdAt: "2026-03-06",
      progress: 75,
    },
    {
      id: 8,
      title: "Site drainage assessment",
      description: "Assess and document site drainage conditions",
      project: "Road Infrastructure",
      projectId: 2,
      assignee: "Mike Wilson",
      assigneeId: 3,
      status: "Done",
      priority: "Low",
      dueDate: "2026-03-08",
      createdAt: "2026-02-25",
      progress: 100,
    },
    {
      id: 9,
      title: "Vendor contract negotiation",
      description: "Finalize contract terms with steel supplier",
      project: "Metro Rail Extension",
      projectId: 3,
      assignee: "Emily Davis",
      assigneeId: 4,
      status: "Blocked",
      priority: "Critical",
      dueDate: "2026-03-14",
      createdAt: "2026-03-01",
      progress: 60,
    },
    {
      id: 10,
      title: "Quality inspection report",
      description: "Prepare weekly quality inspection report",
      project: "Residential Complex",
      projectId: 5,
      assignee: "Robert Brown",
      assigneeId: 5,
      status: "Todo",
      priority: "Medium",
      dueDate: "2026-03-30",
      createdAt: "2026-03-10",
      progress: 0,
    },
  ],
  selectedTask: null,
  filters: {
    status: "all",
    priority: "all",
    project: "all",
    search: "",
  },
  loading: false,
  error: null,
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setTasks: (state, action) => {
      state.tasks = action.payload;
    },
    addTask: (state, action) => {
      state.tasks.push({
        ...action.payload,
        id: Date.now(),
        createdAt: new Date().toISOString().split("T")[0],
        progress: 0,
      });
    },
    updateTask: (state, action) => {
      const index = state.tasks.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = { ...state.tasks[index], ...action.payload };
      }
    },
    deleteTask: (state, action) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    },
    selectTask: (state, action) => {
      state.selectedTask = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    updateTaskStatus: (state, action) => {
      const { id, status, progress } = action.payload;
      const task = state.tasks.find((t) => t.id === id);
      if (task) {
        task.status = status;
        if (progress !== undefined) task.progress = progress;
        if (status === "Done") task.progress = 100;
      }
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  setTasks,
  addTask,
  updateTask,
  deleteTask,
  selectTask,
  setFilters,
  updateTaskStatus,
  setLoading,
  setError,
} = tasksSlice.actions;

export default tasksSlice.reducer;
