import { Navigate } from "react-router-dom";
import { type JSX } from "react";

interface ProtectedRouteProps {
  children: JSX.Element;
}

// CHANGE THIS LINE: Remove 'default'
export default function AdminRoute({ children }: ProtectedRouteProps) {
  const userString = localStorage.getItem("user");

  if (!userString) {
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(userString);

    if (user.role !== "admin") {
      return <Navigate to="/" replace />;
    }

    return children;
  } catch (error) {
    localStorage.removeItem("user");
    return <Navigate to="/login" replace />;
  }
};