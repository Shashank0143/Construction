import { apiClient } from "./api";

export const getBOQ = async (projectId) => {
  try {
    const response = await apiClient.get(`/project/${projectId}/boq`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch BOQ",
      data: [],
    };
  }
};

export const createBOQ = async (boqData) => {
  try {
    const response = await apiClient.post("/boq", boqData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to create BOQ",
    };
  }
};

export const updateBOQ = async (boqId, boqData) => {
  try {
    const response = await apiClient.put(`/boq/${boqId}`, boqData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update BOQ",
    };
  }
};

export const deleteBOQ = async (boqId) => {
  try {
    const response = await apiClient.delete(`/boq/${boqId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to delete BOQ",
    };
  }
};

export default {
  getBOQ,
  createBOQ,
  updateBOQ,
  deleteBOQ,
};
