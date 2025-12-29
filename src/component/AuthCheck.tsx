import type { ReactNode } from "react";

interface AuthCheckProps {
  children: ReactNode;
  fallback?: ReactNode; 
}

// REMOVED 'default'. We will import it using { AuthCheck }
export const AuthCheck = ({ children, fallback = null }: AuthCheckProps) => {
  const userString = localStorage.getItem("user");
  const token = localStorage.getItem("token");

  if (userString && token) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};