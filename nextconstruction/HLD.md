# High-Level Design Document (HLD)
## TTPLINX - Construction Management Platform

**Version:** 1.0  
**Date:** March 16, 2026  
**Project:** TTPLINX Construction ERP  

---

## Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [System Overview](#2-system-overview)
3. [Architecture Design](#3-architecture-design)
4. [Module Descriptions](#4-module-descriptions)
5. [Backend Architecture](#5-backend-architecture)
6. [Database Design](#6-database-design)
7. [API Design](#7-api-design)
8. [Agile Methodology](#8-agile-methodology)
9. [Sprint Planning](#9-sprint-planning)
10. [Technology Stack](#10-technology-stack)
11. [Security Considerations](#11-security-considerations)
12. [Deployment Strategy](#12-deployment-strategy)

---

## 1. Executive Summary

TTPLINX is a comprehensive **Construction Management ERP Platform** designed to streamline all aspects of construction project management. The platform provides end-to-end solutions for project management, finance, HR, inventory, procurement, quality control, safety compliance, and stakeholder collaboration.

### Key Objectives
- Centralized project management and tracking
- Real-time financial monitoring and reporting
- Efficient resource and inventory management
- Compliance with safety and quality standards
- Seamless collaboration between stakeholders

---

## 2. System Overview

### 2.1 System Architecture Pattern
```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                                  │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │              Next.js Frontend (React 18)                     │    │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────────┐    │    │
│  │  │ Pages   │ │Components│ │  Hooks  │ │ State (Redux)   │    │    │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        API LAYER                                     │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │              Axios API Client (Services)                     │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐        │    │
│  │  │ authApi  │ │projectApi│ │ userApi  │ │inventoryApi│      │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘        │    │
│  └─────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      BACKEND LAYER                                   │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │              Node.js / Express REST API                      │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐        │    │
│  │  │Controllers│ │ Services │ │ Models   │ │Middleware│        │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘        │    │
│  └─────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                      │
│  ┌───────────────────┐  ┌───────────────────┐  ┌─────────────────┐  │
│  │   PostgreSQL /    │  │    Redis Cache    │  │  File Storage   │  │
│  │   MongoDB         │  │                   │  │  (S3/Local)     │  │
│  └───────────────────┘  └───────────────────┘  └─────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 Core Modules
| Module | Description |
|--------|-------------|
| **Authentication** | User login, signup, JWT-based authentication |
| **Dashboard** | Overview, stats, charts, recent activities |
| **Projects** | Project CRUD, BOQ, planning, scheduling |
| **Finance** | Accounting, cash flow, budgeting, tax management |
| **HR** | Employee management, attendance, payroll, leave |
| **Inventory** | Stock management, issue/return tracking |
| **Purchase** | Requisition, RFQ, PO, GRN, vendor management |
| **Sales** | Invoicing, RA billing, payment tracking, TDS |
| **Bidding** | Tender management, cost estimation, bid comparison |
| **Quality** | Inspections, audits, defect tracking |
| **Safety (HSE)** | Incident reporting, risk assessment, compliance |
| **CRM** | Lead management, follow-ups, support tickets |
| **Documents** | Document management and storage |
| **Portal** | Client and vendor self-service portals |
| **Reports** | Analytics and reporting |

---

## 3. Architecture Design

### 3.1 Frontend Architecture (Next.js)

```
nextconstruction/
├── app/                          # Next.js App Router
│   ├── layout.jsx               # Root layout
│   ├── page.jsx                 # Dashboard/Home
│   ├── login/                   # Authentication
│   ├── signup/
│   ├── projects/
│   ├── finance/
│   ├── hr/
│   ├── inventory/
│   ├── purchase/
│   │   ├── requisition/
│   │   ├── rfq/
│   │   ├── purchase-order/
│   │   ├── grn/
│   │   ├── vendor-management/
│   │   └── work-order/
│   ├── sales/
│   │   ├── new-invoice/
│   │   ├── ra-billing/
│   │   ├── payment-tracking/
│   │   ├── tds-management/
│   │   └── retention-management/
│   ├── bidding/
│   ├── quality/
│   ├── safety/
│   ├── crm/
│   ├── documents/
│   ├── reports/
│   └── settings/
├── components/                   # Reusable components
│   ├── layout/                  # MainLayout, Navbar, Sidebar
│   ├── dashboard/               # Dashboard widgets
│   ├── ui/                      # Shadcn/UI components
│   ├── finance/                 # Finance-specific components
│   ├── hr/                      # HR components
│   ├── inventory/               # Inventory components
│   ├── projects/                # Project components
│   ├── quality/                 # Quality management
│   ├── sales/                   # Sales components
│   ├── bidding/                 # Bidding/Tender components
│   ├── crm/                     # CRM components
│   ├── hse/                     # Health, Safety, Environment
│   └── portal/                  # Client/Vendor portals
├── services/                     # API service layer
│   ├── api.js                   # Axios client configuration
│   ├── authApi.js               # Authentication APIs
│   ├── projectApi.js            # Project APIs
│   ├── userApi.js               # User management APIs
│   ├── inventoryApi.js          # Inventory APIs
│   ├── payrollApi.js            # Payroll APIs
│   ├── attendanceApi.js         # Attendance APIs
│   ├── departmentApi.js         # Department APIs
│   ├── boqApi.js                # BOQ APIs
│   └── subcontractorApi.js      # Subcontractor APIs
├── store/                        # Redux store
│   ├── index.js                 # Store configuration
│   ├── provider.jsx             # Redux provider
│   └── slices/                  # Redux slices
│       ├── authSlice.js
│       ├── projectsSlice.js
│       ├── financeSlice.js
│       ├── hrSlice.js
│       ├── inventorySlice.js
│       └── ...
├── hooks/                        # Custom React hooks
└── lib/                          # Utility functions
```

### 3.2 State Management (Redux Toolkit)

```javascript
// Store Slices Structure
slices/
├── authSlice.js          # Authentication state
├── projectsSlice.js      # Projects data
├── dashboardSlice.js     # Dashboard metrics
├── financeSlice.js       # Financial data
├── hrSlice.js            # HR/Employee data
├── inventorySlice.js     # Inventory management
├── purchaseSlice.js      # Purchase orders
├── salesSlice.js         # Sales/Invoices
├── biddingSlice.js       # Tenders/Bidding
├── qualitySlice.js       # Quality control
├── hseSlice.js           # Safety compliance
├── crmSlice.js           # Customer relations
├── documentsSlice.js     # Document management
├── tasksSlice.js         # Task management
├── teamSlice.js          # Team management
├── suppliersSlice.js     # Supplier data
├── contractSlice.js      # Contracts
├── portalSlice.js        # Portal state
└── uiSlice.js            # UI/Theme state
```

---

## 4. Module Descriptions

### 4.1 Authentication Module
- **Login**: Email/password authentication with JWT
- **Signup**: User registration with company name, GST number
- **Token Management**: Access/refresh token handling
- **Role-Based Access**: Admin, Manager, Supervisor, Worker

### 4.2 Project Management Module
- **Project CRUD**: Create, read, update, delete projects
- **BOQ Management**: Bill of Quantities tracking
- **Planning & Scheduling**: Gantt charts, milestones
- **Subcontract Management**: Subcontractor assignments
- **Collaboration**: Team coordination, workflow management
- **Reports & Analytics**: Project performance metrics

### 4.3 Finance Module
| Sub-Module | Features |
|------------|----------|
| Accounting & Bookkeeping | Journal entries, ledgers |
| Cash Flow Management | Cash inflow/outflow tracking |
| Budgeting & Forecasting | Budget planning, variance analysis |
| Bank Account Statement | Bank reconciliation |
| General Ledger | Chart of accounts |
| Tax Management | GST, TDS calculations |
| Daily Progress Labour | Labour cost tracking |
| Consumables | General and contract-wise consumables |

### 4.4 HR Module
| Sub-Module | Features |
|------------|----------|
| Employee Management | Employee CRUD, profiles |
| Attendance Tracking | Daily attendance, biometric integration |
| Leave Management | Leave requests, approvals |
| Payroll Processing | Salary calculation, slip generation |

### 4.5 Inventory Module
- **Item Management**: Add/edit/delete inventory items
- **Stock Tracking**: Real-time stock levels
- **Issue Management**: Issue items to workers/subcontractors
- **Return Management**: Handle item returns
- **Subcontract Tools**: Tool deposits and tracking

### 4.6 Purchase Module
| Sub-Module | Description |
|------------|-------------|
| Requisition | Purchase requisition creation |
| RFQ | Request for Quotation |
| Purchase Order | PO generation and tracking |
| GRN | Goods Receipt Note |
| Vendor Management | Vendor database, ratings |
| Work Order | Work order management |
| Running Bill | Progressive billing |

### 4.7 Sales Module
| Sub-Module | Description |
|------------|-------------|
| New Invoice | Invoice creation |
| RA Billing | Running Account billing |
| Payment Tracking | Payment status monitoring |
| TDS Management | Tax Deducted at Source |
| Retention Management | Retention money tracking |
| GST Calculator | GST computation |
| GSTN Integration | GST portal integration |
| Debit/Credit Notes | Adjustment notes |
| Holding Deduction | Deduction management |
| PAN Validation | PAN verification |

### 4.8 Bidding Module
- **Tender Management**: Create/edit/view tenders
- **Cost Breakdown**: Detailed cost estimation
- **Bid Comparison**: Compare multiple bids
- **Profitability Analysis**: Profit margin charts
- **Variance Analysis**: Cost variance tracking
- **Subcontractor/Vendor Bidding**: Sub-bid management

### 4.9 Quality Module
- **Inspection Tracking**: Quality inspections
- **Defect Management**: Defect logging and resolution
- **Quality Audits**: Audit scheduling and reports
- **Standards Tracking**: Compliance with standards
- **Corrective Actions**: CAPA management

### 4.10 Safety (HSE) Module
- **Incident Reporting**: Log safety incidents
- **Risk Assessment**: Risk identification and mitigation
- **Safety Inspections**: Site safety audits
- **Compliance Audits**: Regulatory compliance
- **Insurance & Legal**: Documentation management

### 4.11 CRM Module
- **Lead Management**: Auto-fetch and tracking
- **Sales Pipeline**: Deal stages and conversion
- **Follow-ups**: Scheduled follow-up reminders
- **Support Tickets**: Customer support tracking
- **Notifications**: Alert configurations
- **Feedback Tracking**: Customer feedback
- **Todo Lists**: Task management
- **Reminders**: Scheduled reminders

### 4.12 Portal Module
- **Client Portal**: Project visibility for clients
- **Vendor Portal**: Vendor self-service

---

## 5. Backend Architecture

### 5.1 Backend Structure (Node.js/Express)

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js          # Database configuration
│   │   ├── redis.js             # Redis configuration
│   │   └── env.js               # Environment variables
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   ├── userController.js
│   │   ├── inventoryController.js
│   │   ├── financeController.js
│   │   ├── hrController.js
│   │   ├── purchaseController.js
│   │   ├── salesController.js
│   │   ├── biddingController.js
│   │   ├── qualityController.js
│   │   ├── safetyController.js
│   │   ├── crmController.js
│   │   └── reportController.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── projectService.js
│   │   ├── emailService.js
│   │   ├── payrollService.js
│   │   ├── notificationService.js
│   │   └── reportService.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Company.js
│   │   ├── Project.js
│   │   ├── Department.js
│   │   ├── Employee.js
│   │   ├── Inventory.js
│   │   ├── PurchaseOrder.js
│   │   ├── Invoice.js
│   │   ├── Tender.js
│   │   ├── Inspection.js
│   │   ├── Incident.js
│   │   └── ...
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   ├── rbac.js              # Role-based access control
│   │   ├── validation.js        # Request validation
│   │   ├── errorHandler.js      # Error handling
│   │   └── rateLimiter.js       # Rate limiting
│   ├── routes/
│   │   ├── index.js             # Route aggregator
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── userRoutes.js
│   │   ├── inventoryRoutes.js
│   │   ├── financeRoutes.js
│   │   ├── hrRoutes.js
│   │   ├── purchaseRoutes.js
│   │   ├── salesRoutes.js
│   │   ├── biddingRoutes.js
│   │   └── ...
│   ├── utils/
│   │   ├── helpers.js
│   │   ├── validators.js
│   │   ├── constants.js
│   │   └── logger.js
│   └── app.js                   # Express app setup
├── migrations/                   # Database migrations
├── seeders/                      # Seed data
├── tests/                        # Test files
├── package.json
└── .env
```

### 5.2 API Endpoints Structure

```
Base URL: /api/v1

Authentication:
  POST   /login                    # User login
  POST   /signup                   # User registration
  POST   /logout                   # User logout
  POST   /refresh-token            # Refresh JWT token
  POST   /forgot-password          # Password reset request
  POST   /reset-password           # Password reset

Projects:
  GET    /project                  # List all projects
  GET    /project/:id              # Get project details
  POST   /project                  # Create project
  PUT    /project/:id              # Update project
  DELETE /project/:id              # Delete project
  GET    /project/:id/reports      # Project reports
  GET    /project/:id/boq          # Get BOQ
  GET    /project/:id/users        # Get project users
  POST   /project/:id/user         # Add user to project
  POST   /project/:id/department/:deptId/subcontractor  # Add subcontractor

Users:
  GET    /user/:id                 # Get user details
  PUT    /user/:id                 # Update user
  DELETE /user/:id                 # Delete user

Departments:
  GET    /department/:id/subcontractors  # Get subcontractors

Inventory:
  GET    /inventory                # List inventory items
  POST   /inventory                # Add inventory item
  PUT    /inventory/:id            # Update item
  DELETE /inventory/:id            # Delete item
  POST   /inventory/issue          # Issue item
  GET    /inventory/issues         # Get issued items
  POST   /inventory/return         # Return item
  GET    /inventory/returns        # Get returned items

BOQ:
  POST   /boq                      # Create BOQ
  PUT    /boq/:id                  # Update BOQ
  DELETE /boq/:id                  # Delete BOQ

Subcontractors:
  GET    /subcontractor/:id        # Get subcontractor
  PUT    /subcontractor/:id        # Update subcontractor
  DELETE /subcontractor/:id        # Delete subcontractor

Payroll:
  GET    /payroll                  # Get payroll list
  GET    /payroll/:id              # Get payroll details
  POST   /payroll/generate         # Generate payroll
  PATCH  /payroll/:id/pay          # Mark as paid
  GET    /payroll/:id/slip         # Download salary slip

Attendance:
  GET    /attendance               # Get attendance records
  POST   /attendance               # Mark attendance
  PUT    /attendance/:id           # Update attendance

Finance:
  GET    /finance/transactions     # Get transactions
  POST   /finance/transaction      # Create transaction
  GET    /finance/reports          # Financial reports
  GET    /finance/cash-flow        # Cash flow data
  GET    /finance/budget           # Budget data

Purchase:
  GET    /requisition              # List requisitions
  POST   /requisition              # Create requisition
  GET    /rfq                      # List RFQs
  POST   /rfq                      # Create RFQ
  GET    /purchase-order           # List POs
  POST   /purchase-order           # Create PO
  GET    /grn                      # List GRNs
  POST   /grn                      # Create GRN
  GET    /vendor                   # List vendors
  POST   /vendor                   # Add vendor

Sales:
  GET    /invoice                  # List invoices
  POST   /invoice                  # Create invoice
  GET    /invoice/:id              # Get invoice
  PUT    /invoice/:id              # Update invoice
  GET    /ra-bill                  # RA billing
  POST   /ra-bill                  # Create RA bill
  GET    /payment                  # Payment tracking
  POST   /payment                  # Record payment

Bidding:
  GET    /tender                   # List tenders
  POST   /tender                   # Create tender
  PUT    /tender/:id               # Update tender
  DELETE /tender/:id               # Delete tender
  GET    /bid-comparison           # Compare bids

Quality:
  GET    /inspection               # List inspections
  POST   /inspection               # Create inspection
  GET    /defect                   # List defects
  POST   /defect                   # Report defect
  GET    /audit                    # List audits
  POST   /audit                    # Create audit

Safety:
  GET    /incident                 # List incidents
  POST   /incident                 # Report incident
  GET    /risk-assessment          # Risk assessments
  POST   /risk-assessment          # Create assessment

CRM:
  GET    /lead                     # List leads
  POST   /lead                     # Create lead
  GET    /ticket                   # Support tickets
  POST   /ticket                   # Create ticket
  GET    /follow-up                # Follow-ups
  POST   /follow-up                # Schedule follow-up

Reports:
  GET    /reports/project/:id      # Project report
  GET    /reports/finance          # Financial report
  GET    /reports/inventory        # Inventory report
  GET    /reports/hr               # HR report
```

---

## 6. Database Design

### 6.1 Entity Relationship Overview

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Company   │────<│   Project   │────<│ Department  │
└─────────────┘     └─────────────┘     └─────────────┘
       │                   │                   │
       │                   │                   │
       ▼                   ▼                   ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│    User     │     │     BOQ     │     │  Employee   │
└─────────────┘     └─────────────┘     └─────────────┘
       │                   │                   │
       │                   │                   │
       ▼                   ▼                   ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Invoice   │     │   Tender    │     │  Attendance │
└─────────────┘     └─────────────┘     └─────────────┘
       │                                       │
       │                                       │
       ▼                                       ▼
┌─────────────┐                         ┌─────────────┐
│   Payment   │                         │   Payroll   │
└─────────────┘                         └─────────────┘
```

### 6.2 Core Tables

| Table | Description |
|-------|-------------|
| companies | Company/organization details |
| users | User accounts and authentication |
| projects | Project information |
| departments | Department within projects |
| employees | Employee records |
| attendance | Attendance records |
| payroll | Payroll records |
| inventory_items | Inventory stock |
| inventory_issues | Issued items |
| inventory_returns | Returned items |
| purchase_requisitions | Purchase requests |
| purchase_orders | Purchase orders |
| grn | Goods receipt notes |
| vendors | Vendor information |
| invoices | Sales invoices |
| payments | Payment records |
| tenders | Tender/bid information |
| inspections | Quality inspections |
| defects | Defect reports |
| incidents | Safety incidents |
| leads | CRM leads |
| tickets | Support tickets |
| documents | Document metadata |
| boq | Bill of quantities |
| subcontractors | Subcontractor records |

---

## 7. API Design

### 7.1 API Response Format

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error description",
  "status": 400,
  "errors": [ ... ]
}
```

### 7.2 Authentication Flow

```
┌──────────┐         ┌──────────┐         ┌──────────┐
│  Client  │         │   API    │         │ Database │
└────┬─────┘         └────┬─────┘         └────┬─────┘
     │                    │                    │
     │  POST /login       │                    │
     │ (email, password)  │                    │
     │───────────────────>│                    │
     │                    │  Verify credentials│
     │                    │───────────────────>│
     │                    │<───────────────────│
     │                    │                    │
     │  { token, user }   │                    │
     │<───────────────────│                    │
     │                    │                    │
     │  GET /project      │                    │
     │  Authorization:    │                    │
     │  Bearer <token>    │                    │
     │───────────────────>│                    │
     │                    │  Validate token    │
     │                    │  Fetch data        │
     │                    │───────────────────>│
     │                    │<───────────────────│
     │  { projects: [...]}│                    │
     │<───────────────────│                    │
```

---

## 8. Agile Methodology

### 8.1 Scrum Framework

**Roles:**
| Role | Responsibility |
|------|----------------|
| Product Owner | Define requirements, prioritize backlog |
| Scrum Master | Facilitate process, remove blockers |
| Development Team | Design, develop, test features |
| QA Team | Quality assurance, testing |
| DevOps | Infrastructure, CI/CD, deployment |

**Ceremonies:**
| Ceremony | Frequency | Duration |
|----------|-----------|----------|
| Sprint Planning | Start of sprint | 2-4 hours |
| Daily Standup | Daily | 15 minutes |
| Sprint Review | End of sprint | 1-2 hours |
| Sprint Retrospective | End of sprint | 1-1.5 hours |
| Backlog Refinement | Weekly | 1-2 hours |

### 8.2 Sprint Configuration

- **Sprint Duration**: 2 weeks (10 working days)
- **Story Points Scale**: Fibonacci (1, 2, 3, 5, 8, 13, 21)
- **Velocity Target**: 40-50 points per sprint
- **Buffer**: 20% for bugs and technical debt

### 8.3 Workflow States

```
┌──────────┐   ┌───────────┐   ┌──────────┐   ┌──────────┐   ┌────────┐
│ Backlog  │──>│ To Do     │──>│ In       │──>│ Code     │──>│ Done   │
│          │   │ (Sprint)  │   │ Progress │   │ Review   │   │        │
└──────────┘   └───────────┘   └──────────┘   └──────────┘   └────────┘
                                     │              │
                                     └──────────────┘
                                      (If changes needed)
```

---

## 9. Sprint Planning

### Phase 1: Foundation (Sprints 1-3)

#### Sprint 1: Authentication & Core Setup
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Setup Next.js project structure | 3 | Project scaffold, folder structure |
| Implement Login page | 5 | Login UI with real API integration |
| Implement Signup page | 5 | Registration with company, GST fields |
| Setup Redux store | 5 | Configure Redux Toolkit, auth slice |
| Create base layout components | 5 | Navbar, Sidebar, MainLayout |
| Setup API client (Axios) | 3 | API interceptors, error handling |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Setup Express server | 3 | Project structure, middleware |
| Database setup | 5 | PostgreSQL/MongoDB configuration |
| Auth endpoints | 8 | Login, signup, JWT tokens |
| User model & controller | 5 | User CRUD operations |
| Authentication middleware | 3 | JWT validation, RBAC |

**Total Points: 50**

---

#### Sprint 2: Dashboard & Projects
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Dashboard page UI | 8 | Stats cards, charts, activities |
| Project listing page | 5 | Project table, filters, search |
| Create/Edit project modal | 5 | Project form with validation |
| Project details page | 8 | Project overview, tabs |
| Dashboard charts integration | 5 | Recharts/Chart.js integration |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Dashboard API endpoints | 5 | Stats, metrics, recent activities |
| Project CRUD endpoints | 8 | Full project management |
| Project reports endpoint | 3 | Project analytics |
| Department endpoints | 3 | Department management |

**Total Points: 50**

---

#### Sprint 3: User & Team Management
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Team management page | 5 | User listing, roles |
| Add/Edit user modal | 5 | User form with role assignment |
| Department management | 5 | Department CRUD UI |
| User profile page | 3 | View/edit profile |
| Role-based navigation | 5 | Show/hide based on permissions |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| User management endpoints | 8 | Full user CRUD |
| Role & permissions system | 8 | RBAC implementation |
| Department endpoints | 5 | Department CRUD |
| User-project assignments | 5 | Project team management |

**Total Points: 49**

---

### Phase 2: Core Modules (Sprints 4-8)

#### Sprint 4: HR Module - Part 1
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Employee management tab | 8 | Employee CRUD UI |
| Add/Edit employee modal | 5 | Employee form |
| Employee details view | 5 | Profile, history |
| Attendance tab UI | 8 | Attendance tracking interface |
| Mark attendance modal | 3 | Daily attendance entry |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Employee CRUD endpoints | 8 | Employee management |
| Attendance endpoints | 8 | Attendance recording |
| Attendance reports | 5 | Attendance analytics |

**Total Points: 50**

---

#### Sprint 5: HR Module - Part 2
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Leave management tab | 8 | Leave requests, approvals |
| Leave request modal | 3 | Apply for leave |
| Payroll tab UI | 8 | Payroll processing |
| Salary slip generation | 5 | Download salary slips |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Leave management endpoints | 8 | Leave CRUD, approval flow |
| Payroll generation | 8 | Salary calculation |
| Payroll endpoints | 5 | Payroll CRUD |
| Salary slip PDF generation | 5 | PDF generation service |

**Total Points: 50**

---

#### Sprint 6: Inventory Module
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Inventory items tab | 8 | Stock management UI |
| Add/Edit item modal | 3 | Item form |
| Issue items tab | 8 | Issue tracking |
| Issue modal | 3 | Issue to worker/subcontractor |
| Return items tab | 5 | Return tracking |
| Return modal | 3 | Process returns |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Inventory CRUD endpoints | 8 | Item management |
| Issue management endpoints | 5 | Issue tracking |
| Return management endpoints | 5 | Return processing |
| Stock level tracking | 3 | Real-time stock updates |

**Total Points: 51**

---

#### Sprint 7: Finance Module - Part 1
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Accounting & Bookkeeping tab | 8 | Journal entries, ledgers |
| Cash flow management tab | 5 | Cash tracking UI |
| Budgeting & forecasting tab | 8 | Budget planning |
| Bank statement tab | 5 | Bank reconciliation |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Transaction endpoints | 8 | Financial transactions |
| Cash flow endpoints | 5 | Cash flow tracking |
| Budget endpoints | 8 | Budget management |
| Bank reconciliation | 5 | Statement matching |

**Total Points: 52**

---

#### Sprint 8: Finance Module - Part 2
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| General ledger tab | 5 | Chart of accounts |
| Tax management tab | 8 | GST, TDS handling |
| Daily progress labour tab | 5 | Labour cost tracking |
| Consumables tracking | 5 | Material consumption |
| Finance reports | 5 | Financial analytics |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Ledger endpoints | 5 | Account management |
| Tax calculation service | 8 | GST/TDS computation |
| Labour cost endpoints | 5 | Labour tracking |
| Finance report generation | 5 | Analytics & reports |

**Total Points: 51**

---

### Phase 3: Extended Modules (Sprints 9-13)

#### Sprint 9: Purchase Module
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Requisition management | 5 | Create/track requisitions |
| RFQ management | 5 | Request for quotations |
| Purchase order management | 8 | PO creation, tracking |
| GRN management | 5 | Goods receipt notes |
| Vendor management | 5 | Vendor database |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Requisition endpoints | 5 | Requisition CRUD |
| RFQ endpoints | 5 | RFQ management |
| PO endpoints | 8 | Purchase order CRUD |
| GRN endpoints | 5 | GRN processing |
| Vendor endpoints | 5 | Vendor CRUD |

**Total Points: 56**

---

#### Sprint 10: Sales Module
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Invoice creation | 8 | Create/edit invoices |
| RA billing | 8 | Running account billing |
| Payment tracking | 5 | Payment status |
| TDS management | 5 | TDS calculations |
| Retention management | 5 | Retention tracking |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Invoice endpoints | 8 | Invoice CRUD |
| RA billing endpoints | 5 | RA bill processing |
| Payment endpoints | 5 | Payment recording |
| TDS calculation service | 5 | TDS computation |

**Total Points: 54**

---

#### Sprint 11: Bidding Module
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Tender management | 8 | Create/edit tenders |
| Cost breakdown form | 5 | Cost estimation |
| Bid comparison table | 5 | Compare bids |
| Profitability charts | 5 | Profit analysis |
| Variance analysis | 5 | Cost variance |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Tender endpoints | 8 | Tender CRUD |
| Cost estimation service | 5 | Cost calculations |
| Bid comparison endpoint | 5 | Bid analytics |
| Profitability analysis | 5 | Profit metrics |

**Total Points: 51**

---

#### Sprint 12: Quality Module
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Inspection tracking | 8 | Quality inspections |
| Defect tracking | 5 | Defect management |
| Quality audits | 5 | Audit scheduling |
| Standards tracking | 5 | Compliance tracking |
| Corrective actions | 5 | CAPA management |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Inspection endpoints | 8 | Inspection CRUD |
| Defect endpoints | 5 | Defect management |
| Audit endpoints | 5 | Audit CRUD |
| CAPA endpoints | 5 | Corrective actions |

**Total Points: 51**

---

#### Sprint 13: Safety (HSE) Module
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Incident reporting | 8 | Log incidents |
| Risk assessment | 5 | Risk management |
| Safety inspections | 5 | Site audits |
| Compliance audits | 5 | Regulatory compliance |
| Insurance & legal | 3 | Documentation |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Incident endpoints | 8 | Incident management |
| Risk assessment endpoints | 5 | Risk CRUD |
| Safety inspection endpoints | 5 | Inspection tracking |
| Compliance endpoints | 5 | Compliance tracking |

**Total Points: 49**

---

### Phase 4: Engagement & Analytics (Sprints 14-16)

#### Sprint 14: CRM Module
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Lead management | 5 | Lead tracking |
| Sales pipeline | 8 | Deal stages |
| Follow-ups | 5 | Scheduled follow-ups |
| Support tickets | 5 | Ticket management |
| Notifications config | 3 | Alert settings |
| Feedback tracking | 3 | Customer feedback |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Lead endpoints | 5 | Lead CRUD |
| Pipeline endpoints | 5 | Sales pipeline |
| Follow-up service | 5 | Scheduling, reminders |
| Ticket endpoints | 5 | Support tickets |

**Total Points: 49**

---

#### Sprint 15: Portals & Documents
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Client portal | 8 | Client self-service |
| Vendor portal | 8 | Vendor self-service |
| Document management | 8 | Upload, organize, view |
| Document sharing | 5 | Share with stakeholders |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Portal endpoints | 8 | Portal data APIs |
| Document upload service | 5 | File handling |
| Document endpoints | 5 | Document CRUD |
| Access control | 5 | Document permissions |

**Total Points: 52**

---

#### Sprint 16: Reports & Analytics
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Project reports | 8 | Project analytics |
| Finance reports | 8 | Financial analytics |
| HR reports | 5 | HR metrics |
| Inventory reports | 5 | Stock analytics |
| Export functionality | 5 | PDF/Excel export |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Report generation service | 8 | Report engine |
| Analytics endpoints | 5 | Metrics APIs |
| Export service | 5 | PDF/Excel generation |
| Dashboard analytics | 5 | Real-time metrics |

**Total Points: 54**

---

### Phase 5: Polish & Launch (Sprints 17-18)

#### Sprint 17: Settings & Performance
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| Settings page | 5 | User/system settings |
| Theme customization | 3 | Light/dark mode |
| Performance optimization | 8 | Lazy loading, caching |
| Responsive design fixes | 5 | Mobile optimization |
| Accessibility improvements | 5 | A11y compliance |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| Settings endpoints | 5 | Configuration APIs |
| Caching implementation | 8 | Redis caching |
| Query optimization | 8 | Database performance |
| API rate limiting | 3 | Rate limiter |

**Total Points: 50**

---

#### Sprint 18: Testing & Deployment
**Frontend:**
| Story | Points | Description |
|-------|--------|-------------|
| E2E testing | 8 | Cypress/Playwright tests |
| Unit tests | 5 | Component testing |
| Bug fixes | 8 | Issue resolution |
| Documentation | 5 | User guides |

**Backend:**
| Story | Points | Description |
|-------|--------|-------------|
| API testing | 8 | Integration tests |
| Unit tests | 5 | Service testing |
| CI/CD pipeline | 8 | Automated deployment |
| Production setup | 5 | Server configuration |

**Total Points: 52**

---

## 10. Technology Stack

### 10.1 Frontend
| Technology | Purpose |
|------------|---------|
| Next.js 14 | React framework with App Router |
| React 18 | UI library |
| Redux Toolkit | State management |
| Tailwind CSS | Styling |
| Shadcn/UI | Component library |
| Radix UI | Accessible primitives |
| Framer Motion | Animations |
| Axios | HTTP client |
| React Hook Form | Form handling |
| Recharts | Data visualization |
| Lucide React | Icons |
| React-Toastify | Notifications |

### 10.2 Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime environment |
| Express.js | Web framework |
| PostgreSQL/MongoDB | Database |
| Redis | Caching, sessions |
| JWT | Authentication |
| Bcrypt | Password hashing |
| Multer | File uploads |
| PDFKit | PDF generation |
| ExcelJS | Excel generation |
| Winston | Logging |
| Joi/Zod | Validation |

### 10.3 DevOps
| Technology | Purpose |
|------------|---------|
| Docker | Containerization |
| Nginx | Reverse proxy |
| GitHub Actions | CI/CD |
| AWS/Vercel | Cloud hosting |
| CloudWatch/Sentry | Monitoring |

---

## 11. Security Considerations

### 11.1 Authentication & Authorization
- JWT-based authentication with access/refresh tokens
- Role-Based Access Control (RBAC)
- Password hashing with bcrypt (salt rounds: 12)
- Session management with secure cookies

### 11.2 API Security
- HTTPS enforcement
- Rate limiting (100 requests/minute)
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CORS configuration

### 11.3 Data Security
- Encryption at rest (AES-256)
- Encrypted database connections
- Secure environment variable management
- Regular security audits

### 11.4 Compliance
- GDPR compliance for data handling
- GST compliance for Indian operations
- Audit logging for sensitive operations

---

## 12. Deployment Strategy

### 12.1 Environments
| Environment | Purpose | URL |
|-------------|---------|-----|
| Development | Feature development | localhost |
| Staging | Testing & QA | staging.ttplinx.com |
| Production | Live system | app.ttplinx.com |

### 12.2 CI/CD Pipeline

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  Commit  │───>│  Build   │───>│  Test    │───>│  Deploy  │
│          │    │          │    │          │    │          │
└──────────┘    └──────────┘    └──────────┘    └──────────┘
     │               │               │               │
     ▼               ▼               ▼               ▼
  GitHub        npm build       Jest/Cypress     Vercel/AWS
  Push          Docker build    Unit/E2E tests   Auto-deploy
```

### 12.3 Deployment Checklist
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] SSL certificates active
- [ ] CDN configured
- [ ] Monitoring setup
- [ ] Backup strategy implemented
- [ ] Rollback plan documented

---

## Appendix

### A. Glossary
| Term | Definition |
|------|------------|
| BOQ | Bill of Quantities |
| GRN | Goods Receipt Note |
| RA Billing | Running Account Billing |
| TDS | Tax Deducted at Source |
| GST | Goods and Services Tax |
| PO | Purchase Order |
| RFQ | Request for Quotation |
| CAPA | Corrective and Preventive Action |
| HSE | Health, Safety, Environment |
| JWT | JSON Web Token |
| RBAC | Role-Based Access Control |

### B. References
- Next.js Documentation: https://nextjs.org/docs
- Redux Toolkit: https://redux-toolkit.js.org
- Shadcn/UI: https://ui.shadcn.com
- Express.js: https://expressjs.com

---

**Document Control:**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | March 16, 2026 | Development Team | Initial HLD |

---

*End of Document*
