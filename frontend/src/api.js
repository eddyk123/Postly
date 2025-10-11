// frontend/src/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api/",
});

api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem("authTokens");
    const tokens = raw ? JSON.parse(raw) : null;
    const accessToken = tokens?.access ?? localStorage.getItem("accessToken");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
  } catch {
    const fallback = localStorage.getItem("accessToken");
    if (fallback) {
      config.headers.Authorization = `Bearer ${fallback}`;
    }
  }
  return config;
});

export default api;
