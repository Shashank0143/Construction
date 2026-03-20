# TTLPlanix API Documentation

## Base Configuration

```javascript
Base URL: https://backend.ttplanix.in/api/v1
Local URL: http://localhost:3014/api/v1

Headers:
  Content-Type: application/json
  Authorization: Bearer {token}
```

## Authentication

### Login
- **Method:** `POST`
- **Endpoint:** `/login`
- **Description:** Authenticate user and get access token
- **Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```
- **Response:**
```json
{
  "token": "string",
  "user": {
    "_id": "string",
    "email": "string",
    "fullName": "string",
    "role": "string"
  }
}
```

### Signup
- **Method:** `POST`
- **Endpoint:** `/signup`
- **Description:** Register a new user
- **Request Body:**
```json
{
  "fullName": "string",
  "email": "string",
  "password": "string",
  "mobileNumber": "string"
}
```

---

## Users

### Get Users by Project
- **Method:** `GET`
- **Endpoint:** `/project/{projectId}/users`
- **Description:** Get all users assigned to a project
- **Query Parameters:**
  - `departmentId` (optional) - Filter by department
- **Response:**
```json
[
  {
    "_id": "string",
    "employeeId": "string",
    "fullName": "string",
    "email": "string",
    "mobileNumber": "string",
    "role": "WORKER | SUPERVISOR | MANAGER | ADMIN",
    "status": "Active | Inactive | Suspended",
    "permissions": ["string"],
    "companyType": "COMPANY | SUB_CONTRACTOR",
    "departmentId": "string",
    "subContractorId": "string | null"
  }
]
```

### Create User
- **Method:** `POST`
- **Endpoint:** `/project/{projectId}/user`
- **Description:** Create a new user for a project
- **Request Body:**
```json
{
  "employeeId": "string (auto-generated: USR-XXXXXX)",
  "fullName": "string",
  "email": "string",
  "mobileNumber": "string",
  "password": "string",
  "role": "WORKER | SUPERVISOR | MANAGER | ADMIN",
  "status": "Active | Inactive | Suspended",
  "permissions": ["DASHBOARD", "PROJECT MANAGEMENT", "USER MANAGEMENT", "INVENTORY", "REPORTS", "SETTINGS"],
  "companyType": "COMPANY | SUB_CONTRACTOR",
  "departmentId": "string",
  "subContractorId": "string | null"
}
```

### Update User
- **Method:** `PUT`
- **Endpoint:** `/user/{id}`
- **Description:** Update user details
- **Request Body:** Same as Create User (partial update supported)

### Delete User
- **Method:** `DELETE`
- **Endpoint:** `/user/{id}`
- **Description:** Delete a user

---

## Projects

### Get All Projects
- **Method:** `GET`
- **Endpoint:** `/project`
- **Description:** Get all projects for the authenticated user
- **Response:**
```json
[
  {
    "_id": "string",
    "name": "string",
    "description": "string",
    "status": "string",
    "startDate": "date",
    "endDate": "date",
    "budget": "number",
    "progress": "number"
  }
]
```

### Create Project
- **Method:** `POST`
- **Endpoint:** `/project`
- **Description:** Create a new project
- **Request Body:**
```json
{
  "name": "string",
  "description": "string",
  "startDate": "date",
  "endDate": "date",
  "budget": "number"
}
```

### Update Project
- **Method:** `PUT`
- **Endpoint:** `/project/{id}`
- **Description:** Update project details

### Delete Project
- **Method:** `DELETE`
- **Endpoint:** `/project/{id}`
- **Description:** Delete a project

---

## Dashboard

### Get Project Dashboard
- **Method:** `GET`
- **Endpoint:** `/project/{projectId}/dashboard`
- **Description:** Get dashboard statistics for a project
- **Response:**
```json
{
  "totalUsers": "number",
  "totalDepartments": "number",
  "activeTasks": "number",
  "completedTasks": "number",
  "budgetUsed": "number",
  "progress": "number"
}
```

---

## Departments

### Get Departments
- **Method:** `GET`
- **Endpoint:** `/project/{projectId}/departments`
- **Description:** Get all departments for a project
- **Response:**
```json
[
  {
    "_id": "string",
    "name": "string",
    "description": "string",
    "manager": "string",
    "headCount": "number",
    "budget": "number",
    "status": "Active | Inactive"
  }
]
```

### Create Department
- **Method:** `POST`
- **Endpoint:** `/project/{projectId}/department`
- **Description:** Create a new department
- **Request Body:**
```json
{
  "name": "string",
  "description": "string",
  "manager": "string",
  "budget": "number"
}
```

### Update Department
- **Method:** `PUT`
- **Endpoint:** `/department/{id}`
- **Description:** Update department details

### Delete Department
- **Method:** `DELETE`
- **Endpoint:** `/department/{id}`
- **Description:** Delete a department

---

## Milestones

### Get Milestones
- **Method:** `GET`
- **Endpoint:** `/project/{projectId}/milestones`
- **Description:** Get all milestones for a project
- **Response:**
```json
[
  {
    "_id": "string",
    "name": "string",
    "description": "string",
    "startDate": "date",
    "endDate": "date",
    "status": "string",
    "progress": "number"
  }
]
```

### Update Milestone
- **Method:** `POST`
- **Endpoint:** `/milestone/update`
- **Description:** Update milestone details
- **Request Body:**
```json
{
  "milestoneId": "string",
  "name": "string",
  "status": "string",
  "progress": "number"
}
```

---

## BOQ (Bill of Quantities)

### Get BOQ
- **Method:** `GET`
- **Endpoint:** `/project/{projectId}/boq`
- **Description:** Get BOQ for a project
- **Response:**
```json
[
  {
    "_id": "string",
    "itemCode": "string",
    "description": "string",
    "unit": "string",
    "quantity": "number",
    "rate": "number",
    "amount": "number"
  }
]
```

### Create BOQ
- **Method:** `POST`
- **Endpoint:** `/boq`
- **Description:** Create BOQ entry
- **Request Body:**
```json
{
  "projectId": "string",
  "itemCode": "string",
  "description": "string",
  "unit": "string",
  "quantity": "number",
  "rate": "number"
}
```

---

## Reports

### Get Project Reports
- **Method:** `GET`
- **Endpoint:** `/project/{projectId}/reports`
- **Description:** Get reports for a project

---

## Subcontractors

### Get Subcontractors by Department
- **Method:** `GET`
- **Endpoint:** `/department/{departmentId}/subcontractors`
- **Description:** Get all subcontractors for a department
- **Response:**
```json
[
  {
    "_id": "string",
    "name": "string",
    "contactPerson": "string",
    "email": "string",
    "phone": "string",
    "workType": "string",
    "status": "string"
  }
]
```

### Create Subcontractor
- **Method:** `POST`
- **Endpoint:** `/project/{projectId}/department/{departmentId}/subcontractor`
- **Description:** Create a new subcontractor
- **Request Body:**
```json
{
  "name": "string",
  "contactPerson": "string",
  "email": "string",
  "phone": "string",
  "workType": "string"
}
```

### Delete Subcontractor
- **Method:** `DELETE`
- **Endpoint:** `/subcontractor/{id}`
- **Description:** Delete a subcontractor

---

## Inventory

### Get Inventory Items
- **Method:** `GET`
- **Endpoint:** `/inventory`
- **Description:** Get inventory items
- **Query Parameters:**
  - `projectId` (required)
  - `departmentId` (required)
- **Response:**
```json
[
  {
    "_id": "string",
    "itemCode": "string",
    "name": "string",
    "category": "string",
    "unit": "string",
    "quantity": "number",
    "minStock": "number",
    "location": "string"
  }
]
```

### Add Inventory Item
- **Method:** `POST`
- **Endpoint:** `/inventory`
- **Description:** Add new inventory item
- **Request Body:**
```json
{
  "projectId": "string",
  "departmentId": "string",
  "itemCode": "string",
  "name": "string",
  "category": "string",
  "unit": "string",
  "quantity": "number",
  "minStock": "number",
  "location": "string"
}
```

### Update Inventory Item
- **Method:** `PUT`
- **Endpoint:** `/inventory/{id}`
- **Description:** Update inventory item

### Delete Inventory Item
- **Method:** `DELETE`
- **Endpoint:** `/inventory/{id}`
- **Description:** Delete inventory item

---

## Inventory Issue

### Get Issue Users
- **Method:** `GET`
- **Endpoint:** `/project/{projectId}/users`
- **Description:** Get users eligible for item issue
- **Query Parameters:**
  - `departmentId` (required)

### Issue Inventory Item
- **Method:** `POST`
- **Endpoint:** `/inventory/issue`
- **Description:** Issue inventory item to user/subcontractor
- **Request Body:**
```json
{
  "projectId": "string",
  "departmentId": "string",
  "itemId": "string",
  "issuedTo": "string",
  "quantity": "number",
  "issueDate": "date",
  "purpose": "string"
}
```

### Get Issues
- **Method:** `GET`
- **Endpoint:** `/inventory/issues`
- **Description:** Get all issued items
- **Query Parameters:**
  - `projectId` (required)
  - `departmentId` (required)

### Get Issue History
- **Method:** `GET`
- **Endpoint:** `/inventory/issue-history`
- **Description:** Get issue and return history
- **Query Parameters:**
  - `projectId` (required)
  - `departmentId` (required)
- **Response:**
```json
{
  "issues": [],
  "returns": []
}
```

---

## Inventory Return

### Return Inventory Item
- **Method:** `POST`
- **Endpoint:** `/inventory/return`
- **Description:** Return issued inventory item
- **Request Body:**
```json
{
  "issueId": "string",
  "returnQuantity": "number",
  "returnDate": "date",
  "condition": "string",
  "remarks": "string"
}
```

---

## Inventory Subcontractor

### Subcontractor Deposit
- **Method:** `POST`
- **Endpoint:** `/inventory/subcontractor`
- **Description:** Record subcontractor inventory deposit
- **Request Body:**
```json
{
  "projectId": "string",
  "departmentId": "string",
  "subcontractorId": "string",
  "items": [
    {
      "itemId": "string",
      "quantity": "number"
    }
  ]
}
```

### Get Subcontractor Stock
- **Method:** `GET`
- **Endpoint:** `/inventory/subcontractor`
- **Description:** Get subcontractor stock
- **Query Parameters:**
  - `projectId` (required)
  - `departmentId` (required)

---

## Attendance

### Get Attendance
- **Method:** `GET`
- **Endpoint:** `/attendance`
- **Description:** Get attendance records
- **Query Parameters:**
  - `projectId` (required)
  - `date` (required, format: YYYY-MM-DD)
- **Response:**
```json
[
  {
    "_id": "string",
    "userId": "string",
    "date": "date",
    "status": "Present | Absent | Half-Day | Leave",
    "checkIn": "time",
    "checkOut": "time"
  }
]
```

### Manual Attendance Entry
- **Method:** `POST`
- **Endpoint:** `/attendance/manual`
- **Description:** Add manual attendance entry
- **Request Body:**
```json
{
  "projectId": "string",
  "userId": "string",
  "date": "date",
  "status": "Present | Absent | Half-Day | Leave",
  "checkIn": "time",
  "checkOut": "time"
}
```

---

## Payroll

### Get Payroll
- **Method:** `GET`
- **Endpoint:** `/payroll`
- **Description:** Get payroll records
- **Query Parameters:**
  - `projectId` (required)
  - `month` (required, format: YYYY-MM)
- **Response:**
```json
[
  {
    "_id": "string",
    "userId": {
      "_id": "string",
      "fullName": "string",
      "role": "string"
    },
    "month": "string",
    "presentDays": "number",
    "absentDays": "number",
    "basicPay": "number",
    "allowances": "number",
    "deductions": "number",
    "netPay": "number",
    "status": "Pending | Paid"
  }
]
```

### Generate Payroll
- **Method:** `POST`
- **Endpoint:** `/payroll/generate`
- **Description:** Generate payroll for a month
- **Request Body:**
```json
{
  "projectId": "string",
  "month": "string (YYYY-MM)"
}
```

### Mark Payroll as Paid
- **Method:** `PATCH`
- **Endpoint:** `/payroll/{id}/pay`
- **Description:** Mark payroll entry as paid

### Download Salary Slip
- **Method:** `GET`
- **Endpoint:** `/payroll/{payrollId}/slip`
- **Description:** Download salary slip PDF
- **Response Type:** `blob (application/pdf)`

---

## Error Response Format

All error responses follow this format:

```json
{
  "success": false,
  "status": "number (HTTP status code)",
  "message": "string (error message)",
  "errors": {} // Optional validation errors
}
```

### Common HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## Authentication Flow

1. User logs in via `/login` endpoint
2. Server returns JWT token
3. Token is stored in `localStorage` or `sessionStorage` as `auth`
4. All subsequent requests include `Authorization: Bearer {token}` header
5. On 401 response, token is cleared and user is redirected to login

---

## Notes

- All `projectId` and `departmentId` values are MongoDB ObjectIds
- Dates should be in ISO 8601 format (YYYY-MM-DD)
- Times should be in 24-hour format (HH:mm)
- Currency values are in INR (Indian Rupees)
- The API uses credential cookies for session management (`withCredentials: true`)
