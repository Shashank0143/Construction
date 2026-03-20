import { apiClient } from "./api";

// Helper to convert blob to base64
const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// Check-in with location and selfie
export const checkIn = async (checkInData) => {
  try {
    let selfieUrl = null;
    if (checkInData.selfie) {
      selfieUrl = await blobToBase64(checkInData.selfie);
    }

    const response = await apiClient.post("/attendance/check-in", {
      latitude: checkInData.latitude,
      longitude: checkInData.longitude,
      address: checkInData.address || "",
      checkInTime: new Date().toISOString(),
      selfieUrl,
      projectId: checkInData.projectId,
    });
    // Backend returns { success: true, data: {...} }, pass it directly
    return response.data;
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to check in",
    };
  }
};

// Check-out with location and optional selfie
export const checkOut = async (checkOutData) => {
  try {
    let selfieUrl = null;
    if (checkOutData.selfie) {
      selfieUrl = await blobToBase64(checkOutData.selfie);
    }

    const response = await apiClient.post("/attendance/check-out", {
      latitude: checkOutData.latitude,
      longitude: checkOutData.longitude,
      address: checkOutData.address || "",
      checkOutTime: new Date().toISOString(),
      selfieUrl,
      projectId: checkOutData.projectId,
    });
    // Backend returns { success: true, data: {...} }, pass it directly
    return response.data;
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to check out",
    };
  }
};

// Get today's attendance status
export const getTodayAttendance = async () => {
  try {
    const response = await apiClient.get("/attendance/today");
    // Backend returns { success: true, data: attendance }, pass it directly
    return response.data;
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch today's attendance",
      data: null,
    };
  }
};

// Get user's attendance history
export const getAttendanceHistory = async (params = {}) => {
  try {
    const response = await apiClient.get("/attendance/history", { params });
    // Backend returns { success: true, data: [...] }, pass it directly
    return response.data;
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch attendance history",
      data: [],
    };
  }
};

// Get user's monthly summary
export const getMonthlySummary = async (month, year) => {
  try {
    const response = await apiClient.get("/attendance/monthly-summary", {
      params: { month, year },
    });
    // Backend returns { success: true, data: {...} }, pass it directly
    return response.data;
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch monthly summary",
      data: {
        totalDays: 0,
        presentDays: 0,
        absentDays: 0,
        lateDays: 0,
        totalHours: 0,
      },
    };
  }
};

export default {
  checkIn,
  checkOut,
  getTodayAttendance,
  getAttendanceHistory,
  getMonthlySummary,
};
