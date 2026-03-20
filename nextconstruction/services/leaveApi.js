import { apiClient } from "./api";

// Get all leave requests (admin/hr)
export const getLeaves = async (params = {}) => {
  try {
    const response = await apiClient.get("/leave", { params });
    return { success: true, data: response.data.data || response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch leave requests",
      data: [],
    };
  }
};

// Get current user's leave requests
export const getMyLeaves = async (params = {}) => {
  try {
    const response = await apiClient.get("/leave/my", { params });
    return { success: true, data: response.data.data || response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch leave requests",
      data: [],
    };
  }
};

// Get single leave request by ID
export const getLeaveById = async (leaveId) => {
  try {
    const response = await apiClient.get(`/leave/${leaveId}`);
    return { success: true, data: response.data.data || response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch leave request",
    };
  }
};

// Create new leave request
export const createLeave = async (leaveData) => {
  try {
    const response = await apiClient.post("/leave", leaveData);
    return { success: true, data: response.data.data || response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to create leave request",
    };
  }
};

// Update leave request
export const updateLeave = async (leaveId, leaveData) => {
  try {
    const response = await apiClient.put(`/leave/${leaveId}`, leaveData);
    return { success: true, data: response.data.data || response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update leave request",
    };
  }
};

// Delete leave request
export const deleteLeave = async (leaveId) => {
  try {
    const response = await apiClient.delete(`/leave/${leaveId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to delete leave request",
    };
  }
};

// Approve leave request
export const approveLeave = async (leaveId) => {
  try {
    const response = await apiClient.post(`/leave/${leaveId}/approve`);
    return { success: true, data: response.data.data || response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to approve leave request",
    };
  }
};

// Reject leave request
export const rejectLeave = async (leaveId, rejectionReason = "") => {
  try {
    const response = await apiClient.post(`/leave/${leaveId}/reject`, { rejectionReason });
    return { success: true, data: response.data.data || response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to reject leave request",
    };
  }
};

// Cancel leave request
export const cancelLeave = async (leaveId) => {
  try {
    const response = await apiClient.post(`/leave/${leaveId}/cancel`);
    return { success: true, data: response.data.data || response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to cancel leave request",
    };
  }
};

// Get leave balance for a user
export const getLeaveBalance = async (userId, year) => {
  try {
    const response = await apiClient.get(`/leave/balance/${userId}`, {
      params: { year },
    });
    return { success: true, data: response.data.data || response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch leave balance",
      data: {},
    };
  }
};

// Get leave summary/statistics
export const getLeaveSummary = async (params = {}) => {
  try {
    const response = await apiClient.get("/leave/summary", { params });
    return { success: true, data: response.data.data || response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch leave summary",
      data: { byStatus: [], byType: [] },
    };
  }
};

// Leave types constant
export const LEAVE_TYPES = [
  "Sick Leave",
  "Casual Leave",
  "Annual Leave",
  "Maternity Leave",
  "Paternity Leave",
  "Unpaid Leave",
  "Compensatory Off",
  "Emergency Leave",
];

// Leave status constant
export const LEAVE_STATUS = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

export default {
  getLeaves,
  getMyLeaves,
  getLeaveById,
  createLeave,
  updateLeave,
  deleteLeave,
  approveLeave,
  rejectLeave,
  cancelLeave,
  getLeaveBalance,
  getLeaveSummary,
  LEAVE_TYPES,
  LEAVE_STATUS,
};
