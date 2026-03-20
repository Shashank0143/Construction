import { apiClient } from "./api";

export const getAttendance = async (params = {}) => {
  try {
    const response = await apiClient.get("/attendance", {
      params,
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch attendance",
      data: [],
    };
  }
};

export const getAttendanceByRange = async (params = {}) => {
  try {
    const response = await apiClient.get("/attendance/range", {
      params,
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch attendance",
      data: [],
    };
  }
};

export const addManualAttendance = async (attendanceData) => {
  try {
    const response = await apiClient.post("/attendance/manual", attendanceData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to add attendance",
    };
  }
};

export const updateAttendance = async (attendanceId, attendanceData) => {
  try {
    const response = await apiClient.put(`/attendance/${attendanceId}`, attendanceData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update attendance",
    };
  }
};

export const deleteAttendance = async (attendanceId) => {
  try {
    const response = await apiClient.delete(`/attendance/${attendanceId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to delete attendance",
    };
  }
};

export const getUserAttendanceSummary = async (userId, month) => {
  try {
    const response = await apiClient.get(`/attendance/user/${userId}/summary`, {
      params: { month },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch summary",
      data: {
        presentDays: 0,
        absentDays: 0,
        halfDays: 0,
        leaveDays: 0,
      },
    };
  }
};

export const ATTENDANCE_STATUS = {
  PRESENT: "Present",
  ABSENT: "Absent",
  HALF_DAY: "Half-Day",
  LEAVE: "Leave",
};

export default {
  getAttendance,
  getAttendanceByRange,
  addManualAttendance,
  updateAttendance,
  deleteAttendance,
  getUserAttendanceSummary,
  ATTENDANCE_STATUS,
};
