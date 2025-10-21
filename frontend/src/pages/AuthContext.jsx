import React, { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkLoggedInUser = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        if (token) {
          const config = {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          };
          const response = await axios.get(
            "http://127.0.0.1:8000/api/user/",
            config
          );
          setLoggedIn(true);
          setUser(response.data);
        } else {
          setLoggedIn(false);
          setUser(null);
        }
      } catch (error) {
        setLoggedIn(false);
        setUser(null);
      }
    };

    checkLoggedInUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{ loggedIn, setLoggedIn, user, setUser,username: user ? user.username : null }}
    >
      {children}
    </AuthContext.Provider>
  );
};


