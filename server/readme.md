# NextConstruction API Documentation

**Base API URL**: `http://localhost:5000/api/v1`

*Note: Most routes require a valid Bearer Token in the `Authorization` header (`Authorization: Bearer <token>`).*

---

## 1. Authentication
**Base Path:** `/api/v1` and `/api/v1/auth`

- **POST** `/api/v1/login` - User Login
- **POST** `/api/v1/signup` - User Signup
- **POST** `/api/v1/auth/admin-login` - Admin Login
- **GET** `/api/v1/auth/me` - Get Current Logged-in User (Auth Required)
- **POST** `/api/v1/auth/logout` - Logout User (Auth Required)

---

## 2. User 
**Base Path:** `/api/v1/user`

- **GET** `/:userId` - Get User by ID
- **PUT** `/:userId` - Update User
- **DELETE** `/:userId` - Delete User `(Admin/SuperAdmin Required)`
- **POST** `/:userId/change-password` - Change User Password

---

## 3. Project
**Base Path:** `/api/v1/project`

- **GET** `/` - Get all projects
- **POST** `/` - Create a new project `(Manager/Admin/SuperAdmin Required)`
- **GET** `/:projectId` - Get project details by ID
- **PUT** `/:projectId` - Update project details
- **DELETE** `/:projectId` - Delete project `(Admin/SuperAdmin Required)`
- **GET** `/:projectId/dashboard` - Get project dashboard data
- **GET** `/:projectId/reports` - Get project reports
- **GET** `/:projectId/users` - Get all users in a specific project
- **POST** `/:projectId/user` - Create/assign a user to a specific project
- **GET** `/:projectId/departments` - Get all departments in a project
- **POST** `/:projectId/department` - Create a department in a project
- **GET** `/:projectId/milestones` - Get all milestones in a project
- **POST** `/:projectId/milestone` - Create a milestone in a project
- **GET** `/:projectId/boq` - Get BOQ (Bill of Quantities) for a project
- **POST** `/:projectId/department/:departmentId/subcontractor` - Create a Subcontractor under a project and department

---

## 4. Department
**Base Path:** `/api/v1/department`

- **GET** `/:departmentId` - Get department by ID
- **PUT** `/:departmentId` - Update department details
- **DELETE** `/:departmentId` - Delete department
- **GET** `/:departmentId/subcontractors` - Get all subcontractors within a department

---

## 5. Attendance
**Base Path:** `/api/v1/attendance`

- **POST** `/check-in` - User check-in
- **POST** `/check-out` - User check-out
- **GET** `/today` - Get today's attendance for the logged-in user
- **GET** `/history` - Get complete attendance history for the logged-in user
- **GET** `/monthly-summary` - Get current month's attendance summary for the logged-in user
- **GET** `/` - Get all attendance records (Admin)
- **GET** `/range` - Get attendance records within a specific date range (Admin)
- **POST** `/manual` - Add manual attendance (Admin)
- **GET** `/user/:userId/summary` - Get attendance summary for a specific user
- **PUT** `/:attendanceId` - Update an attendance record
- **DELETE** `/:attendanceId` - Delete an attendance record

---

## 6. Payroll
**Base Path:** `/api/v1/payroll`

- **GET** `/` - Get all payrolls
- **GET** `/summary` - Get overall payroll summary
- **POST** `/generate` - Generate new payroll `(Manager/HR/Admin/SuperAdmin Required)`
- **GET** `/:payrollId` - Get payroll details by ID
- **PUT** `/:payrollId` - Update payroll
- **PATCH** `/:payrollId/pay` - Mark payroll as paid `(HR/Admin/SuperAdmin Required)`
- **GET** `/:payrollId/slip` - Download salary slip

---

## 7. Leave
**Base Path:** `/api/v1/leave` *(All routes require authentication)*

- **GET** `/my` - Get logged-in user's leave history
- **POST** `/` - Create a new leave request
- **GET** `/` - Get all leave requests (Admin/HR)
- **GET** `/summary` - Get leave summary / statistics
- **GET** `/balance/:userId` - Get leave balance for a specific user
- **GET** `/:leaveId` - Get details of a single leave request
- **PUT** `/:leaveId` - Update a leave request
- **DELETE** `/:leaveId` - Delete a leave request
- **POST** `/:leaveId/approve` - Approve a leave request (Admin/Manager)
- **POST** `/:leaveId/reject` - Reject a leave request (Admin/Manager)
- **POST** `/:leaveId/cancel` - Cancel a leave request

---

## 8. Inventory
**Base Path:** `/api/v1/inventory`

- **GET** `/` - Get all inventory items
- **POST** `/` - Add a new inventory item
- **GET** `/low-stock` - Get items that are low in stock
- **POST** `/issue` - Issue an item from inventory
- **GET** `/issues` - Get all issued items
- **GET** `/issue-history` - Get inventory issue history
- **POST** `/return` - Return an issued inventory item
- **POST** `/subcontractor` - Subcontractor inventory deposit
- **GET** `/subcontractor` - Get subcontractor stock details
- **PUT** `/:itemId` - Update an inventory item
- **DELETE** `/:itemId` - Delete an inventory item

---

## 9. Milestone
**Base Path:** `/api/v1/milestone`

- **POST** `/update` - Update an existing milestone (POST for legacy support)
- **DELETE** `/:milestoneId` - Delete a milestone

---

## 10. Subcontractor
**Base Path:** `/api/v1/subcontractor`

- **GET** `/:subcontractorId` - Get subcontractor details by ID
- **PUT** `/:subcontractorId` - Update a subcontractor
- **DELETE** `/:subcontractorId` - Delete a subcontractor

---

## 11. BOQ (Bill of Quantities)
**Base Path:** `/api/v1/boq`

- **POST** `/` - Create a new BOQ item
- **PUT** `/:boqId` - Update a BOQ item
- **DELETE** `/:boqId` - Delete a BOQ item
