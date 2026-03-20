import { apiClient } from "./api";

export const getSubcontractors = async (departmentId) => {
  try {
    const response = await apiClient.get(`/department/${departmentId}/subcontractors`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch subcontractors",
      data: [],
    };
  }
};

export const getSubcontractorById = async (subcontractorId) => {
  try {
    const response = await apiClient.get(`/subcontractor/${subcontractorId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch subcontractor",
    };
  }
};

export const createSubcontractor = async (projectId, departmentId, subcontractorData) => {
  try {
    const response = await apiClient.post(
      `/project/${projectId}/department/${departmentId}/subcontractor`,
      subcontractorData
    );
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to create subcontractor",
    };
  }
};

export const updateSubcontractor = async (subcontractorId, subcontractorData) => {
  try {
    const response = await apiClient.put(`/subcontractor/${subcontractorId}`, subcontractorData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update subcontractor",
    };
  }
};

export const deleteSubcontractor = async (subcontractorId) => {
  try {
    const response = await apiClient.delete(`/subcontractor/${subcontractorId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to delete subcontractor",
    };
  }
};

export default {
  getSubcontractors,
  getSubcontractorById,
  createSubcontractor,
  updateSubcontractor,
  deleteSubcontractor,
};
