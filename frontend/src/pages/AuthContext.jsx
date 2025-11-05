import React, { createContext, useState, useEffect, useRef } from "react";
import axios from "axios";

export const AuthContext = createContext();
// Use proxy path since vite.config.js proxies /api to backend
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
  const isLoggingOutRef = useRef(false); // Prevent recursive logout calls
  const loggedInRef = useRef(false); // Store loggedIn in ref for interceptor
  const justLoggedInRef = useRef(false); // Track if we just logged in
  const previousLoggedInRef = useRef(false); // Track previous logged in state
  const redirectingRef = useRef(false); // Prevent multiple redirects
  const lastTokenCheckRef = useRef(null); // Track when we last checked tokens

  // Keep ref in sync with state and watch for loggedIn changes for redirect
  useEffect(() => {
    const wasLoggedIn = previousLoggedInRef.current;
    loggedInRef.current = loggedIn;
    
    // Backup redirect: If loggedIn changed from true to false (and wasn't manual logout), redirect
    if (wasLoggedIn && !loggedIn && !isLoggingOutRef.current && !justLoggedInRef.current) {
      const currentPath = window.location.pathname;
      console.log("useEffect detected logout - wasLoggedIn:", wasLoggedIn, "currentPath:", currentPath);
      if (currentPath !== '/login' && currentPath !== '/register') {
        console.log("Backup redirect triggered - navigating to /login");
        window.location.assign('/login');
      }
    }
    
    previousLoggedInRef.current = loggedIn;
  }, [loggedIn]);

  // Helper function to clear auth state and immediately redirect
  const clearAuthStateAndRedirect = () => {
    const wasLoggedIn = loggedInRef.current;
    console.log("clearAuthStateAndRedirect called, wasLoggedIn:", wasLoggedIn, "isLoggingOut:", isLoggingOutRef.current, "redirecting:", redirectingRef.current);
    
    // Skip if already logging out or redirecting
    if (isLoggingOutRef.current || redirectingRef.current) {
      console.log("Skipping redirect - already logging out or redirecting");
      return;
    }
    
    // Mark that we're redirecting to prevent multiple redirects
    redirectingRef.current = true;
    
    // Clear auth state
    setLoggedIn(false);
    setUser(null);
    setUsername("");
    setIsSuperUser(false);
    
    // Immediately redirect if user was logged in
    if (wasLoggedIn) {
      const currentPath = window.location.pathname;
      console.log("Current path:", currentPath, "FORCING REDIRECT NOW...");
      
      // Use window.location.href for most reliable redirect (forces full page reload)
      if (currentPath !== '/login' && currentPath !== '/register') {
        console.log("REDIRECTING to /login");
        // Force redirect immediately - this will cause full page reload
        window.location.href = '/login';
      } else {
        console.log("Already on login/register, forcing reload to update state");
        // Force reload to ensure UI updates
        window.location.reload();
      }
    } else {
      console.log("User was not logged in, no redirect needed");
      redirectingRef.current = false; // Reset if no redirect needed
    }
  };

  const logout = async () => {
    // Prevent recursive logout calls
    if (isLoggingOutRef.current) {
      console.log("Logout already in progress, skipping");
      return;
    }
    
    isLoggingOutRef.current = true;
    console.log("Logging out user - clearing local state");
    
    // Clear local state first to prevent loops
    setLoggedIn(false);
    setUsername("");
    setUser(null);
    setIsSuperUser(false);
    delete axios.defaults.headers.common["Authorization"];
    
    try {
      // Call logout endpoint to clear cookies on server
      // Use a timeout to prevent hanging if server doesn't respond
      await Promise.race([
        axios.post(`${BASE_URL}/logout/`, {}, { withCredentials: true }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 2000))
      ]);
      console.log("Logout endpoint called successfully");
    } catch (err) {
      // Ignore errors during logout - we've already cleared local state
      console.log("Logout endpoint call finished (may have failed, but state cleared):", err.message);
    } finally {
      isLoggingOutRef.current = false;
    }
  };

  const refreshAccessToken = async () => {
    if (refreshingPromiseRef.current) {
      console.log("Refresh already in progress, returning existing promise");
      return refreshingPromiseRef.current;
    }

    console.log("Attempting to refresh access token...");
    refreshingPromiseRef.current = axios
      .post(`${BASE_URL}/token/refresh/`)
      .then((res) => {
        console.log("Access token refreshed successfully", res.status);
        return true;
      })
      .catch((err) => {
        // Check if refresh token is expired (401) or invalid (400)
        const status = err.response?.status;
        const detail = err.response?.data?.detail || err.message;
        
        if (status === 401 || status === 400) {
          console.log("Refresh token expired or invalid (status:", status, "):", detail);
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
    console.log("Login called with user data:", userData);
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
      // Skip check if we just logged in (avoid race condition)
      if (justLoggedInRef.current) {
        console.log("Skipping auth check - just logged in");
        setIsLoading(false);
        return;
      }

      // Don't run check if we're already logged in with user data
      if (loggedIn && user) {
        setIsLoading(false);
        return;
      }

      try {
        console.log("Checking logged in user...");
        // Check authentication by calling user endpoint
        // Cookies are sent automatically with withCredentials: true
        const response = await axios.get(`${BASE_URL}/user/`);
        console.log("User check successful:", response.data);
        setUser(response.data);
        setUsername(response.data.username);
        setLoggedIn(true);
        setIsSuperUser(response.data.is_superuser);
      } catch (err) {
        console.log("User check failed:", err.response?.status, err.response?.data);
        // If 401, try refreshing token once
        if (err.response?.status === 401) {
          console.warn("Unauthorized, attempting token refresh...");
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
            // Refresh token expired or invalid - user is not authenticated
            console.log("Refresh token expired or invalid - user not authenticated");
            clearAuthStateAndRedirect();
          }
        } else {
          // Non-401 errors - user is not authenticated
          console.log("Authentication check failed - user not authenticated");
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
          console.log("Interceptor: Got 401, attempting token refresh for:", originalRequest.url);
  
          const refreshed = await refreshAccessToken();
          if (refreshed) {
            console.log("Interceptor: Token refresh successful, retrying original request");
            // Retry the original request (cookies will be sent automatically)
            return axios(originalRequest);
          } else {
            // Refresh token expired or invalid - clear auth state and redirect immediately
            // Only clear state if we're actually logged in, not already logging out, and didn't just log in
            if (loggedInRef.current && !isLoggingOutRef.current && !justLoggedInRef.current) {
              console.log("Interceptor: refresh failed - refresh token expired or invalid. Logging out and redirecting.");
              clearAuthStateAndRedirect();
            } else {
              console.log("Interceptor: refresh failed but skipping logout (loggedIn:", loggedInRef.current, "isLoggingOut:", isLoggingOutRef.current, "justLoggedIn:", justLoggedInRef.current, ")");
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

    console.log("Setting up token validity checker...");
    lastTokenCheckRef.current = Date.now();
    
    // Check token validity by making a lightweight request
    // Check every 10 seconds for faster detection (especially for 3-minute tokens)
    const checkInterval = setInterval(async () => {
      const now = Date.now();
      // Only check if at least 8 seconds have passed since last check (avoid overlapping checks)
      if (lastTokenCheckRef.current && (now - lastTokenCheckRef.current) < 8000) {
        return;
      }
      
      lastTokenCheckRef.current = now;
      console.log("Checking token validity at", new Date().toLocaleTimeString());
      
      try {
        // First, check if access token is still valid
        const response = await axios.get(`${BASE_URL}/user/`);
        console.log("Token check passed - still authenticated");
        // If we get here, access token is valid - no need to refresh
      } catch (err) {
        // If we get 401, access token expired - try to refresh
        if (err.response?.status === 401) {
          console.log("Periodic check: Access token expired (401) - attempting refresh...");
          
          // Try to refresh the token - this will fail if refresh token is expired
          const refreshed = await refreshAccessToken();
          if (refreshed) {
            console.log("Periodic check: Successfully refreshed access token");
            // Try the user endpoint again to verify
            try {
              const retryResponse = await axios.get(`${BASE_URL}/user/`);
              console.log("Periodic check: Verified - still authenticated after refresh");
            } catch (retryErr) {
              console.error("Periodic check: Failed to verify after refresh:", retryErr.response?.status);
              // If this fails, something is wrong - logout
              if (retryErr.response?.status === 401) {
                console.log("Periodic check: Still getting 401 after refresh - refresh token must be expired");
                clearAuthStateAndRedirect();
              }
            }
          } else {
            // Refresh token expired - logout immediately
            console.log("Periodic check: Refresh token expired - logging out and redirecting");
            clearAuthStateAndRedirect();
          }
        } else {
          console.log("Periodic check error (non-401):", err.response?.status, "- might be network issue, not logging out");
          // For non-401 errors, don't immediately logout - might be network issues
        }
      }
    }, 10 * 1000); // Check every 10 seconds for faster detection with 3-minute tokens

    return () => {
      console.log("Clearing token validity checker");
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

