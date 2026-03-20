import { Badge } from "@/components/ui/badge";

// Status badge for inspections
export const getInspectionStatusBadge = (status) => {
  const styles = {
    Completed: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    "In Progress": "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    Scheduled: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    Failed: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  };
  return <Badge className={styles[status] || styles.Scheduled}>{status}</Badge>;
};

// Status badge for incidents
export const getIncidentStatusBadge = (status) => {
  const styles = {
    Closed: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    "Under Investigation": "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    Reported: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  };
  return <Badge className={styles[status] || styles.Reported}>{status}</Badge>;
};

// Severity badge
export const getSeverityBadge = (severity) => {
  const styles = {
    High: "text-red-600 font-semibold",
    Medium: "text-yellow-600 font-semibold",
    Low: "text-green-600 font-semibold",
  };
  return <span className={styles[severity] || styles.Low}>{severity}</span>;
};

// Audit status badge
export const getAuditStatusBadge = (status) => {
  const styles = {
    Completed: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    Scheduled: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    Pending: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  };
  return <Badge className={styles[status] || styles.Pending}>{status}</Badge>;
};

// Training status badge
export const getTrainingStatusBadge = (status) => {
  const styles = {
    Active: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    Expired: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  };
  return <Badge className={styles[status] || styles.Expired}>{status}</Badge>;
};

// Risk level calculation
export const getRiskLevel = (likelihood, impact) => {
  if (impact === "High" && likelihood === "High") {
    return { label: "Extreme", className: "bg-red-700 text-white" };
  }
  if (impact === "High" || likelihood === "High") {
    return { label: "High", className: "bg-red-500 text-white" };
  }
  if (impact === "Medium" && likelihood === "Medium") {
    return { label: "Medium", className: "bg-yellow-500 text-gray-900" };
  }
  return { label: "Low", className: "bg-green-500 text-white" };
};

export const getRiskLevelBadge = (riskLevel) => {
  // Accept either a pre-computed riskLevel object or compute from likelihood/impact
  const level = typeof riskLevel === 'object' && riskLevel.label 
    ? riskLevel 
    : { label: 'Unknown', className: 'bg-gray-500 text-white' };
  return <Badge className={level.className}>{level.label}</Badge>;
};

// Risk status badge
export const getRiskStatusBadge = (status) => {
  const styles = {
    Closed: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    "In Progress": "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    Open: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  };
  return <Badge className={styles[status] || styles.Open}>{status}</Badge>;
};

// Document expiry info
export const getExpiryInfo = (dateString) => {
  if (!dateString) {
    return {
      isExpired: false,
      text: "N/A",
      className: "text-gray-500",
      badge: <Badge variant="outline">N/A</Badge>,
    };
  }
  
  const expiry = new Date(dateString);
  const today = new Date();
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(today.getDate() + 30);

  if (expiry < today) {
    return {
      isExpired: true,
      className: "text-red-600 font-bold",
      text: `Expired on ${dateString}`,
      badge: <Badge className="bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300">Expired</Badge>,
    };
  }
  if (expiry < thirtyDaysFromNow) {
    return {
      isExpired: false,
      className: "text-yellow-600 font-semibold",
      text: `Expires ${dateString}`,
      badge: <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300">Expiring Soon</Badge>,
    };
  }
  return {
    isExpired: false,
    className: "text-gray-500",
    text: dateString,
    badge: <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">Active</Badge>,
  };
};
