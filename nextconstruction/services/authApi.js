import { apiClient } from "./api";

export const loginApi = async (credentials) => {
  try {
    const response = await apiClient.post("/login", credentials);
    const { token, user } = response.data;
    
    if (typeof window !== "undefined" && token) {
      localStorage.setItem("token", token);
      localStorage.setItem("auth", JSON.stringify({ token, user }));
    }
    
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Login failed",
      status: error.response?.status || 0,
    };
  }
};

export const signupApi = async (userData) => {
  try {
    const response = await apiClient.post("/signup", userData);
    const { token, user } = response.data;
    
    // Store token after signup
    if (typeof window !== "undefined" && token) {
      localStorage.setItem("token", token);
      localStorage.setItem("auth", JSON.stringify({ token, user }));
    }
    
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Signup failed",
      status: error.response?.status || 0,
    };
  }
};

export const logoutApi = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
    localStorage.removeItem("auth");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("auth");
  }
  return { success: true };
};

export const getStoredAuth = () => {
  if (typeof window === "undefined") return null;
  
  const auth = localStorage.getItem("auth") || sessionStorage.getItem("auth");
  if (!auth) return null;
  
  try {
    return JSON.parse(auth);
  } catch {
    return null;
  }
};

export const isAuthenticated = () => {
  const auth = getStoredAuth();
  return !!auth?.token;
};

export default {
  loginApi,
  signupApi,
  logoutApi,
  getStoredAuth,
  isAuthenticated,
};
