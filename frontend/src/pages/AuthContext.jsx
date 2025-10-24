import React, { createContext, useState, useEffect, useRef } from "react";
import axios from "axios";

export const AuthContext = createContext();
const BASE_URL = "http://127.0.0.1:8000/api";

export const AuthProvider = ({ children }) => {
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // persist refresh state between renders
  const refreshingPromiseRef = useRef(null);

  const isTokenExpired = (accessToken) => {
    if (!accessToken) return true;
    try {
      const payload = JSON.parse(atob(accessToken.split(".")[1]));
      return Date.now() >= payload.exp * 1000;
    } catch (err) {
      console.error("Failed to parse token", err);
      return true;
    }
  };

  const logout = () => {
    console.log("Logging out user");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setToken("");
    setLoggedIn(false);
    setUsername("");
    setUser(null);
  };

  const refreshAccessToken = async () => {
    if (refreshingPromiseRef.current) {
      return refreshingPromiseRef.current;
    }

    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) {
      logout();
      return false;
    }

    refreshingPromiseRef.current = axios
      .post(`${BASE_URL}/token/refresh/`, { refresh: refreshToken })
      .then((res) => {
        const { access, refresh } = res.data;
        if (!access) throw new Error("No access token in response");

        localStorage.setItem("accessToken", access);
        if (refresh) {
          localStorage.setItem("refreshToken", refresh);
        }

        setToken(access);
        axios.defaults.headers.common["Authorization"] = `Bearer ${access}`;
        console.log("Access token refreshed successfully");
        return true;
      })
      .catch((err) => {
        console.error("Refresh failed:", err.response?.data || err.message);
        logout();
        return false;
      })
      .finally(() => {
        refreshingPromiseRef.current = null;
      });

    return refreshingPromiseRef.current;
  };

  const login = (accessToken, refreshToken, userData) => {
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    axios.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
    setToken(accessToken);
    setLoggedIn(true);
    setUsername(userData.username);
    setUser(userData);
    setIsLoading(false);
  };

  useEffect(() => {
    const checkLoggedInUser = async () => {
      const storedToken = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");

      if (!storedToken || !refreshToken) {
        logout();
        setIsLoading(false);
        return;
      }

      axios.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;

      try {
        const response = await axios.get(`${BASE_URL}/user/`);
        setUser(response.data);
        setUsername(response.data.username);
        setLoggedIn(true);
        setToken(storedToken);
      } catch (err) {
        console.warn("Access token expired, attempting refresh...");
        const refreshed = await refreshAccessToken();
        if (!refreshed) logout();
      } finally {
        setIsLoading(false);
      }
    };

    checkLoggedInUser();

    // ✅ Add axios interceptor for auto-refresh and retry
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // only handle 401 once per request
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          const refreshed = await refreshAccessToken();

          if (refreshed) {
            const newAccess = localStorage.getItem("accessToken");
            originalRequest.headers["Authorization"] = `Bearer ${newAccess}`;
            return axios(originalRequest); // retry request
          } else {
            logout();
          }
        }

        return Promise.reject(error);
      }
    );

    // cleanup
    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        loggedIn,
        username,
        user,
        token,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
