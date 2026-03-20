import { apiClient } from "./api";

export const getUnits = async (projectId) => {
  try {
    const response = await apiClient.get(`/project/${projectId}/units`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch units",
      data: [],
    };
  }
};

export const getUnitById = async (unitId) => {
  try {
    const response = await apiClient.get(`/unit/${unitId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch unit",
    };
  }
};

export const createUnit = async (projectId, unitData) => {
  try {
    const response = await apiClient.post(`/project/${projectId}/unit`, unitData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to create unit",
    };
  }
};

export const updateUnit = async (unitId, unitData) => {
  try {
    const response = await apiClient.put(`/unit/${unitId}`, unitData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update unit",
    };
  }
};

export const deleteUnit = async (unitId) => {
  try {
    const response = await apiClient.delete(`/unit/${unitId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to delete unit",
    };
  }
};
