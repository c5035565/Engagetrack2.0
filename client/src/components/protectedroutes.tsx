import type { ReactNode } from "react";
import { Navigate } from "react-router";

type ProtectedRouteProps = {
  currentRole: string | null;
  allowedRoles?: string[];
  children: ReactNode;
};

export function ProtectedRoute({
  currentRole,
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  // Not logged in -> send to /login
  if (!currentRole) {
    return <Navigate to="/login" replace />;
  }

  // Logged in, but wrong role -> send home (or swap this for an "Unauthorized" card)
  if (allowedRoles && !allowedRoles.includes(currentRole)) {
    return (
      <section className="auth-card">
        <h2 className="auth-title">Access denied</h2>
        <p className="auth-subtitle">
          Your role (<strong>{currentRole}</strong>) does not have permission to view this page.
        </p>
      </section>
    );
  }

  return <>{children}</>;
}