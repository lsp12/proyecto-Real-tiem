import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export const api_client = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

// Attach JWT token to every request
api_client.interceptors.request.use((config) => {
  const token = localStorage.getItem("pulsechat_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
