import { Badge } from "@/components/ui/badge";

// Audit Status Badge
export const getAuditStatusBadge = (status) => {
  switch (status) {
    case "Completed":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Completed</Badge>;
    case "In Progress":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">In Progress</Badge>;
    case "Scheduled":
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Scheduled</Badge>;
    case "Cancelled":
      return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

// Corrective Action Plan Status Badge
export const getCAPStatusBadge = (status) => {
  switch (status) {
    case "Closed":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Closed</Badge>;
    case "In Progress":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">In Progress</Badge>;
    case "Open":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Open</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

// Checklist Status Badge
export const getChecklistStatusBadge = (status) => {
  switch (status) {
    case "Completed":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Completed</Badge>;
    case "Pending":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

// RFI Status Badge
export const getRFIStatusBadge = (status) => {
  switch (status) {
    case "Approved":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Approved</Badge>;
    case "Submitted":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Submitted</Badge>;
    case "Rejected":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Rejected</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

// MIR Status Badge
export const getMIRStatusBadge = (status) => {
  switch (status) {
    case "Approved":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Approved</Badge>;
    case "Inspected":
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Inspected</Badge>;
    case "Submitted":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Submitted</Badge>;
    case "Rejected":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Rejected</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

// Testing Result Badge
export const getTestingResultBadge = (result) => {
  switch (result) {
    case "Pass":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Pass</Badge>;
    case "Pending":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
    case "Fail":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Fail</Badge>;
    default:
      return <Badge variant="outline">{result}</Badge>;
  }
};

// Defect Status Badge
export const getDefectStatusBadge = (status) => {
  switch (status) {
    case "Closed":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Closed</Badge>;
    case "In Progress":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">In Progress</Badge>;
    case "Open":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Open</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

// Severity Badge
export const getSeverityBadge = (severity) => {
  switch (severity) {
    case "High":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">High</Badge>;
    case "Medium":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Medium</Badge>;
    case "Low":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Low</Badge>;
    default:
      return <Badge variant="outline">{severity}</Badge>;
  }
};

// Standard Compliance Status Badge
export const getStandardStatusBadge = (status) => {
  switch (status) {
    case "Compliant":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Compliant</Badge>;
    case "Under Review":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Under Review</Badge>;
    case "Expired":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Expired</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};
