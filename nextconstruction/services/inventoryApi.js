import { apiClient } from "./api";

// ============== INVENTORY ITEMS ==============

export const getInventoryItems = async (projectId, departmentId) => {
  if (!projectId || !departmentId) {
    return { success: false, data: [], message: "Project and Department required" };
  }

  try {
    const response = await apiClient.get("/inventory", {
      params: { projectId, departmentId },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch inventory",
      data: [],
    };
  }
};
export const addInventoryItem = async (itemData) => {
  try {
    const response = await apiClient.post("/inventory", itemData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to add inventory item",
    };
  }
};

export const updateInventoryItem = async (itemId, itemData) => {
  try {
    const response = await apiClient.put(`/inventory/${itemId}`, itemData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update inventory item",
    };
  }
};

export const deleteInventoryItem = async (itemId) => {
  try {
    const response = await apiClient.delete(`/inventory/${itemId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to delete inventory item",
    };
  }
};

export const bulkImportInventoryItems = async (items, projectId, departmentId) => {
  try {
    const response = await apiClient.post("/inventory/bulk-import", {
      items,
      projectId,
      departmentId,
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to import inventory items",
    };
  }
};

// ============== INVENTORY ISSUE ==============

export const getIssueUsers = async (projectId, departmentId) => {
  if (!projectId || !departmentId) {
    return { success: false, data: [], message: "Project and Department required" };
  }

  try {
    const response = await apiClient.get(`/project/${projectId}/users`, {
      params: { departmentId },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch users",
      data: [],
    };
  }
};

export const issueInventoryItem = async (issueData) => {
  try {
    const response = await apiClient.post("/inventory/issue", issueData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to issue item",
    };
  }
};

export const bulkIssueItems = async (issues, projectId, departmentId) => {
  try {
    const response = await apiClient.post("/inventory/bulk-issue", {
      issues,
      projectId,
      departmentId,
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to issue items",
    };
  }
};

export const updateIssue = async (issueId, issueData) => {
  try {
    const response = await apiClient.put(`/inventory/issues/${issueId}`, issueData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update issue",
    };
  }
};

export const deleteIssue = async (issueId) => {
  try {
    const response = await apiClient.delete(`/inventory/issues/${issueId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to delete issue",
    };
  }
};

export const getIssuedItems = async (projectId, departmentId) => {
  if (!projectId || !departmentId) {
    return { success: false, data: [], message: "Project and Department required" };
  }

  try {
    const response = await apiClient.get("/inventory/issues", {
      params: { projectId, departmentId },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch issues",
      data: [],
    };
  }
};

export const getIssueHistory = async (projectId, departmentId) => {
  if (!projectId || !departmentId) {
    return { success: false, data: { issues: [], returns: [] }, message: "Project and Department required" };
  }

  try {
    const response = await apiClient.get("/inventory/issue-history", {
      params: { projectId, departmentId },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch history",
      data: { issues: [], returns: [] },
    };
  }
};

// ============== INVENTORY RETURN ==============

export const returnInventoryItem = async (returnData) => {
  try {
    const response = await apiClient.post("/inventory/return", returnData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to return item",
    };
  }
};

export const bulkReturnItems = async (returns, projectId, departmentId) => {
  try {
    const response = await apiClient.post("/inventory/bulk-return", {
      returns,
      projectId,
      departmentId,
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to return items",
    };
  }
};

export const updateReturn = async (returnId, returnData) => {
  try {
    const response = await apiClient.put(`/inventory/returns/${returnId}`, returnData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to update return",
    };
  }
};

export const deleteReturn = async (returnId) => {
  try {
    const response = await apiClient.delete(`/inventory/returns/${returnId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to delete return",
    };
  }
};

// ============== SUBCONTRACTOR INVENTORY ==============

export const subcontractorDeposit = async (depositData) => {
  try {
    const response = await apiClient.post("/inventory/subcontractor", depositData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to record deposit",
    };
  }
};

export const bulkSubcontractorDeposit = async (deposits, projectId, departmentId) => {
  try {
    const response = await apiClient.post("/inventory/subcontractor/bulk", {
      deposits,
      projectId,
      departmentId,
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to record deposits",
    };
  }
};

export const getSubcontractorStock = async (projectId, departmentId) => {
  if (!projectId || !departmentId) {
    return { success: false, data: [], message: "Project and Department required" };
  }

  try {
    const response = await apiClient.get("/inventory/subcontractor", {
      params: { projectId, departmentId },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch subcontractor stock",
      data: [],
    };
  }
};

export default {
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
};
