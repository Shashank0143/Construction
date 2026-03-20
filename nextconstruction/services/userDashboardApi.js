import { apiClient } from "./api";

// Get user's dashboard summary
export const getMyDashboard = async () => {
  try {
    const response = await apiClient.get("/my/dashboard");
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch dashboard",
    };
  }
};

// Get user's profile
export const getMyProfile = async () => {
  try {
    const response = await apiClient.get("/my/profile");
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch profile",
    };
  }
};

// Get user's monthly attendance
export const getMyAttendance = async (month, year) => {
  try {
    const params = {};
    if (month) params.month = month;
    if (year) params.year = year;
    
    const response = await apiClient.get("/my/attendance", { params });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch attendance",
    };
  }
};

// Get user's leaves
export const getMyLeaves = async (year) => {
  try {
    const params = {};
    if (year) params.year = year;
    
    const response = await apiClient.get("/my/leaves", { params });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch leaves",
    };
  }
};

// Apply for leave
export const applyLeave = async (data) => {
  try {
    const response = await apiClient.post("/my/leaves/apply", data);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to apply for leave",
    };
  }
};

// Get user's salary
export const getMySalary = async (year) => {
  try {
    const params = {};
    if (year) params.year = year;
    
    const response = await apiClient.get("/my/salary", { params });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch salary",
    };
  }
};

export default {
  getMyDashboard,
  getMyProfile,
  getMyAttendance,
  getMyLeaves,
  applyLeave,
  getMySalary,
};
