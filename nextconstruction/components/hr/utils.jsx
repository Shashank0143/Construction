import { Badge } from "@/components/ui/badge";

export const getStatusBadge = (status) => {
  const styles = {
    Active: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    Inactive: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
    Suspended: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    Present: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    Absent: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    "Half Day":
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    Paid: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    Pending:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    Approved:
      "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    Rejected: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  };
  return <Badge className={styles[status] || styles.Pending}>{status}</Badge>;
};

export const formatINR = (amount) =>
  `₹${Math.round(amount).toLocaleString("en-IN")}`;
