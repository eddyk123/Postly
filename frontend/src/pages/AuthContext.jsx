import React, { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AuthContext = createContext();
const BASE_URL = "http://127.0.0.1:8000/api";

export const AuthProvider = ({ children }) => {
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(true);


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


  const refreshAccessToken = async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) {
      console.warn("No refresh token found.");
      logout();
      return false;
    }

    try {
      const refreshResponse = await axios.post(`${BASE_URL}/token/refresh/`, {
        refresh: refreshToken,
      });

      const { access } = refreshResponse.data;
      if (!access) {
        console.warn("Refresh token rejected by server. Logging out.");
        logout();
        return false;
      }

      setToken(access);
      localStorage.setItem("accessToken", access);

      if (refreshResponse.data.refresh) {
        localStorage.setItem("refreshToken", refreshResponse.data.refresh);
      }

      console.log("Access token refreshed:", access);
      return true;
    } catch (error) {
      console.error("Refresh token expired or invalid:", error.response?.data || error.message);
      logout();
      return false;
    }
  };

 
  useEffect(() => {
    const checkLoggedInUser = async () => {
      const storedToken = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");

      if (!storedToken || !refreshToken) {
        setLoggedIn(false);
        setUser(null);
        setUsername("");
        setToken("");
        setIsLoading(false);
        return;
      }

      try {
        // Verify access token
        const config = { headers: { Authorization: `Bearer ${storedToken}` } };
        const response = await axios.get(`${BASE_URL}/user/`, config);
        setUser(response.data);
        setUsername(response.data.username);
        setLoggedIn(true);
        setToken(storedToken);
      } catch (err) {
        console.warn("Access token expired, attempting refresh...");
        const refreshed = await refreshAccessToken();
        if (!refreshed) {
          logout();
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkLoggedInUser();

    const interval = setInterval(async () => {
      const accessToken = localStorage.getItem("accessToken");
      // Only refresh if access token is expired
      if (isTokenExpired(accessToken)) {
        console.log("Access token expired, refreshing...");
        await refreshAccessToken();
      } else {
        console.log("Access token still valid, no refresh needed");
      }
    }, 40 * 1000);

    return () => clearInterval(interval);
  }, []);


  const login = (accessToken, refreshToken, userData) => {
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    setToken(accessToken);
    setLoggedIn(true);
    setUsername(userData.username);
    setIsLoading(false);
    setUser(userData);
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

  return (
    <AuthContext.Provider
      value={{
        loggedIn,
        setLoggedIn,
        username,
        setUsername,
        token,
        isLoading,
        login,
        logout,
        user,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
