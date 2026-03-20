import axios from "axios";


const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
const isDev = process.env.NEXT_PUBLIC_NODE_ENV === "development";


const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});


const getAuthToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token") || sessionStorage.getItem("token");
  }
  return null;
};

apiClient.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);


apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        sessionStorage.removeItem("token");
      }
    }
    return Promise.reject(error);
  }
);

const handleApiError = (error, operation) => {
  if (isDev) {
    console.error(`${operation} Error:`, error);
  }

  if (error.response) {
    return {
      success: false,
      status: error.response.status,
      message: isDev ? error.response.data?.message : "Something went wrong",
      errors: error.response.data?.errors,
    };
  }

  return {
    success: false,
    status: 0,
    message: isDev ? error.message : "Network error",
  };
};

// ============== CRUD OPERATIONS ==============

export const fetchData = async (url, params = {}, token = null) => {
  try {
    const config = { params };
    if (token) {
      config.headers = { Authorization: `Bearer ${token}` };
    }
    const { data } = await apiClient.get(url, config);
    return { success: true, data };
  } catch (error) {
    return handleApiError(error, "Fetch");
  }
};

export const fetchDataFromApi = fetchData;

export const postData = async (url, payload, token = null) => {
  try {
    const config = {};
    if (token) {
      config.headers = { Authorization: `Bearer ${token}` };
    }
    const { data } = await apiClient.post(url, payload, config);
    return { success: true, data };
  } catch (error) {
    return handleApiError(error, "Post");
  }
};

export const putData = async (url, payload, token = null) => {
  try {
    const config = {};
    if (token) {
      config.headers = { Authorization: `Bearer ${token}` };
    }
    const { data } = await apiClient.put(url, payload, config);
    return { success: true, data };
  } catch (error) {
    return handleApiError(error, "Put");
  }
};

export const editData = putData;

export const patchData = async (url, payload = {}, token = null) => {
  try {
    const config = {};
    if (token) {
      config.headers = { Authorization: `Bearer ${token}` };
    }
    const { data } = await apiClient.patch(url, payload, config);
    return { success: true, data };
  } catch (error) {
    return handleApiError(error, "Patch");
  }
};

export const deleteData = async (url, payload = null, token = null) => {
  try {
    const config = {};
    if (token) {
      config.headers = { Authorization: `Bearer ${token}` };
    }
    if (payload) {
      config.data = payload;
    }
    const { data } = await apiClient.delete(url, config);
    return { success: true, data };
  } catch (error) {
    return handleApiError(error, "Delete");
  }
};

// ============== IMAGE OPERATIONS ==============

export const uploadImage = async (
  url,
  file,
  fieldName = "image",
  additionalData = {},
  onProgress = null
) => {
  try {
    const formData = new FormData();
    formData.append(fieldName, file);

    Object.entries(additionalData).forEach(([key, value]) => {
      formData.append(key, value);
    });

    const config = {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    };

    if (onProgress) {
      config.onUploadProgress = (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      };
    }

    const { data } = await apiClient.post(url, formData, config);
    return { success: true, data };
  } catch (error) {
    return handleApiError(error, "Image Upload");
  }
};

export const uploadMultipleImages = async (
  url,
  files,
  fieldName = "images",
  additionalData = {},
  onProgress = null
) => {
  try {
    const formData = new FormData();

    Array.from(files).forEach((file) => {
      formData.append(fieldName, file);
    });

    Object.entries(additionalData).forEach(([key, value]) => {
      formData.append(key, value);
    });

    const config = {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    };

    if (onProgress) {
      config.onUploadProgress = (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      };
    }

    const { data } = await apiClient.post(url, formData, config);
    return { success: true, data };
  } catch (error) {
    return handleApiError(error, "Multiple Image Upload");
  }
};

export const deleteImage = async (url, imageId = null) => {
  try {
    const endpoint = imageId ? `${url}/${imageId}` : url;
    const { data } = await apiClient.delete(endpoint);
    return { success: true, data };
  } catch (error) {
    return handleApiError(error, "Image Delete");
  }
};

export const updateImage = async (
  url,
  file,
  fieldName = "image",
  additionalData = {},
  onProgress = null
) => {
  try {
    const formData = new FormData();
    formData.append(fieldName, file);

    Object.entries(additionalData).forEach(([key, value]) => {
      formData.append(key, value);
    });

    const config = {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    };

    if (onProgress) {
      config.onUploadProgress = (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      };
    }

    const { data } = await apiClient.put(url, formData, config);
    return { success: true, data };
  } catch (error) {
    return handleApiError(error, "Image Update");
  }
};

export const updateImageMetadata = async (url, metadata) => {
  try {
    const { data } = await apiClient.patch(url, metadata);
    return { success: true, data };
  } catch (error) {
    return handleApiError(error, "Image Metadata Update");
  }
};

export const getImageInfo = async (url, imageId = null) => {
  try {
    const endpoint = imageId ? `${url}/${imageId}` : url;
    const { data } = await apiClient.get(endpoint);
    return { success: true, data };
  } catch (error) {
    return handleApiError(error, "Get Image Info");
  }
};

// ============== FILE OPERATIONS ==============

export const uploadFile = async (
  url,
  file,
  fieldName = "file",
  additionalData = {},
  onProgress = null
) => {
  try {
    const formData = new FormData();
    formData.append(fieldName, file);

    // Append additional data
    Object.entries(additionalData).forEach(([key, value]) => {
      formData.append(key, value);
    });

    const config = {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    };

    if (onProgress) {
      config.onUploadProgress = (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      };
    }

    const { data } = await apiClient.post(url, formData, config);
    return { success: true, data };
  } catch (error) {
    return handleApiError(error, "File Upload");
  }
};

export const downloadFile = async (url, filename) => {
  try {
    const response = await apiClient.get(url, {
      responseType: "blob",
    });

    const blob = new Blob([response.data]);
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);

    return { success: true };
  } catch (error) {
    return handleApiError(error, "File Download");
  }
};

export { apiClient };

export default {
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
  apiClient,
};