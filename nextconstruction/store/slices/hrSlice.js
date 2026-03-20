"use client";

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getPayroll as fetchPayrollApi,
  generatePayroll as generatePayrollApi,
  markPayrollPaid as markPayrollPaidApi,
  updatePayroll as updatePayrollApi,
  getPayrollSummary as fetchPayrollSummaryApi,
} from "@/services/payrollApi";
import {
  getAttendance as fetchAttendanceApi,
  getAttendanceByRange as fetchAttendanceByRangeApi,
  addManualAttendance as addManualAttendanceApi,
  updateAttendance as updateAttendanceApi,
  deleteAttendance as deleteAttendanceApi,
  getUserAttendanceSummary as fetchUserAttendanceSummaryApi,
} from "@/services/attendanceApi";
import {
  getLeaves as fetchLeavesApi,
  createLeave as createLeaveApi,
  updateLeave as updateLeaveApi,
  deleteLeave as deleteLeaveApi,
  approveLeave as approveLeaveApi,
  rejectLeave as rejectLeaveApi,
  cancelLeave as cancelLeaveApi,
  getLeaveBalance as getLeaveBalanceApi,
  LEAVE_TYPES,
} from "@/services/leaveApi";

// ==================== PAYROLL ASYNC THUNKS ====================

export const fetchPayroll = createAsyncThunk(
  "hr/fetchPayroll",
  async (params = {}, { rejectWithValue }) => {
    const response = await fetchPayrollApi(params);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const generatePayrollAsync = createAsyncThunk(
  "hr/generatePayroll",
  async (params = {}, { rejectWithValue }) => {
    const response = await generatePayrollApi(params);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const markPayrollPaidAsync = createAsyncThunk(
  "hr/markPayrollPaid",
  async (payrollId, { rejectWithValue }) => {
    const response = await markPayrollPaidApi(payrollId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data.data || response.data;
  }
);

export const updatePayrollAsync = createAsyncThunk(
  "hr/updatePayroll",
  async ({ payrollId, payrollData }, { rejectWithValue }) => {
    const response = await updatePayrollApi(payrollId, payrollData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data.data || response.data;
  }
);

export const fetchPayrollSummary = createAsyncThunk(
  "hr/fetchPayrollSummary",
  async ({ projectId, month }, { rejectWithValue }) => {
    const response = await fetchPayrollSummaryApi(projectId, month);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

// ==================== ATTENDANCE ASYNC THUNKS ====================

export const fetchAttendance = createAsyncThunk(
  "hr/fetchAttendance",
  async (params = {}, { rejectWithValue }) => {
    const response = await fetchAttendanceApi(params);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const fetchAttendanceByRange = createAsyncThunk(
  "hr/fetchAttendanceByRange",
  async (params = {}, { rejectWithValue }) => {
    const response = await fetchAttendanceByRangeApi(params);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const addManualAttendanceAsync = createAsyncThunk(
  "hr/addManualAttendance",
  async (attendanceData, { rejectWithValue }) => {
    const response = await addManualAttendanceApi(attendanceData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data.data || response.data;
  }
);

export const updateAttendanceAsync = createAsyncThunk(
  "hr/updateAttendance",
  async ({ attendanceId, attendanceData }, { rejectWithValue }) => {
    const response = await updateAttendanceApi(attendanceId, attendanceData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data.data || response.data;
  }
);

export const deleteAttendanceAsync = createAsyncThunk(
  "hr/deleteAttendance",
  async (attendanceId, { rejectWithValue }) => {
    const response = await deleteAttendanceApi(attendanceId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return attendanceId;
  }
);

export const fetchUserAttendanceSummary = createAsyncThunk(
  "hr/fetchUserAttendanceSummary",
  async ({ userId, month }, { rejectWithValue }) => {
    const response = await fetchUserAttendanceSummaryApi(userId, month);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

// ==================== LEAVE ASYNC THUNKS ====================

export const fetchLeaves = createAsyncThunk(
  "hr/fetchLeaves",
  async (params = {}, { rejectWithValue }) => {
    const response = await fetchLeavesApi(params);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const createLeaveAsync = createAsyncThunk(
  "hr/createLeave",
  async (leaveData, { rejectWithValue }) => {
    const response = await createLeaveApi(leaveData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const updateLeaveAsync = createAsyncThunk(
  "hr/updateLeave",
  async ({ leaveId, leaveData }, { rejectWithValue }) => {
    const response = await updateLeaveApi(leaveId, leaveData);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const deleteLeaveAsync = createAsyncThunk(
  "hr/deleteLeave",
  async (leaveId, { rejectWithValue }) => {
    const response = await deleteLeaveApi(leaveId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return leaveId;
  }
);

export const approveLeaveAsync = createAsyncThunk(
  "hr/approveLeave",
  async (leaveId, { rejectWithValue }) => {
    const response = await approveLeaveApi(leaveId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const rejectLeaveAsync = createAsyncThunk(
  "hr/rejectLeave",
  async ({ leaveId, rejectionReason }, { rejectWithValue }) => {
    const response = await rejectLeaveApi(leaveId, rejectionReason);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const cancelLeaveAsync = createAsyncThunk(
  "hr/cancelLeave",
  async (leaveId, { rejectWithValue }) => {
    const response = await cancelLeaveApi(leaveId);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

export const fetchLeaveBalance = createAsyncThunk(
  "hr/fetchLeaveBalance",
  async ({ userId, year }, { rejectWithValue }) => {
    const response = await getLeaveBalanceApi(userId, year);
    if (!response.success) {
      return rejectWithValue(response.message);
    }
    return response.data;
  }
);

const initialState = {
  // Attendance records
  attendance: [],
  attendanceLoading: false,
  attendanceError: null,

  // Payroll records
  payroll: [],
  payrollLoading: false,
  payrollError: null,
  payrollSummary: null,

  // Leave requests
  leaveRequests: [],
  leaveLoading: false,
  leaveError: null,
  leaveBalance: null,

  // Leave types
  leaveTypes: LEAVE_TYPES,

  // Roles
  roles: ["SUPERVISOR", "WORKER", "MANAGER", "ENGINEER", "HR", "ADMIN", "ACCOUNTANT"],

  // General loading/error
  loading: false,
  error: null,
};

const hrSlice = createSlice({
  name: "hr",
  initialState,
  reducers: {
    // Attendance local actions
    addAttendance: (state, action) => {
      state.attendance.push(action.payload);
    },
    updateAttendance: (state, action) => {
      const id = action.payload._id || action.payload.id;
      const index = state.attendance.findIndex((a) => (a._id || a.id) === id);
      if (index !== -1) {
        state.attendance[index] = action.payload;
      }
    },
    clearAttendance: (state) => {
      state.attendance = [];
    },

    // Payroll local actions
    clearPayroll: (state) => {
      state.payroll = [];
      state.payrollSummary = null;
    },

    // Leave request actions (kept for backwards compatibility - prefer async thunks)
    addLeaveRequest: (state, action) => {
      state.leaveRequests.push({
        ...action.payload,
        id: action.payload.id || Date.now(),
        _id: action.payload._id || action.payload.id || Date.now().toString(),
        status: action.payload.status || "Pending",
        appliedOn: action.payload.appliedOn || new Date().toISOString().slice(0, 10),
      });
    },
    clearLeaveRequests: (state) => {
      state.leaveRequests = [];
      state.leaveBalance = null;
    },

    // Error handling
    clearError: (state) => {
      state.error = null;
      state.attendanceError = null;
      state.payrollError = null;
      state.leaveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ==================== PAYROLL ====================
      // Fetch payroll
      .addCase(fetchPayroll.pending, (state) => {
        state.payrollLoading = true;
        state.payrollError = null;
      })
      .addCase(fetchPayroll.fulfilled, (state, action) => {
        state.payrollLoading = false;
        state.payroll = action.payload;
      })
      .addCase(fetchPayroll.rejected, (state, action) => {
        state.payrollLoading = false;
        state.payrollError = action.payload;
      })
      // Generate payroll
      .addCase(generatePayrollAsync.pending, (state) => {
        state.payrollLoading = true;
        state.payrollError = null;
      })
      .addCase(generatePayrollAsync.fulfilled, (state, action) => {
        state.payrollLoading = false;
        // Refresh payroll data after generation
        if (action.payload.payrolls) {
          state.payroll = action.payload.payrolls;
        }
      })
      .addCase(generatePayrollAsync.rejected, (state, action) => {
        state.payrollLoading = false;
        state.payrollError = action.payload;
      })
      // Mark payroll paid
      .addCase(markPayrollPaidAsync.pending, (state) => {
        state.payrollLoading = true;
      })
      .addCase(markPayrollPaidAsync.fulfilled, (state, action) => {
        state.payrollLoading = false;
        const updatedPayroll = action.payload;
        const id = updatedPayroll._id || updatedPayroll.id;
        const index = state.payroll.findIndex((p) => (p._id || p.id) === id);
        if (index !== -1) {
          state.payroll[index] = updatedPayroll;
        }
      })
      .addCase(markPayrollPaidAsync.rejected, (state, action) => {
        state.payrollLoading = false;
        state.payrollError = action.payload;
      })
      // Update payroll
      .addCase(updatePayrollAsync.pending, (state) => {
        state.payrollLoading = true;
      })
      .addCase(updatePayrollAsync.fulfilled, (state, action) => {
        state.payrollLoading = false;
        const updatedPayroll = action.payload;
        const id = updatedPayroll._id || updatedPayroll.id;
        const index = state.payroll.findIndex((p) => (p._id || p.id) === id);
        if (index !== -1) {
          state.payroll[index] = updatedPayroll;
        }
      })
      .addCase(updatePayrollAsync.rejected, (state, action) => {
        state.payrollLoading = false;
        state.payrollError = action.payload;
      })
      // Fetch payroll summary
      .addCase(fetchPayrollSummary.fulfilled, (state, action) => {
        state.payrollSummary = action.payload;
      })
      // ==================== ATTENDANCE ====================
      // Fetch attendance
      .addCase(fetchAttendance.pending, (state) => {
        state.attendanceLoading = true;
        state.attendanceError = null;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.attendanceLoading = false;
        state.attendance = action.payload;
      })
      .addCase(fetchAttendance.rejected, (state, action) => {
        state.attendanceLoading = false;
        state.attendanceError = action.payload;
      })
      // Fetch attendance by range
      .addCase(fetchAttendanceByRange.pending, (state) => {
        state.attendanceLoading = true;
        state.attendanceError = null;
      })
      .addCase(fetchAttendanceByRange.fulfilled, (state, action) => {
        state.attendanceLoading = false;
        state.attendance = action.payload;
      })
      .addCase(fetchAttendanceByRange.rejected, (state, action) => {
        state.attendanceLoading = false;
        state.attendanceError = action.payload;
      })
      // Add manual attendance
      .addCase(addManualAttendanceAsync.pending, (state) => {
        state.attendanceLoading = true;
      })
      .addCase(addManualAttendanceAsync.fulfilled, (state, action) => {
        state.attendanceLoading = false;
        state.attendance.push(action.payload);
      })
      .addCase(addManualAttendanceAsync.rejected, (state, action) => {
        state.attendanceLoading = false;
        state.attendanceError = action.payload;
      })
      // Update attendance
      .addCase(updateAttendanceAsync.pending, (state) => {
        state.attendanceLoading = true;
      })
      .addCase(updateAttendanceAsync.fulfilled, (state, action) => {
        state.attendanceLoading = false;
        const updated = action.payload;
        const id = updated._id || updated.id;
        const index = state.attendance.findIndex((a) => (a._id || a.id) === id);
        if (index !== -1) {
          state.attendance[index] = updated;
        }
      })
      .addCase(updateAttendanceAsync.rejected, (state, action) => {
        state.attendanceLoading = false;
        state.attendanceError = action.payload;
      })
      // Delete attendance
      .addCase(deleteAttendanceAsync.pending, (state) => {
        state.attendanceLoading = true;
      })
      .addCase(deleteAttendanceAsync.fulfilled, (state, action) => {
        state.attendanceLoading = false;
        const deletedId = action.payload;
        state.attendance = state.attendance.filter((a) => (a._id || a.id) !== deletedId);
      })
      .addCase(deleteAttendanceAsync.rejected, (state, action) => {
        state.attendanceLoading = false;
        state.attendanceError = action.payload;
      })
      // ==================== LEAVE ====================
      // Fetch leaves
      .addCase(fetchLeaves.pending, (state) => {
        state.leaveLoading = true;
        state.leaveError = null;
      })
      .addCase(fetchLeaves.fulfilled, (state, action) => {
        state.leaveLoading = false;
        state.leaveRequests = action.payload;
      })
      .addCase(fetchLeaves.rejected, (state, action) => {
        state.leaveLoading = false;
        state.leaveError = action.payload;
      })
      // Create leave
      .addCase(createLeaveAsync.pending, (state) => {
        state.leaveLoading = true;
        state.leaveError = null;
      })
      .addCase(createLeaveAsync.fulfilled, (state, action) => {
        state.leaveLoading = false;
        state.leaveRequests.unshift(action.payload);
      })
      .addCase(createLeaveAsync.rejected, (state, action) => {
        state.leaveLoading = false;
        state.leaveError = action.payload;
      })
      // Update leave
      .addCase(updateLeaveAsync.pending, (state) => {
        state.leaveLoading = true;
      })
      .addCase(updateLeaveAsync.fulfilled, (state, action) => {
        state.leaveLoading = false;
        const updated = action.payload;
        const id = updated._id || updated.id;
        const index = state.leaveRequests.findIndex((l) => (l._id || l.id) === id);
        if (index !== -1) {
          state.leaveRequests[index] = updated;
        }
      })
      .addCase(updateLeaveAsync.rejected, (state, action) => {
        state.leaveLoading = false;
        state.leaveError = action.payload;
      })
      // Delete leave
      .addCase(deleteLeaveAsync.pending, (state) => {
        state.leaveLoading = true;
      })
      .addCase(deleteLeaveAsync.fulfilled, (state, action) => {
        state.leaveLoading = false;
        const deletedId = action.payload;
        state.leaveRequests = state.leaveRequests.filter((l) => (l._id || l.id) !== deletedId);
      })
      .addCase(deleteLeaveAsync.rejected, (state, action) => {
        state.leaveLoading = false;
        state.leaveError = action.payload;
      })
      // Approve leave
      .addCase(approveLeaveAsync.pending, (state) => {
        state.leaveLoading = true;
      })
      .addCase(approveLeaveAsync.fulfilled, (state, action) => {
        state.leaveLoading = false;
        const updated = action.payload;
        const id = updated._id || updated.id;
        const index = state.leaveRequests.findIndex((l) => (l._id || l.id) === id);
        if (index !== -1) {
          state.leaveRequests[index] = updated;
        }
      })
      .addCase(approveLeaveAsync.rejected, (state, action) => {
        state.leaveLoading = false;
        state.leaveError = action.payload;
      })
      // Reject leave
      .addCase(rejectLeaveAsync.pending, (state) => {
        state.leaveLoading = true;
      })
      .addCase(rejectLeaveAsync.fulfilled, (state, action) => {
        state.leaveLoading = false;
        const updated = action.payload;
        const id = updated._id || updated.id;
        const index = state.leaveRequests.findIndex((l) => (l._id || l.id) === id);
        if (index !== -1) {
          state.leaveRequests[index] = updated;
        }
      })
      .addCase(rejectLeaveAsync.rejected, (state, action) => {
        state.leaveLoading = false;
        state.leaveError = action.payload;
      })
      // Cancel leave
      .addCase(cancelLeaveAsync.pending, (state) => {
        state.leaveLoading = true;
      })
      .addCase(cancelLeaveAsync.fulfilled, (state, action) => {
        state.leaveLoading = false;
        const updated = action.payload;
        const id = updated._id || updated.id;
        const index = state.leaveRequests.findIndex((l) => (l._id || l.id) === id);
        if (index !== -1) {
          state.leaveRequests[index] = updated;
        }
      })
      .addCase(cancelLeaveAsync.rejected, (state, action) => {
        state.leaveLoading = false;
        state.leaveError = action.payload;
      })
      // Fetch leave balance
      .addCase(fetchLeaveBalance.fulfilled, (state, action) => {
        state.leaveBalance = action.payload;
      });
  },
});

export const {
  addAttendance,
  updateAttendance,
  clearAttendance,
  clearPayroll,
  addLeaveRequest,
  clearLeaveRequests,
  clearError,
} = hrSlice.actions;

export default hrSlice.reducer;
