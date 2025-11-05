import React, { createContext, useState, useEffect, useRef } from "react";
import axios from "axios";

export const AuthContext = createContext();

const BASE_URL = "/api";

// Configure axios to send credentials (cookies) with all requests
axios.defaults.withCredentials = true;

export const AuthProvider = ({ children }) => {
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSuperUser, setIsSuperUser] = useState(false);

  // persist refresh state between renders
  const refreshingPromiseRef = useRef(null);
  const isLoggingOutRef = useRef(false); 
  const loggedInRef = useRef(false); 
  const justLoggedInRef = useRef(false);
  const previousLoggedInRef = useRef(false); 
  const redirectingRef = useRef(false); 
  const lastTokenCheckRef = useRef(null); 

  // Keep ref in sync with state and watch for loggedIn changes for redirect
  useEffect(() => {
    const wasLoggedIn = previousLoggedInRef.current;
    loggedInRef.current = loggedIn;
    

    if (wasLoggedIn && !loggedIn && !isLoggingOutRef.current && !justLoggedInRef.current) {
      const currentPath = window.location.pathname;
      
      if (currentPath !== '/login' && currentPath !== '/register') {
        
        window.location.assign('/login');
      }
    }
    
    previousLoggedInRef.current = loggedIn;
  }, [loggedIn]);

  // Helper function to clear auth state and immediately redirect
  const clearAuthStateAndRedirect = () => {
    const wasLoggedIn = loggedInRef.current;
    // Skip if already logging out or redirecting
    if (isLoggingOutRef.current || redirectingRef.current) {

      return;
    }
    
  
    redirectingRef.current = true;
    

    setLoggedIn(false);
    setUser(null);
    setUsername("");
    setIsSuperUser(false);
    

    if (wasLoggedIn) {
      const currentPath = window.location.pathname;
    
      

      if (currentPath !== '/login' && currentPath !== '/register') {
     

        window.location.href = '/login';
      } else {
      
     
        window.location.reload();
      }
    } else {
    
      redirectingRef.current = false; // Reset if no redirect needed
    }
  };

  const logout = async () => {
    // Prevent recursive logout calls
    if (isLoggingOutRef.current) {
   
      return;
    }
    
    isLoggingOutRef.current = true;

    
    // Clear local state first to prevent loops
    setLoggedIn(false);
    setUsername("");
    setUser(null);
    setIsSuperUser(false);
    delete axios.defaults.headers.common["Authorization"];
    
    try {
      // Call logout endpoint to clear cookies on server
 
      await Promise.race([
        axios.post(`${BASE_URL}/logout/`, {}, { withCredentials: true }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 2000))
      ]);

    } catch (err) {
      // Ignore errors during logout - we've already cleared local state
  
    } finally {
      isLoggingOutRef.current = false;
    }
  };

  const refreshAccessToken = async () => {
    if (refreshingPromiseRef.current) {
  
      return refreshingPromiseRef.current;
    }

    
    refreshingPromiseRef.current = axios
      .post(`${BASE_URL}/token/refresh/`)
      .then((res) => {
        
        return true;
      })
      .catch((err) => {
        // Check if refresh token is expired (401) or invalid (400)
        const status = err.response?.status;
        const detail = err.response?.data?.detail || err.message;
        
        if (status === 401 || status === 400) {

        } else {
          console.error("Refresh failed with unexpected error (status:", status, "):", err.response?.data || err.message);
          // For network errors or other issues, don't immediately treat as expired
          // Return false but log more details
        }
        // Don't call logout here - let the caller handle it
        return false;
      })
      .finally(() => {
        refreshingPromiseRef.current = null;
      });

    return refreshingPromiseRef.current;
  };

  const login = (userData) => {
    // Cookies are set automatically by the backend, no need to store tokens
  
    justLoggedInRef.current = true; // Mark that we just logged in
    setLoggedIn(true);
    setUsername(userData.username);
    setUser(userData);
    setIsSuperUser(userData.is_superuser);
    setIsLoading(false);
    // Don't call checkLoggedInUser immediately after login - we already have user data
    
    // Reset the flag after a short delay
    setTimeout(() => {
      justLoggedInRef.current = false;
    }, 2000);
  };

  // Initial auth check - runs once on mount only if not already logged in
  useEffect(() => {
    const checkLoggedInUser = async () => {

      if (justLoggedInRef.current) {
     
        setIsLoading(false);
        return;
      }

      // Don't run check if we're already logged in with user data
      if (loggedIn && user) {
        setIsLoading(false);
        return;
      }

      try {
        
        const response = await axios.get(`${BASE_URL}/user/`);
        setUser(response.data);
        setUsername(response.data.username);
        setLoggedIn(true);
        setIsSuperUser(response.data.is_superuser);
      } catch (err) {

        if (err.response?.status === 401) {
          const refreshed = await refreshAccessToken();
          if (refreshed) {
            // Retry user endpoint after refresh
            try {
              const retryResponse = await axios.get(`${BASE_URL}/user/`);
              setUser(retryResponse.data);
              setUsername(retryResponse.data.username);
              setLoggedIn(true);
              setIsSuperUser(retryResponse.data.is_superuser);
            } catch (retryErr) {
              console.error("Failed to fetch user after refresh:", retryErr);
              // Refresh token might be expired - clear auth (redirect handled by useEffect)
              clearAuthStateAndRedirect();
            }
          } else {
       
            clearAuthStateAndRedirect();
          }
        } else {
          // Non-401 errors - user is not authenticated

          // Only clear if we were logged in before (redirect handled by useEffect)
          if (loggedInRef.current) {
            clearAuthStateAndRedirect();
          }
        }
      } finally {
        // Always ensure loading is set to false
        setIsLoading(false);
      }
    };
  
    // Add a small delay to ensure cookies are set before checking
    const timer = setTimeout(() => {
      checkLoggedInUser();
    }, 200);
    
    return () => clearTimeout(timer);
  }, []); // Only run on mount

  // Set up axios interceptor for automatic token refresh on 401 - runs once on mount
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (res) => res,
      async (error) => {
        const originalRequest = error.config;
  
        // Skip interceptor for logout endpoint to prevent loops
        if (originalRequest.url && originalRequest.url.includes('/logout/')) {
          return Promise.reject(error);
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
         
  
          const refreshed = await refreshAccessToken();
          if (refreshed) {

            // Retry the original request (cookies will be sent automatically)
            return axios(originalRequest);
          } else {
            // Refresh token expired or invalid - clear auth state and redirect immediately
            if (loggedInRef.current && !isLoggingOutRef.current && !justLoggedInRef.current) {
              
              clearAuthStateAndRedirect();
            } else {
              
            }
          }
        }
  
        return Promise.reject(error);
      }
    );
  
    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []); // Only set up once on mount
  
  // Set up periodic token validity check - proactively checks refresh token expiration
  useEffect(() => {
    if (!loggedIn) return;

   
    lastTokenCheckRef.current = Date.now();
    const checkInterval = setInterval(async () => {
      const now = Date.now();
      // Only check if at least 8 seconds have passed since last check (avoid overlapping checks)
      if (lastTokenCheckRef.current && (now - lastTokenCheckRef.current) < 8000) {
        return;
      }
      
      lastTokenCheckRef.current = now;

      
      try {
 
        const response = await axios.get(`${BASE_URL}/user/`);
    
        // If we get here, access token is valid - no need to refresh
      } catch (err) {
        // If we get 401, access token expired - try to refresh
        if (err.response?.status === 401) {
         
          
          const refreshed = await refreshAccessToken();
          if (refreshed) {
       
            // Try the user endpoint again to verify
            try {
              const retryResponse = await axios.get(`${BASE_URL}/user/`);
      
            } catch (retryErr) {
              console.error("Periodic check: Failed to verify after refresh:", retryErr.response?.status);
              // If this fails, something is wrong - logout
              if (retryErr.response?.status === 401) {
                clearAuthStateAndRedirect();
              }
            }
          } else {
            // Refresh token expired - logout immediately
            clearAuthStateAndRedirect();
          }
        } else {
         
        }
      }
    }, 10 * 1000);

    return () => {
      clearInterval(checkInterval);
      lastTokenCheckRef.current = null;
    };
  }, [loggedIn]);
  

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
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

