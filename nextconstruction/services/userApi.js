import { apiClient } from "./api";

export const getUsers = async (projectId, departmentId = null) => {
  try {
    const params = departmentId ? { departmentId } : {};
    const response = await apiClient.get(`/project/${projectId}/users`, { params });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch users",
      data: [],
    };
  }
};

export const createUser = async (projectId, userData) => {
  try {
    const response = await apiClient.post(`/project/${projectId}/user`, userData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to create user",
    };
  }
};

export const updateUser = async (userId, userData) => {
  try {
    const response = await apiClient.put(`/user/${userId}`, userData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update user",
    };
  }
};

export const deleteUser = async (userId) => {
  try {
    const response = await apiClient.delete(`/user/${userId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to delete user",
    };
  }
};

export const getUserById = async (userId) => {
  try {
    const response = await apiClient.get(`/user/${userId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch user",
    };
  }
};


export const USER_ROLES = {
  WORKER: "WORKER",
  SUPERVISOR: "SUPERVISOR",
  MANAGER: "MANAGER",
  ADMIN: "ADMIN",
};

// User statuses enum
export const USER_STATUSES = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  SUSPENDED: "Suspended",
};

// User permissions enum
export const USER_PERMISSIONS = [
  "DASHBOARD",
  "PROJECT MANAGEMENT",
  "USER MANAGEMENT",
  "INVENTORY",
  "REPORTS",
  "SETTINGS",
];

// Company types enum
export const COMPANY_TYPES = {
  COMPANY: "COMPANY",
  SUB_CONTRACTOR: "SUB_CONTRACTOR",
};

export default {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getUserById,
  USER_ROLES,
  USER_STATUSES,
  USER_PERMISSIONS,
  COMPANY_TYPES,
};
