import { apiClient } from "./api";

export const getProjects = async () => {
  try {
    const response = await apiClient.get("/project");
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch projects",
      data: [],
    };
  }
};

export const getProjectById = async (projectId) => {
  try {
    const response = await apiClient.get(`/project/${projectId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch project",
    };
  }
};


export const createProject = async (projectData) => {
  try {
    const response = await apiClient.post("/project", projectData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to create project",
    };
  }
};

export const updateProject = async (projectId, projectData) => {
  try {
    const response = await apiClient.put(`/project/${projectId}`, projectData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update project",
    };
  }
};

export const deleteProject = async (projectId) => {
  try {
    const response = await apiClient.delete(`/project/${projectId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to delete project",
    };
  }
};

export const getProjectReports = async (projectId) => {
  try {
    const response = await apiClient.get(`/project/${projectId}/reports`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch reports",
      data: [],
    };
  }
};

export default {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getProjectReports,
};
