import { apiClient } from "./api";

export const getDashboard = async (projectId) => {
  try {
    const response = await apiClient.get(`/project/${projectId}/dashboard`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch dashboard",
      data: {
        totalUsers: 0,
        totalDepartments: 0,
        activeTasks: 0,
        completedTasks: 0,
        budgetUsed: 0,
        progress: 0,
      },
    };
  }
};

export default {
  getDashboard,
};
