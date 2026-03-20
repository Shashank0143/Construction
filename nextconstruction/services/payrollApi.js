import { apiClient } from "./api";

export const getPayroll = async (params = {}) => {
  try {
    const response = await apiClient.get("/payroll", {
      params,
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch payroll",
      data: [],
    };
  }
};

export const getPayrollById = async (payrollId) => {
  try {
    const response = await apiClient.get(`/payroll/${payrollId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch payroll",
    };
  }
};

export const generatePayroll = async (params = {}) => {
  try {
    const response = await apiClient.post("/payroll/generate", params);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to generate payroll",
    };
  }
};

export const markPayrollPaid = async (payrollId) => {
  try {
    const response = await apiClient.patch(`/payroll/${payrollId}/pay`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to mark as paid",
    };
  }
};

export const downloadSalarySlip = async (payrollId, filename = null) => {
  try {
    const response = await apiClient.get(`/payroll/${payrollId}/slip`, {
      responseType: "blob",
    });

    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || `salary-slip-${payrollId}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    return { success: true };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to download slip",
    };
  }
};

export const updatePayroll = async (payrollId, payrollData) => {
  try {
    const response = await apiClient.put(`/payroll/${payrollId}`, payrollData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update payroll",
    };
  }
};

export const getPayrollSummary = async (projectId, month) => {
  try {
    const response = await apiClient.get("/payroll/summary", {
      params: { projectId, month },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch summary",
      data: {
        totalEmployees: 0,
        totalNetPay: 0,
        totalPaid: 0,
        totalPending: 0,
      },
    };
  }
};

export const exportPayrollToCSV = (payrollData, month) => {
  const headers = [
    "Employee",
    "Role",
    "Present Days",
    "Absent Days",
    "Net Pay",
    "Status",
  ];

  const rows = payrollData.map((p) => [
    p.userId?.fullName || p.employeeName,
    p.userId?.role || p.role,
    p.presentDays,
    p.absentDays,
    p.netPay,
    p.status,
  ]);

  const csv =
    headers.join(",") +
    "\n" +
    rows.map((r) => r.join(",")).join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `payroll-${month}.csv`;
  link.click();
  URL.revokeObjectURL(url);

  return { success: true };
};

export const PAYROLL_STATUS = {
  PENDING: "Pending",
  PAID: "Paid",
};

export const formatINR = (amount = 0) =>
  `₹${Math.round(amount).toLocaleString("en-IN")}`;

export default {
  getPayroll,
  getPayrollById,
  generatePayroll,
  markPayrollPaid,
  downloadSalarySlip,
  updatePayroll,
  getPayrollSummary,
  exportPayrollToCSV,
  PAYROLL_STATUS,
  formatINR,
};
