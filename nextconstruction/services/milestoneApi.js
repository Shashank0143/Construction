import { apiClient } from "./api";

export const getMilestones = async (projectId) => {
  try {
    const response = await apiClient.get(`/project/${projectId}/milestones`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch milestones",
      data: [],
    };
  }
};

export const updateMilestone = async (milestoneData) => {
  try {
    const response = await apiClient.post("/milestone/update", milestoneData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update milestone",
    };
  }
};

export const createMilestone = async (projectId, milestoneData) => {
  try {
    const response = await apiClient.post(`/project/${projectId}/milestone`, milestoneData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to create milestone",
    };
  }
};

export const deleteMilestone = async (milestoneId) => {
  try {
    const response = await apiClient.delete(`/milestone/${milestoneId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to delete milestone",
    };
  }
};

export default {
  getMilestones,
  updateMilestone,
  createMilestone,
  deleteMilestone,
};
