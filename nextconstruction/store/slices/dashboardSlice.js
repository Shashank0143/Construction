"use client";

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  stats: {
    totalProjects: 12,
    activeProjects: 5,
    completedProjects: 7,
    totalBudget: 110500000,
    totalSpent: 60150000,
    teamMembers: 303,
    onTrackProjects: 3,
    delayedProjects: 1,
    criticalProjects: 1,
  },
  revenueData: [
    { month: "Jan", revenue: 4500000, expenses: 3200000 },
    { month: "Feb", revenue: 5200000, expenses: 3800000 },
    { month: "Mar", revenue: 4800000, expenses: 3500000 },
    { month: "Apr", revenue: 6100000, expenses: 4200000 },
    { month: "May", revenue: 5700000, expenses: 4000000 },
    { month: "Jun", revenue: 6800000, expenses: 4800000 },
  ],
  projectProgress: [
    { name: "Metro Rail", progress: 75 },
    { name: "Highway Bridge", progress: 45 },
    { name: "Commercial Complex", progress: 60 },
    { name: "Residential Township", progress: 25 },
    { name: "Water Treatment", progress: 90 },
  ],
  departmentData: [
    { name: "Engineering", value: 35, fill: "#4f46e5" },
    { name: "Operations", value: 28, fill: "#22c55e" },
    { name: "Management", value: 18, fill: "#f97316" },
    { name: "Quality", value: 12, fill: "#a855f7" },
    { name: "Safety", value: 7, fill: "#06b6d4" },
  ],
  recentActivities: [
    {
      id: 1,
      action: "Project milestone completed",
      project: "Metro Rail Extension",
      user: "John Smith",
      time: "2 hours ago",
      type: "success",
    },
    {
      id: 2,
      action: "Budget approval requested",
      project: "Commercial Complex",
      user: "Mike Chen",
      time: "4 hours ago",
      type: "warning",
    },
    {
      id: 3,
      action: "Safety inspection scheduled",
      project: "Highway Bridge",
      user: "Lisa Anderson",
      time: "5 hours ago",
      type: "info",
    },
    {
      id: 4,
      action: "Delay reported",
      project: "Residential Township",
      user: "Emily Davis",
      time: "1 day ago",
      type: "error",
    },
    {
      id: 5,
      action: "Quality check passed",
      project: "Water Treatment Plant",
      user: "Robert Wilson",
      time: "2 days ago",
      type: "success",
    },
  ],
  notifications: [
    { id: 1, message: "New project approval pending", read: false },
    { id: 2, message: "Budget threshold alert for Highway Bridge", read: false },
    { id: 3, message: "Team meeting scheduled for tomorrow", read: true },
  ],
  loading: false,
  error: null,
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setStats: (state, action) => {
      state.stats = action.payload;
    },
    setRevenueData: (state, action) => {
      state.revenueData = action.payload;
    },
    setProjectProgress: (state, action) => {
      state.projectProgress = action.payload;
    },
    setDepartmentData: (state, action) => {
      state.departmentData = action.payload;
    },
    setRecentActivities: (state, action) => {
      state.recentActivities = action.payload;
    },
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload);
    },
    markNotificationRead: (state, action) => {
      const notification = state.notifications.find(
        (n) => n.id === action.payload
      );
      if (notification) {
        notification.read = true;
      }
    },
    clearNotifications: (state) => {
      state.notifications = [];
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
  setStats,
  setRevenueData,
  setProjectProgress,
  setDepartmentData,
  setRecentActivities,
  addNotification,
  markNotificationRead,
  clearNotifications,
  setLoading,
  setError,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
