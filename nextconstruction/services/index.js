
export {
  apiClient,
  fetchData,
  fetchDataFromApi,
  postData,
  putData,
  editData,
  patchData,
  deleteData,
  uploadImage,
  uploadMultipleImages,
  deleteImage,
  updateImage,
  updateImageMetadata,
  getImageInfo,
  uploadFile,
  downloadFile,
} from "./api";

export {
  loginApi,
  signupApi,
  logoutApi,
  getStoredAuth,
  isAuthenticated,
} from "./authApi";

export {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getUserById,
  USER_ROLES,
  USER_STATUSES,
  USER_PERMISSIONS,
  COMPANY_TYPES,
} from "./userApi";

export {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getProjectReports,
} from "./projectApi";

export {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "./departmentApi";

export {
  getUnits,
  getUnitById,
  createUnit,
  updateUnit,
  deleteUnit,
} from "./unitApi";


export { getDashboard } from "./dashboardApi";


export {
  getMilestones,
  updateMilestone,
  createMilestone,
  deleteMilestone,
} from "./milestoneApi";


export {
  getBOQ,
  createBOQ,
  updateBOQ,
  deleteBOQ,
} from "./boqApi";

export {
  getSubcontractors,
  getSubcontractorById,
  createSubcontractor,
  updateSubcontractor,
  deleteSubcontractor,
} from "./subcontractorApi";

export {
  getInventoryItems,
  addInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  getIssueUsers,
  issueInventoryItem,
  getIssuedItems,
  getIssueHistory,
  returnInventoryItem,
  subcontractorDeposit,
  getSubcontractorStock,
} from "./inventoryApi";

export {
  getAttendance,
  getAttendanceByRange,
  addManualAttendance,
  updateAttendance,
  deleteAttendance,
  getUserAttendanceSummary,
  ATTENDANCE_STATUS,
} from "./attendanceApi";

export {
  checkIn,
  checkOut,
  getTodayAttendance,
  getAttendanceHistory,
  getMonthlySummary,
} from "./checkInApi";

export {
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
} from "./payrollApi";

export {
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
} from "./leaveApi";

export {
  getMyAdvancePayments,
  applyAdvancePayment,
  cancelAdvancePayment,
  getAdvancePayments,
  approveAdvancePayment,
  rejectAdvancePayment,
  disburseAdvancePayment,
} from "./advancePaymentApi";

export {
  getMyDashboard,
  getMyProfile,
  getMyAttendance,
  getMyLeaves as getMyLeavesForUser,
  applyLeave as applyLeaveForUser,
  getMySalary,
} from "./userDashboardApi";

import authApi from "./authApi";
import userApi from "./userApi";
import projectApi from "./projectApi";
import departmentApi from "./departmentApi";
import unitApi from "./unitApi";
import dashboardApi from "./dashboardApi";
import milestoneApi from "./milestoneApi";
import boqApi from "./boqApi";
import subcontractorApi from "./subcontractorApi";
import inventoryApi from "./inventoryApi";
import attendanceApi from "./attendanceApi";
import payrollApi from "./payrollApi";
import leaveApi from "./leaveApi";
import advancePaymentApi from "./advancePaymentApi";
import userDashboardApi from "./userDashboardApi";

export default {
  auth: authApi,
  user: userApi,
  project: projectApi,
  department: departmentApi,
  unit: unitApi,
  dashboard: dashboardApi,
  milestone: milestoneApi,
  boq: boqApi,
  subcontractor: subcontractorApi,
  inventory: inventoryApi,
  attendance: attendanceApi,
  payroll: payrollApi,
  leave: leaveApi,
  advancePayment: advancePaymentApi,
  userDashboard: userDashboardApi,
};
