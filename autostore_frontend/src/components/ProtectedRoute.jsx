import React, { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";

export default function ProtectedRoute() {
  const { token } = useContext(AuthContext);

  // Pas connecté → login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Connecté → accès autorisé
  return <Outlet />;
}
