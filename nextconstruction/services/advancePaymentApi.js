import { apiClient } from "./api";

// Get user's own advance payments
export const getMyAdvancePayments = async () => {
  try {
    const response = await apiClient.get("/advance-payment/my");
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch advance payments",
      data: [],
    };
  }
};

// Apply for advance payment
export const applyAdvancePayment = async (data) => {
  try {
    const response = await apiClient.post("/advance-payment/apply", data);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to apply for advance payment",
    };
  }
};

// Cancel advance payment
export const cancelAdvancePayment = async (id) => {
  try {
    const response = await apiClient.patch(`/advance-payment/${id}/cancel`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to cancel advance payment",
    };
  }
};

// Admin: Get all advance payments
export const getAdvancePayments = async (params = {}) => {
  try {
    const response = await apiClient.get("/advance-payment", { params });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch advance payments",
      data: [],
    };
  }
};

// Admin: Approve advance payment
export const approveAdvancePayment = async (id, data = {}) => {
  try {
    const response = await apiClient.patch(`/advance-payment/${id}/approve`, data);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to approve advance payment",
    };
  }
};

// Admin: Reject advance payment
export const rejectAdvancePayment = async (id, data = {}) => {
  try {
    const response = await apiClient.patch(`/advance-payment/${id}/reject`, data);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to reject advance payment",
    };
  }
};

// Admin: Disburse advance payment
export const disburseAdvancePayment = async (id, data = {}) => {
  try {
    const response = await apiClient.patch(`/advance-payment/${id}/disburse`, data);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to disburse advance payment",
    };
  }
};

export default {
  getMyAdvancePayments,
  applyAdvancePayment,
  cancelAdvancePayment,
  getAdvancePayments,
  approveAdvancePayment,
  rejectAdvancePayment,
  disburseAdvancePayment,
};
