import React, { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkLoggedInUser = async () => {
      try {
        const storedToken = localStorage.getItem("accessToken");
        if (storedToken) {
          setToken(storedToken);
          const config = {
            headers: {
              Authorization: `Bearer ${storedToken}`,
            },
          };
          const response = await axios.get(
            "http://127.0.0.1:8000/api/user/",
            config
          );
          setLoggedIn(true);
          setUsername(response.data.username);
          setUser(response.data);
        } else {
          setLoggedIn(false);
          setUser(null);
          setUsername("");
          setToken("");
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        setLoggedIn(false);
        setUser(null);
        setUsername("");
        setToken("");
        // Clear invalid token
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
      } finally {
        setIsLoading(false);
      }
    };

    checkLoggedInUser();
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
        setUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};


