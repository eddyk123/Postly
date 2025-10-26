// RequireSuperUser.jsx
import React, { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "./AuthContext";

export default function RequireSuperUser({ children }) {
  const { loggedIn, isSuperUser, isLoading } = useContext(AuthContext);
  const location = useLocation();

  if (isLoading) return <div>Loading...</div>;

  if (!loggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isSuperUser) {

    return <Navigate to="/" replace />;
  }

  return children;
}
