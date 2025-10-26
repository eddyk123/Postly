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
  const [isSuperUser, setIsSuperUser] = useState(false);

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

  const isRefreshTokenExpired = () => {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) return true;
    try {
      const payload = JSON.parse(atob(refreshToken.split(".")[1]));
      return Date.now() >= payload.exp * 1000;
    } catch (err) {
      return true; // if parsing fails, treat as expired
    }
  };

  const logout = () => {
    console.log("Logging out user");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    delete axios.defaults.headers.common["Authorization"];
    setToken("");
    setLoggedIn(false);
    setUsername("");
    setUser(null);
  };

  const tokenRef = useRef(token);

  const refreshAccessToken = async () => {
    if (refreshingPromiseRef.current) return refreshingPromiseRef.current;

    const refreshToken = localStorage.getItem("refreshToken");
    if (isRefreshTokenExpired()) {
      logout();
      return false;
    }

    refreshingPromiseRef.current = axios
      .post(`${BASE_URL}/token/refresh/`, { refresh: refreshToken })
      .then((res) => {
        const { access, refresh } = res.data;
        if (!access) throw new Error("No access token in response");

        localStorage.setItem("accessToken", access);
        if (refresh) localStorage.setItem("refreshToken", refresh);

        setToken(access);
        tokenRef.current = access; // sync ref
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
    tokenRef.current = accessToken;
    setLoggedIn(true);
    setUsername(userData.username);
    setUser(userData);
    setIsSuperUser(userData.is_superuser);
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
     
      // check if access token is expired locally
      if (isTokenExpired(storedToken)) {
        console.warn("Access token expired, attempting refresh...");
        const refreshed = await refreshAccessToken();
        if (!refreshed) {
          logout();
          setIsLoading(false);
          return;
        }
      }
  
      // token is valid now
      const validToken = localStorage.getItem("accessToken");
      axios.defaults.headers.common["Authorization"] = `Bearer ${validToken}`;
  
      try {
        const response = await axios.get(`${BASE_URL}/user/`);
        setUser(response.data);
        setUsername(response.data.username);
        setLoggedIn(true);
        setIsSuperUser(response.data.is_superuser);
        setToken(validToken);
      } catch (err) {
        console.error("Failed to fetch user:", err.response?.data || err.message);
        logout();
      } finally {
        setIsLoading(false);
      }
    };
  
    checkLoggedInUser();
  
    const interceptor = axios.interceptors.response.use(
      (res) => res,
      async (error) => {
        const originalRequest = error.config;
  
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
  
          // try refresh only if refresh token exists
          const refreshToken = localStorage.getItem("refreshToken");
          if (!refreshToken) {
            logout();
            return Promise.reject(error);
          }
  
          const refreshed = await refreshAccessToken();
          if (refreshed) {
            const newAccess = localStorage.getItem("accessToken");
            originalRequest.headers["Authorization"] = `Bearer ${newAccess}`;
            return axios(originalRequest); // retry original request
          } else {
            logout();
          }
        }
  
        return Promise.reject(error);
      }
    );
  
    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);
  
  useEffect(() => {
    if (!tokenRef.current) return;
  
    let timeoutId;
  
    const setTokenTimeout = () => {
      try {
        const payload = JSON.parse(atob(tokenRef.current.split(".")[1]));
        const expiresAt = payload.exp * 1000;
        const timeLeft = expiresAt - Date.now();
  
        if (timeLeft <= 0) {
          const refreshToken = localStorage.getItem("refreshToken");
          if (!refreshToken) {
            // refresh token expired -> force logout
            logout();
            return;
          }
          refreshAccessToken().then((refreshed) => {
            if (!refreshed) logout();
          });
          return;
        }
  
        timeoutId = setTimeout(async () => {
          const refreshToken = localStorage.getItem("refreshToken");
          if (!refreshToken) {
            logout(); // refresh token expired -> log out
            return;
          }
          const refreshed = await refreshAccessToken();
          if (!refreshed) logout();
          else setTokenTimeout(); // restart timer for new token
        }, timeLeft);
  
      } catch (err) {
        console.error("Failed to parse access token", err);
        logout();
      }
    };
  
    setTokenTimeout();
  
    return () => clearTimeout(timeoutId);
  }, [token, logout]);
  
  useEffect(() => {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) return;
  
    try {
      const payload = JSON.parse(atob(refreshToken.split(".")[1]));
      const expiresAt = payload.exp * 1000;
      const timeLeft = expiresAt - Date.now();
  
      if (timeLeft <= 0) {
        logout();
        return;
      }
  
      const logoutTimer = setTimeout(() => {
        console.warn("Refresh token expired, logging out automatically");
        logout();
      }, timeLeft);
  
      return () => clearTimeout(logoutTimer);
    } catch (err) {
      console.error("Failed to parse refresh token", err);
      logout();
    }
  }, [token]);
  

  return (
    <AuthContext.Provider
      value={{
        loggedIn,
        username,
        setUsername,
        setLoggedIn,
        setUser,
        user,
        isSuperUser,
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

