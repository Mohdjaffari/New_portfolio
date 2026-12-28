import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Code2 } from "lucide-react";
import LoginForm from "../admin/LoginForm";
import { useAuth } from "../admin/AuthContext";
import { getSafeAdminRedirect } from "../admin/authApi";
import { AuthLoadingScreen } from "../admin/ProtectedRoute";
import "./LoginPage.css";

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { status, isAuthenticated, ensureSession, login } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(() => location.state?.error || "");
  const notice = typeof location.state?.notice === "string" ? location.state.notice : "";
  const redirectTo = getSafeAdminRedirect(location.state?.from);

  useEffect(() => {
    if (status === "idle") {
      ensureSession();
    }
  }, [status, ensureSession]);

  if (status === "idle" || status === "loading") {
    return <AuthLoadingScreen message="Checking your session…" />;
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleLogin(credentials) {
    setError("");
    setPending(true);
    try {
      await login(credentials);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="login-page">
      <header className="login-page-header">
        <Link className="login-page-brand" to="/">
          <span>
            <Code2 size={21} aria-hidden="true" />
          </span>
          <strong>Portfolio Studio</strong>
        </Link>
        <Link className="login-page-back" to="/">
          <ArrowLeft size={16} aria-hidden="true" /> Back to portfolio
        </Link>
      </header>
      <div className="login-page-content">
        <LoginForm
          onSubmit={handleLogin}
          pending={pending}
          error={error}
          notice={notice}
          onClearError={() => setError("")}
        />
      </div>
      <footer className="login-page-footer">
        <span>© {new Date().getFullYear()} Portfolio Studio</span>
        <span>Authorized administrator access only</span>
      </footer>
    </main>
  );
}
