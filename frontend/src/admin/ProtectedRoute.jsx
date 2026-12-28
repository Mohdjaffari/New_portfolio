import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "./AuthContext";
import "./ProtectedRoute.css";

export function AuthLoadingScreen({ message = "Verifying your admin session…" }) {
  return (
    <main className="auth-gate" role="status" aria-live="polite">
      <div className="auth-gate-card">
        <span className="auth-gate-badge" aria-hidden="true">
          <ShieldCheck size={22} />
        </span>
        <strong>Portfolio Studio</strong>
        <Loader2 size={20} className="auth-gate-spinner" aria-hidden="true" />
        <p>{message}</p>
      </div>
    </main>
  );
}

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const { status, isAuthenticated, sessionError, ensureSession } = useAuth();

  useEffect(() => {
    if (status === "idle") {
      ensureSession();
    }
  }, [status, ensureSession]);

  if (status === "idle" || status === "loading") {
    return <AuthLoadingScreen />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: {
            pathname: location.pathname,
            search: location.search,
            hash: location.hash,
          },
          error: sessionError || "",
        }}
      />
    );
  }

  return children ?? <Outlet />;
}

