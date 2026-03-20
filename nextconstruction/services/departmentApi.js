import { apiClient } from "./api";

export const getDepartments = async (projectId) => {
  try {
    const response = await apiClient.get(`/project/${projectId}/departments`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch departments",
      data: [],
    };
  }
};

export const getDepartmentById = async (departmentId) => {
  try {
    const response = await apiClient.get(`/department/${departmentId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch department",
    };
  }
};

export const createDepartment = async (projectId, departmentData) => {
  try {
    const response = await apiClient.post(`/project/${projectId}/department`, departmentData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to create department",
    };
  }
};

export const updateDepartment = async (departmentId, departmentData) => {
  try {
    const response = await apiClient.put(`/department/${departmentId}`, departmentData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update department",
    };
  }
};

export const deleteDepartment = async (departmentId) => {
  try {
    const response = await apiClient.delete(`/department/${departmentId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to delete department",
    };
  }
};

export default {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
