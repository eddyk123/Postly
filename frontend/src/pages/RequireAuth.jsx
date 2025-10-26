import React, { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "./AuthContext";

export default function RequireAuth({ children }) {
  const { loggedIn, isLoading } = useContext(AuthContext);
  const location = useLocation();

  if (isLoading) return <div>Loading...</div>;

  if (!loggedIn) {
    // send user to login, keep the attempted URL in state so you can redirect after auth
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;

}

